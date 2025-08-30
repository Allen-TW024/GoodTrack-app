
import React from 'react';
import { View, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { VictoryBar, VictoryChart, VictoryAxis, VictoryContainer } from 'victory-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

interface Holding {
  symbol: string;
  valueInTWD: number;
  changePercent?: number;
  currentPrice?: number;
  currency?: string;
}

interface HoldingsBarChartProps {
  holdings: Holding[];
}

const { width } = Dimensions.get('window');

export const HoldingsBarChart: React.FC<HoldingsBarChartProps> = ({ holdings }) => {
  const chartWidth = Math.max(width - 40, holdings?.length * 60 || 300);
  if (!holdings.length) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle" style={styles.title}>
          Holdings Value (TWD)
        </ThemedText>
        <ThemedView style={styles.emptyState}>
          <ThemedText>No holdings to display</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  const chartData = holdings
    .filter(holding => holding.valueInTWD > 0)
    .map((holding) => ({
      x: holding.symbol,
      y: holding.valueInTWD,
      fill: (holding.changePercent || 0) >= 0 ? '#00B894' : '#E17055',
    }))
    .sort((a, b) => b.y - a.y);

  const maxValue = Math.max(...chartData.map(d => d.y));
  const chartHeight = 250;

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Holdings Value (TWD)
      </ThemedText>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chartContainer}>
          <VictoryChart
            width={Math.max(chartWidth, chartData.length * 80)}
            height={chartHeight}
            padding={{ left: 60, top: 20, right: 40, bottom: 60 }}
            domainPadding={{ x: 20 }}
            containerComponent={<VictoryContainer responsive={false} />}
          >
            <VictoryAxis 
              dependentAxis
              tickFormat={(value) => `₹${(value / 1000).toFixed(0)}k`}
              style={{
                tickLabels: { fontSize: 12, fill: '#666' },
                grid: { stroke: '#e0e0e0', strokeWidth: 1 },
              }}
            />
            <VictoryAxis 
              style={{
                tickLabels: { fontSize: 10, fill: '#666', angle: -45 },
                axis: { stroke: '#e0e0e0', strokeWidth: 1 },
              }}
            />
            <VictoryBar
              data={chartData}
              style={{
                data: { fill: ({ datum }) => datum.fill }
              }}
              animate={{
                duration: 1000,
                onLoad: { duration: 500 }
              }}
            />
          </VictoryChart>
        </View>
      </ScrollView>

      <ThemedView style={styles.summary}>
        {chartData.map((item) => {
          const holding = holdings.find(h => h.symbol === item.x);
          return (
            <ThemedView key={item.x} style={styles.summaryItem}>
              <ThemedText style={styles.symbolText}>{item.x}</ThemedText>
              <ThemedText style={styles.valueText}>
                ₹{item.y.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </ThemedText>
              {holding?.changePercent !== undefined && (
                <ThemedText 
                  style={[
                    styles.changeText,
                    { color: holding.changePercent >= 0 ? '#00B894' : '#E17055' }
                  ]}
                >
                  {holding.changePercent >= 0 ? '+' : ''}{holding.changePercent.toFixed(2)}%
                </ThemedText>
              )}
            </ThemedView>
          );
        })}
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
  },
  summary: {
    marginTop: 16,
    gap: 8,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  symbolText: {
    fontWeight: '600',
    flex: 1,
  },
  valueText: {
    flex: 2,
    textAlign: 'right',
    marginRight: 16,
  },
  changeText: {
    flex: 1,
    textAlign: 'right',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
});
