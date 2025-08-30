
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, Alert, View } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { usePortfolio } from '@/contexts/PortfolioContext';

export default function HoldingsScreen() {
  const { state, deleteHolding, refreshPrices, clearAllHoldings } = usePortfolio();
  const { holdings, isLoading } = state;

  const formatCurrency = (value: number, currency: string = 'TWD') => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const handleDeleteHolding = (symbol: string) => {
    Alert.alert(
      'Delete Holding',
      `Are you sure you want to delete ${symbol} from your portfolio?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteHolding(symbol),
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Holdings',
      'Are you sure you want to remove all holdings from your portfolio? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => clearAllHoldings(),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          My Holdings
        </ThemedText>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={refreshPrices}
            disabled={isLoading}
          >
            <ThemedText style={styles.refreshButtonText}>
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </ThemedText>
          </TouchableOpacity>
          {holdings.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearAll}
            >
              <ThemedText style={styles.clearButtonText}>Clear All</ThemedText>
            </TouchableOpacity>
          )}
        </View>
      </ThemedView>

      {holdings.length === 0 ? (
        <ThemedView style={styles.emptyState}>
          <ThemedText type="subtitle">No Holdings</ThemedText>
          <ThemedText style={styles.emptyText}>
            Add your first stock transaction using the "Add Stock" tab
          </ThemedText>
        </ThemedView>
      ) : (
        <View style={styles.holdingsList}>
          {holdings.map((holding) => (
            <ThemedView key={holding.symbol} style={styles.holdingCard}>
              <View style={styles.holdingHeader}>
                <ThemedText style={styles.symbol}>{holding.symbol}</ThemedText>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteHolding(holding.symbol)}
                >
                  <ThemedText style={styles.deleteButtonText}>✕</ThemedText>
                </TouchableOpacity>
              </View>
              
              <View style={styles.holdingDetails}>
                <View style={styles.detailRow}>
                  <ThemedText style={styles.detailLabel}>Quantity:</ThemedText>
                  <ThemedText style={styles.detailValue}>{holding.quantity}</ThemedText>
                </View>
                
                <View style={styles.detailRow}>
                  <ThemedText style={styles.detailLabel}>Purchase Price:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {formatCurrency(holding.purchasePrice, holding.currency || 'USD')}
                  </ThemedText>
                </View>
                
                {holding.currentPrice && (
                  <View style={styles.detailRow}>
                    <ThemedText style={styles.detailLabel}>Current Price:</ThemedText>
                    <ThemedText style={styles.detailValue}>
                      {formatCurrency(holding.currentPrice, holding.currency || 'USD')}
                    </ThemedText>
                  </View>
                )}
                
                {holding.valueInTWD && (
                  <View style={styles.detailRow}>
                    <ThemedText style={styles.detailLabel}>Value (TWD):</ThemedText>
                    <ThemedText style={styles.detailValue}>
                      {formatCurrency(holding.valueInTWD)}
                    </ThemedText>
                  </View>
                )}
                
                {holding.changePercent !== undefined && (
                  <View style={styles.detailRow}>
                    <ThemedText style={styles.detailLabel}>Change:</ThemedText>
                    <ThemedText style={[
                      styles.detailValue,
                      holding.changePercent >= 0 ? styles.positiveChange : styles.negativeChange
                    ]}>
                      {holding.changePercent >= 0 ? '+' : ''}{holding.changePercent.toFixed(2)}%
                    </ThemedText>
                  </View>
                )}
              </View>
            </ThemedView>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    textAlign: 'center',
    marginBottom: 15,
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  refreshButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  clearButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 10,
    lineHeight: 20,
  },
  holdingsList: {
    padding: 20,
    paddingTop: 10,
  },
  holdingCard: {
    padding: 20,
    marginBottom: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  holdingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  symbol: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  holdingDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  positiveChange: {
    color: '#34C759',
  },
  negativeChange: {
    color: '#FF3B30',
  },
});
