import React from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';

interface PieChartData {
  x: string;
  y: number;
}

interface PortfolioPieChartProps {
  data: PieChartData[];
  width?: number;
  height?: number;
}

const { width: screenWidth } = Dimensions.get('window');

// Simple pie chart implementation using basic React Native components
export default function PortfolioPieChart({ 
  data, 
  width = screenWidth - 40, 
  height = 300 
}: PortfolioPieChartProps) {
  const total = data.reduce((sum, item) => sum + item.y, 0);

  // Generate colors for each segment
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
    '#FECA57', '#FF9FF3', '#54A0FF', '#5F27CD'
  ];

  return (
    <View style={[styles.container, { width, height }]}>
      <Text style={styles.title}>Portfolio Distribution</Text>
      <View style={styles.legendContainer}>
        {data.map((item, index) => {
          const percentage = ((item.y / total) * 100).toFixed(1);
          return (
            <View key={item.x} style={styles.legendItem}>
              <View 
                style={[
                  styles.legendColor, 
                  { backgroundColor: colors[index % colors.length] }
                ]} 
              />
              <Text style={styles.legendText}>
                {item.x}: {percentage}%
              </Text>
            </View>
          );
        })}
      </View>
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
  legendContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  legendColor: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
  },
  legendText: {
    fontSize: 16,
    color: '#666',
  },
});