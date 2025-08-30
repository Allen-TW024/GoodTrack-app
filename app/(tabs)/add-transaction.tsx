
import React, { useState } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { usePortfolio } from '@/contexts/PortfolioContext';

export default function AddTransactionScreen() {
  const { addHolding, updateHolding, state } = usePortfolio();
  const [symbol, setSymbol] = useState('');
  const [quantity, setQuantity] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAddTransaction = async () => {
    if (!symbol.trim()) {
      Alert.alert('Error', 'Please enter a stock symbol');
      return;
    }

    if (!quantity.trim() || isNaN(Number(quantity))) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    const qty = Number(quantity);
    const price = purchasePrice.trim() ? Number(purchasePrice) : undefined;

    if (qty <= 0) {
      Alert.alert('Error', 'Quantity must be greater than 0');
      return;
    }

    if (price !== undefined && price <= 0) {
      Alert.alert('Error', 'Purchase price must be greater than 0');
      return;
    }

    setIsLoading(true);
    try {
      const upperSymbol = symbol.toUpperCase().trim();
      
      // Check if holding already exists
      const existingHolding = state.holdings.find(h => h.symbol === upperSymbol);
      
      if (existingHolding) {
        // Update existing holding by adding to quantity
        const newQuantity = existingHolding.quantity + qty;
        await updateHolding(upperSymbol, newQuantity, price);
        Alert.alert('Success', `Updated ${upperSymbol} holding to ${newQuantity} shares`);
      } else {
        // Add new holding
        await addHolding(upperSymbol, qty, price);
        Alert.alert('Success', `Added ${qty} shares of ${upperSymbol}`);
      }

      // Reset form
      setSymbol('');
      setQuantity('');
      setPurchasePrice('');
    } catch (error) {
      console.error('Error adding transaction:', error);
      Alert.alert('Error', 'Failed to add transaction. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Add Transaction
        </ThemedText>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Stock Symbol *</ThemedText>
            <TextInput
              style={styles.input}
              value={symbol}
              onChangeText={setSymbol}
              placeholder="e.g., AAPL, TSLA, 2330.TW"
              placeholderTextColor="#999"
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <ThemedText style={styles.hint}>
              Use .TW suffix for Taiwan stocks (e.g., 2330.TW for TSMC)
            </ThemedText>
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Quantity *</ThemedText>
            <TextInput
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              placeholder="Number of shares"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Purchase Price (Optional)</ThemedText>
            <TextInput
              style={styles.input}
              value={purchasePrice}
              onChangeText={setPurchasePrice}
              placeholder="Price per share"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
            />
            <ThemedText style={styles.hint}>
              Leave empty to use current market price
            </ThemedText>
          </View>

          <TouchableOpacity
            style={[styles.addButton, isLoading && styles.addButtonDisabled]}
            onPress={handleAddTransaction}
            disabled={isLoading}
          >
            <ThemedText style={styles.addButtonText}>
              {isLoading ? 'Adding...' : 'Add Transaction'}
            </ThemedText>
          </TouchableOpacity>
        </View>

        <View style={styles.existingHoldings}>
          <ThemedText type="subtitle" style={styles.existingTitle}>
            Current Holdings
          </ThemedText>
          {state.holdings.length === 0 ? (
            <ThemedText style={styles.noHoldings}>No holdings yet</ThemedText>
          ) : (
            state.holdings.map((holding, index) => (
              <View key={holding.symbol} style={styles.holdingItem}>
                <ThemedText style={styles.holdingSymbol}>{holding.symbol}</ThemedText>
                <ThemedText style={styles.holdingDetails}>
                  {holding.quantity} shares @ {holding.currentPrice ? `$${holding.currentPrice.toFixed(2)}` : 'Loading...'}
                </ThemedText>
              </View>
            ))
          )}
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    marginBottom: 30,
    textAlign: 'center',
  },
  form: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#333',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  addButtonDisabled: {
    backgroundColor: '#ccc',
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  existingHoldings: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  existingTitle: {
    marginBottom: 15,
  },
  noHoldings: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
  holdingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  holdingSymbol: {
    fontSize: 16,
    fontWeight: '600',
  },
  holdingDetails: {
    fontSize: 14,
    color: '#666',
  },
});
