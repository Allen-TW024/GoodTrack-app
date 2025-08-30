import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { View } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { usePortfolio } from '@/contexts/PortfolioContext';

export default function HoldingsScreen() {
  const { state, removeHolding, refreshPrices } = usePortfolio();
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
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removeHolding(symbol),
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refreshPrices} />
      }
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          My Holdings
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          {holdings.length} stock{holdings.length !== 1 ? 's' : ''} in portfolio
        </ThemedText>
      </ThemedView>

      {holdings.length === 0 ? (
        <ThemedView style={styles.emptyState}>
          <ThemedText type="subtitle">No Holdings Found</ThemedText>
          <ThemedText style={styles.emptyText}>
            Your portfolio is empty. Add some stocks to get started!
          </ThemedText>
        </ThemedView>
      ) : (
        <View style={styles.holdingsList}>
          {holdings.map((holding) => {
            const currentValue = holding.currentPrice ? holding.quantity * holding.currentPrice : 0;
            const purchaseValue = holding.purchasePrice ? holding.quantity * holding.purchasePrice : 0;
            const gainLoss = currentValue - purchaseValue;
            const gainLossPercent = purchaseValue > 0 ? (gainLoss / purchaseValue) * 100 : 0;

            return (
              <View key={holding.symbol} style={styles.holdingCard}>
                <View style={styles.holdingHeader}>
                  <ThemedText style={styles.symbol}>{holding.symbol}</ThemedText>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteHolding(holding.symbol)}
                  >
                    <ThemedText style={styles.deleteButtonText}>×</ThemedText>
                  </TouchableOpacity>
                </View>

                <View style={styles.holdingDetails}>
                  <View style={styles.detailRow}>
                    <ThemedText style={styles.detailLabel}>Quantity</ThemedText>
                    <ThemedText style={styles.detailValue}>{holding.quantity}</ThemedText>
                  </View>

                  <View style={styles.detailRow}>
                    <ThemedText style={styles.detailLabel}>Current Price</ThemedText>
                    <ThemedText style={styles.detailValue}>
                      {holding.currentPrice ? formatCurrency(holding.currentPrice) : 'Loading...'}
                    </ThemedText>
                  </View>

                  {holding.purchasePrice && (
                    <View style={styles.detailRow}>
                      <ThemedText style={styles.detailLabel}>Purchase Price</ThemedText>
                      <ThemedText style={styles.detailValue}>
                        {formatCurrency(holding.purchasePrice)}
                      </ThemedText>
                    </View>
                  )}

                  <View style={styles.detailRow}>
                    <ThemedText style={styles.detailLabel}>Current Value</ThemedText>
                    <ThemedText style={styles.detailValue}>
                      {formatCurrency(currentValue)}
                    </ThemedText>
                  </View>

                  {holding.purchasePrice && (
                    <View style={styles.detailRow}>
                      <ThemedText style={styles.detailLabel}>Gain/Loss</ThemedText>
                      <ThemedText 
                        style={[
                          styles.detailValue,
                          gainLoss >= 0 ? styles.positiveChange : styles.negativeChange
                        ]}
                      >
                        {formatCurrency(gainLoss)} ({gainLossPercent.toFixed(2)}%)
                      </ThemedText>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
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
    alignItems: 'center',
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    opacity: 0.7,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
    marginTop: 8,
  },
  holdingsList: {
    padding: 16,
    gap: 12,
  },
  holdingCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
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
    marginBottom: 12,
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