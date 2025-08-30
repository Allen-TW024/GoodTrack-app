import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

interface HoldingsBarChartProps {
  data: Array<{
    symbol: string;
    value: number;
    quantity: number;
  }>;
}

export default function HoldingsBarChart({ data }: HoldingsBarChartProps) {
  const maxValue = Math.max(...data.map(item => item.value));

  return (
    <View style={styles.container}>
      <ThemedText style={styles.title}>Holdings Value</ThemedText>
      {data.map((item, index) => (
        <View key={item.symbol} style={styles.item}>
          <ThemedText style={styles.symbol}>{item.symbol}</ThemedText>
          <View style={styles.barContainer}>
            <View 
              style={[
                styles.bar, 
                { 
                  width: `${(item.value / maxValue) * 100}%`,
                  backgroundColor: getColor(index)
                }
              ]} 
            />
          </View>
          <ThemedText style={styles.value}>${item.value.toFixed(2)}</ThemedText>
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
    marginBottom: 12,
  },
  symbol: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  barContainer: {
    height: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    marginBottom: 4,
  },
  bar: {
    height: '100%',
    borderRadius: 10,
  },
  value: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
});