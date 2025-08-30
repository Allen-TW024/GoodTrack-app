
import axios from 'axios';
import { DatabaseManager } from '../utils/database';

interface StockPrice {
  symbol: string;
  price: number;
  currency: string;
  change?: number;
  changePercent?: number;
}

interface ExchangeRate {
  from: string;
  to: string;
  rate: number;
}

export class StockService {
  private static readonly YAHOO_FINANCE_API = 'https://query1.finance.yahoo.com/v8/finance/chart/';
  private static readonly EXCHANGE_RATE_API = 'https://api.exchangerate-api.com/v4/latest/';

  // Get stock price from Yahoo Finance
  static async getStockPrice(symbol: string): Promise<StockPrice | null> {
    try {
      // Check cache first
      const cachedPrice = await DatabaseManager.getCachedStockPrice(symbol);
      if (cachedPrice) {
        return {
          symbol: cachedPrice.symbol,
          price: parseFloat(cachedPrice.price),
          currency: cachedPrice.currency
        };
      }

      // Fetch from Yahoo Finance
      const response = await axios.get(`${this.YAHOO_FINANCE_API}${symbol}`, {
        timeout: 10000
      });

      const data = response.data;
      if (!data.chart?.result?.[0]) {
        throw new Error(`No data found for symbol: ${symbol}`);
      }

      const result = data.chart.result[0];
      const meta = result.meta;
      const quote = result.indicators?.quote?.[0];

      if (!meta.regularMarketPrice) {
        throw new Error(`No price data found for symbol: ${symbol}`);
      }

      const price = meta.regularMarketPrice;
      const currency = meta.currency || (symbol.includes('.TW') ? 'TWD' : 'USD');

      const stockPrice: StockPrice = {
        symbol,
        price,
        currency,
        change: meta.regularMarketPrice - meta.previousClose,
        changePercent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100
      };

      // Cache the price
      await DatabaseManager.cacheStockPrice(symbol, price, currency);

      return stockPrice;
    } catch (error) {
      console.error(`Error fetching stock price for ${symbol}:`, error);
      return null;
    }
  }

  // Get multiple stock prices
  static async getMultipleStockPrices(symbols: string[]): Promise<StockPrice[]> {
    const prices = await Promise.allSettled(
      symbols.map(symbol => this.getStockPrice(symbol))
    );

    return prices
      .filter((result): result is PromiseFulfilledResult<StockPrice> => 
        result.status === 'fulfilled' && result.value !== null
      )
      .map(result => result.value);
  }

  // Get exchange rate
  static async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
    if (fromCurrency === toCurrency) {
      return 1;
    }

    try {
      // Check cache first
      const cachedRate = await DatabaseManager.getCachedExchangeRate(fromCurrency, toCurrency);
      if (cachedRate) {
        return parseFloat(cachedRate.rate);
      }

      // Fetch from exchange rate API
      const response = await axios.get(`${this.EXCHANGE_RATE_API}${fromCurrency}`, {
        timeout: 10000
      });

      const rate = response.data.rates[toCurrency];
      if (!rate) {
        throw new Error(`Exchange rate not found for ${fromCurrency} to ${toCurrency}`);
      }

      // Cache the rate
      await DatabaseManager.cacheExchangeRate(fromCurrency, toCurrency, rate);

      return rate;
    } catch (error) {
      console.error(`Error fetching exchange rate from ${fromCurrency} to ${toCurrency}:`, error);
      // Return fallback rate (you might want to use a more sophisticated fallback)
      return fromCurrency === 'USD' && toCurrency === 'TWD' ? 31.5 : 1;
    }
  }

  // Convert amount from one currency to another
  static async convertCurrency(amount: number, fromCurrency: string, toCurrency: string): Promise<number> {
    const rate = await this.getExchangeRate(fromCurrency, toCurrency);
    return amount * rate;
  }
}
