
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { VictoryPie, VictoryContainer, VictoryTheme } from 'victory-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

interface Holding {
  symbol: string;
  valueInTWD: number;
  currentPrice?: number;
  currency?: string;
}

interface PortfolioPieChartProps {
  holdings: Holding[];
  totalValue: number;
}

const { width } = Dimensions.get('window');
const chartWidth = Math.min(width - 40, 300);

export const PortfolioPieChart: React.FC<PortfolioPieChartProps> = ({ 
  holdings, 
  totalValue 
}) => {
  if (!holdings.length || totalValue === 0) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle" style={styles.title}>
          Portfolio Allocation
        </ThemedText>
        <ThemedView style={styles.emptyState}>
          <ThemedText>No holdings to display</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  const chartData = holdings
    .filter(holding => holding.valueInTWD > 0)
    .map((holding, index) => ({
      x: holding.symbol,
      y: holding.valueInTWD,
      percentage: ((holding.valueInTWD / totalValue) * 100).toFixed(1),
    }))
    .sort((a, b) => b.y - a.y);

  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
    '#6C5CE7', '#FD79A8', '#00B894', '#E17055', '#74B9FF'
  ];

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Portfolio Allocation
      </ThemedText>
      
      <View style={styles.chartContainer}>
        <VictoryPie
          data={chartData}
          width={chartWidth}
          height={chartWidth}
          colorScale={colors}
          innerRadius={50}
          padAngle={2}
          labelComponent={<></>}
          containerComponent={<VictoryContainer responsive={false} />}
        />
      </View>

      <ThemedView style={styles.legend}>
        {chartData.map((item, index) => (
          <ThemedView key={item.x} style={styles.legendItem}>
            <View 
              style={[
                styles.legendColor, 
                { backgroundColor: colors[index % colors.length] }
              ]} 
            />
            <ThemedText style={styles.legendText}>
              {item.x}: {item.percentage}%
            </ThemedText>
          </ThemedView>
        ))}
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    margin: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
});
