import React from 'react';
import { ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { PortfolioPieChart } from '@/components/charts/PortfolioPieChart';
import { HoldingsBarChart } from '@/components/charts/HoldingsBarChart';
import { usePortfolio } from '@/contexts/PortfolioContext';

export default function HomeScreen() {
  const { state, refreshPrices } = usePortfolio();
  const { holdings, totalValueTWD, isLoading, lastUpdated } = state;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDateTime = (date: Date | null) => {
    if (!date) return 'Never';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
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
          Portfolio Dashboard
        </ThemedText>
        <ThemedText style={styles.lastUpdated}>
          Last updated: {formatDateTime(lastUpdated)}
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.summaryCard}>
        <ThemedText type="subtitle" style={styles.summaryTitle}>
          Total Portfolio Value
        </ThemedText>
        <ThemedText style={styles.totalValue}>
          {formatCurrency(totalValueTWD)}
        </ThemedText>
        <ThemedText style={styles.holdingsCount}>
          {holdings.length} holdings
        </ThemedText>
      </ThemedView>

      {holdings.length > 0 && (
        <>
          <PortfolioPieChart
            holdings={holdings}
            totalValue={totalValueTWD}
          />

          <HoldingsBarChart holdings={holdings} />

          <ThemedView style={styles.holdingsCard}>
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Holdings Details
            </ThemedText>
            {holdings.map((holding) => (
              <ThemedView key={holding.symbol} style={styles.holdingItem}>
                <ThemedView style={styles.holdingHeader}>
                  <ThemedText style={styles.symbol}>{holding.symbol}</ThemedText>
                  <ThemedText style={styles.quantity}>
                    {holding.quantity} shares
                  </ThemedText>
                </ThemedView>

                <ThemedView style={styles.holdingDetails}>
                  <ThemedView style={styles.priceRow}>
                    <ThemedText style={styles.label}>Current:</ThemedText>
                    <ThemedText style={styles.price}>
                      {holding.currentPrice?.toFixed(2)} {holding.currency}
                    </ThemedText>
                  </ThemedView>

                  <ThemedView style={styles.priceRow}>
                    <ThemedText style={styles.label}>Value (TWD):</ThemedText>
                    <ThemedText style={styles.value}>
                      {formatCurrency(holding.valueInTWD || 0)}
                    </ThemedText>
                  </ThemedView>

                  {holding.changePercent !== undefined && (
                    <ThemedView style={styles.priceRow}>
                      <ThemedText style={styles.label}>Change:</ThemedText>
                      <ThemedText
                        style={[
                          styles.change,
                          { color: holding.changePercent >= 0 ? '#00B894' : '#E17055' }
                        ]}
                      >
                        {holding.changePercent >= 0 ? '+' : ''}{holding.changePercent.toFixed(2)}%
                      </ThemedText>
                    </ThemedView>
                  )}
                </ThemedView>
              </ThemedView>
            ))}
          </ThemedView>
        </>
      )}

      {holdings.length === 0 && (
        <ThemedView style={styles.emptyState}>
          <ThemedText type="subtitle">No Holdings Found</ThemedText>
          <ThemedText style={styles.emptyText}>
            Your portfolio is empty. Add some stocks to get started!
          </ThemedText>
        </ThemedView>
      )}

      <TouchableOpacity
        style={styles.refreshButton}
        onPress={refreshPrices}
        disabled={isLoading}
      >
        <ThemedText style={styles.refreshButtonText}>
          {isLoading ? 'Refreshing...' : 'Refresh Prices'}
        </ThemedText>
      </TouchableOpacity>

      {/* Placeholder for FAB, actual navigation will be handled in the tab navigator */}
      <TouchableOpacity style={styles.fab} onPress={() => { /* Navigate to Add Transaction */ }}>
        <ThemedText style={styles.fabText}>+</ThemedText>
      </TouchableOpacity>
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
    paddingTop: 60,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  lastUpdated: {
    textAlign: 'center',
    opacity: 0.6,
    fontSize: 12,
  },
  summaryCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    marginBottom: 8,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  holdingsCount: {
    opacity: 0.6,
  },
  holdingsCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  holdingItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingVertical: 12,
  },
  holdingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  symbol: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  quantity: {
    opacity: 0.7,
  },
  holdingDetails: {
    gap: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    opacity: 0.7,
  },
  price: {
    fontWeight: '500',
  },
  value: {
    fontWeight: '500',
  },
  change: {
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    margin: 16,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 8,
  },
  refreshButton: {
    backgroundColor: '#007AFF',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  fabText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
});