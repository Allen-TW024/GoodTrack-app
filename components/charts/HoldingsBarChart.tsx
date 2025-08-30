
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

interface BarChartData {
  symbol: string;
  value: number;
  label: string;
}

interface HoldingsBarChartProps {
  data: BarChartData[];
}

export const HoldingsBarChart: React.FC<HoldingsBarChartProps> = ({ data }) => {
  const maxValue = Math.max(...data.map(item => item.value), 1);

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
        Holdings Value
      </ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chartContainer}>
          {data.map((item, index) => {
            const barHeight = Math.max((item.value / maxValue) * 150, 10);
            return (
              <View key={item.symbol} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View 
                    style={[
                      styles.bar, 
                      { 
                        height: barHeight,
                        backgroundColor: `hsl(${index * 60}, 70%, 50%)`
                      }
                    ]} 
                  />
                </View>
                <ThemedText style={styles.barLabel}>{item.symbol}</ThemedText>
                <ThemedText style={styles.barValue}>{item.label}</ThemedText>
              </View>
            );
          })}
        </View>
      </ScrollView>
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
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 16,
    paddingHorizontal: 8,
  },
  barContainer: {
    alignItems: 'center',
    minWidth: 60,
  },
  barWrapper: {
    height: 150,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: 24,
    borderRadius: 4,
    minHeight: 10,
  },
  barLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  barValue: {
    fontSize: 10,
    opacity: 0.7,
    marginTop: 4,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
  },
});
