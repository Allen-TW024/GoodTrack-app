import React from 'react';
import { View, StyleSheet, Dimensions, Text, ScrollView } from 'react-native';

interface BarChartData {
  x: string;
  y: number;
}

interface HoldingsBarChartProps {
  data: BarChartData[];
  width?: number;
  height?: number;
}

const { width: screenWidth } = Dimensions.get('window');

export default function HoldingsBarChart({ 
  data, 
  width = screenWidth - 40, 
  height = 300 
}: HoldingsBarChartProps) {
  const maxValue = Math.max(...data.map(item => item.y));

  return (
    <View style={[styles.container, { width, height }]}>
      <Text style={styles.title}>Holdings Value</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chartContainer}>
          {data.map((item, index) => {
            const barHeight = (item.y / maxValue) * (height - 100);
            return (
              <View key={item.x} style={styles.barContainer}>
                <Text style={styles.valueText}>
                  ${item.y.toFixed(0)}
                </Text>
                <View 
                  style={[
                    styles.bar, 
                    { 
                      height: barHeight,
                      backgroundColor: `hsl(${(index * 60) % 360}, 70%, 60%)`
                    }
                  ]} 
                />
                <Text style={styles.labelText}>{item.x}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 20,
  },
  barContainer: {
    alignItems: 'center',
    marginHorizontal: 10,
    minWidth: 60,
  },
  bar: {
    width: 40,
    backgroundColor: '#4ECDC4',
    borderRadius: 4,
    minHeight: 10,
  },
  valueText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  labelText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
});