
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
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
}

const { width } = Dimensions.get('window');

export const PortfolioPieChart: React.FC<PortfolioPieChartProps> = ({ holdings }) => {
  if (!holdings.length) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.title}>Portfolio Distribution</ThemedText>
        <View style={styles.emptyState}>
          <ThemedText style={styles.emptyText}>No holdings to display</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const totalValue = holdings.reduce((sum, holding) => sum + holding.valueInTWD, 0);
  
  // Generate colors for each holding
  const colors = [
    '#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE',
    '#FF2D92', '#5AC8FA', '#FFCC00', '#FF6B35', '#32D74B'
  ];

  const chartData = holdings.map((holding, index) => ({
    ...holding,
    percentage: (holding.valueInTWD / totalValue) * 100,
    color: colors[index % colors.length],
  }));

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Portfolio Distribution</ThemedText>
      
      {/* Simple list representation instead of pie chart */}
      <View style={styles.chartContainer}>
        {chartData.map((item, index) => (
          <View key={item.symbol} style={styles.chartItem}>
            <View style={styles.itemRow}>
              <View style={[styles.colorIndicator, { backgroundColor: item.color }]} />
              <ThemedText style={styles.symbol}>{item.symbol}</ThemedText>
              <ThemedText style={styles.percentage}>
                {item.percentage.toFixed(1)}%
              </ThemedText>
            </View>
            <ThemedText style={styles.value}>
              TWD ${item.valueInTWD.toLocaleString()}
            </ThemedText>
          </View>
        ))}
      </View>

      <View style={styles.totalContainer}>
        <ThemedText style={styles.totalLabel}>Total Portfolio Value</ThemedText>
        <ThemedText style={styles.totalValue}>
          TWD ${totalValue.toLocaleString()}
        </ThemedText>
      </View>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 16,
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  chartContainer: {
    marginBottom: 16,
  },
  chartItem: {
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  symbol: {
    flex: 1,
    fontWeight: '600',
  },
  percentage: {
    fontWeight: '500',
    color: '#007AFF',
  },
  value: {
    fontSize: 12,
    opacity: 0.7,
    marginLeft: 20,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.7,
  },
  totalContainer: {
    borderTopWidth: 2,
    borderTopColor: '#007AFF',
    paddingTop: 12,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
});
