
import React from 'react';
import { View, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

interface Holding {
  symbol: string;
  valueInTWD: number;
  changePercent?: number;
  currentPrice?: number;
  quantity: number;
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
        <ThemedText style={styles.title}>Holdings Overview</ThemedText>
        <View style={styles.emptyState}>
          <ThemedText style={styles.emptyText}>No holdings to display</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const maxValue = Math.max(...holdings.map(h => h.valueInTWD));
  const chartHeight = 200;

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Holdings Overview</ThemedText>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[styles.chartContainer, { width: chartWidth }]}>
          <View style={styles.chart}>
            {holdings.map((holding, index) => {
              const barHeight = (holding.valueInTWD / maxValue) * chartHeight;
              const isPositive = (holding.changePercent || 0) >= 0;
              
              return (
                <View key={holding.symbol} style={styles.barContainer}>
                  <View style={styles.barColumn}>
                    <ThemedText style={styles.valueLabel}>
                      {(holding.valueInTWD / 1000).toFixed(0)}K
                    </ThemedText>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: barHeight,
                          backgroundColor: isPositive ? '#34C759' : '#FF3B30',
                        },
                      ]}
                    />
                  </View>
                  <View style={styles.labelContainer}>
                    <ThemedText style={styles.symbolLabel}>{holding.symbol}</ThemedText>
                    <ThemedText
                      style={[
                        styles.changeLabel,
                        { color: isPositive ? '#34C759' : '#FF3B30' },
                      ]}
                    >
                      {holding.changePercent !== undefined
                        ? `${isPositive ? '+' : ''}${holding.changePercent.toFixed(1)}%`
                        : 'N/A'}
                    </ThemedText>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.legendContainer}>
        <ThemedText style={styles.legendText}>
          📈 Green: Positive • 📉 Red: Negative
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
    paddingHorizontal: 8,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 250,
    paddingBottom: 40,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
  },
  barColumn: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 200,
  },
  bar: {
    width: 30,
    minHeight: 4,
    borderRadius: 2,
    marginTop: 4,
  },
  valueLabel: {
    fontSize: 10,
    marginBottom: 4,
    opacity: 0.7,
  },
  labelContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  symbolLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  changeLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.7,
  },
  legendContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
  legendText: {
    fontSize: 12,
    opacity: 0.7,
  },
});
