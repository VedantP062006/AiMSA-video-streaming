import { useState, useEffect, useCallback } from 'react';

const CACHE_KEY = 'aimsa_exchange_rates';
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

const SUPPORTED_CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
];

export default function useCurrencyConverter() {
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check cache first
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_TTL) {
          setRates(data);
          setLoading(false);
          return;
        }
      }
    } catch (_) { /* ignore parse errors */ }

    // Fetch fresh rates
    fetch('https://api.exchangerate-api.com/v4/latest/INR')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch rates');
        return res.json();
      })
      .then(data => {
        setRates(data.rates);
        // Cache in sessionStorage
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({
            data: data.rates,
            timestamp: Date.now()
          }));
        } catch (_) { /* quota exceeded — ignore */ }
        setLoading(false);
      })
      .catch(err => {
        console.error('Currency fetch error:', err);
        setError(err.message);
        setLoading(false);
        // Provide fallback rates so the UI still functions
        setRates({ INR: 1, USD: 0.012, EUR: 0.011, GBP: 0.0094, JPY: 1.78, AUD: 0.018, CAD: 0.016, SGD: 0.016, AED: 0.044, CHF: 0.011, CNY: 0.086 });
      });
  }, []);

  const convert = useCallback((amountINR, toCurrency) => {
    if (!rates || !toCurrency || toCurrency === 'INR') return amountINR;
    const rate = rates[toCurrency];
    if (!rate) return amountINR;
    return Math.round(amountINR * rate * 100) / 100;
  }, [rates]);

  const getSymbol = useCallback((code) => {
    const c = SUPPORTED_CURRENCIES.find(c => c.code === code);
    return c ? c.symbol : code;
  }, []);

  return {
    rates,
    convert,
    getSymbol,
    loading,
    error,
    supportedCurrencies: SUPPORTED_CURRENCIES
  };
}
