import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

interface PieChartData {
  symbol: string;
  value: number;
  percentage: number;
}

interface PortfolioPieChartProps {
  data: PieChartData[];
}

export const PortfolioPieChart: React.FC<PortfolioPieChartProps> = ({ data }) => {
  const colors = ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#00C7BE'];

  if (data.length === 0) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.emptyText}>No data to display</ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        Portfolio Allocation
      </ThemedText>
      <View style={styles.legendContainer}>
        {data.map((item, index) => (
          <View key={item.symbol} style={styles.legendItem}>
            <View
              style={[
                styles.colorBox,
                { backgroundColor: colors[index % colors.length] }
              ]}
            />
            <ThemedText style={styles.legendText}>
              {item.symbol}: {item.percentage.toFixed(1)}%
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    marginVertical: 8,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  legendContainer: {
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorBox: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  legendText: {
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
  },
});