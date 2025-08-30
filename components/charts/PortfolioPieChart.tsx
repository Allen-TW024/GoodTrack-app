import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

interface PortfolioPieChartProps {
  data: Array<{
    symbol: string;
    value: number;
    percentage: number;
  }>;
}

export default function PortfolioPieChart({ data }: PortfolioPieChartProps) {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.title}>Portfolio Distribution</ThemedText>
      {data.map((item, index) => (
        <View key={item.symbol} style={styles.item}>
          <View style={[styles.colorBox, { backgroundColor: getColor(index) }]} />
          <ThemedText style={styles.symbol}>{item.symbol}</ThemedText>
          <ThemedText style={styles.percentage}>{item.percentage.toFixed(1)}%</ThemedText>
        </View>
      ))}
    </View>
  );
}

function getColor(index: number): string {
  const colors = ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#FF2D92'];
  return colors[index % colors.length];
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  colorBox: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  symbol: {
    flex: 1,
    fontSize: 16,
  },
  percentage: {
    fontSize: 16,
    fontWeight: '600',
  },
});