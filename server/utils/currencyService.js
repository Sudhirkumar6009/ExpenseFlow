const axios = require('axios');

class CurrencyService {
  constructor() {
    this.exchangeRatesCache = new Map();
    this.cacheExpiry = 3600000; // 1 hour in milliseconds
    this.countriesCache = null;
    this.countriesCacheTime = null;
  }

  /**
   * Fetch all countries and their currencies
   */
  async getCountriesWithCurrencies() {
    try {
      // Return cached data if available and not expired
      if (this.countriesCache && this.countriesCacheTime && 
          (Date.now() - this.countriesCacheTime < this.cacheExpiry)) {
        return this.countriesCache;
      }

      const response = await axios.get('https://restcountries.com/v3.1/all?fields=name,currencies,cca2');
      
      const countries = response.data.map(country => {
        const currencies = country.currencies ? Object.keys(country.currencies).map(code => ({
          code,
          name: country.currencies[code].name,
          symbol: country.currencies[code].symbol
        })) : [];

        return {
          name: country.name.common,
          code: country.cca2,
          currencies
        };
      }).sort((a, b) => a.name.localeCompare(b.name));

      // Cache the result
      this.countriesCache = countries;
      this.countriesCacheTime = Date.now();

      return countries;
    } catch (error) {
      console.error('Error fetching countries:', error.message);
      throw new Error('Failed to fetch countries and currencies');
    }
  }

  /**
   * Get currency for a specific country
   */
  async getCurrencyByCountry(countryCode) {
    try {
      const countries = await this.getCountriesWithCurrencies();
      const country = countries.find(c => c.code === countryCode);
      
      if (!country || !country.currencies || country.currencies.length === 0) {
        return 'USD'; // Default to USD if not found
      }

      return country.currencies[0].code;
    } catch (error) {
      console.error('Error getting currency by country:', error.message);
      return 'USD';
    }
  }

  /**
   * Fetch exchange rates for a base currency
   */
  async getExchangeRates(baseCurrency = 'USD') {
    try {
      const cacheKey = baseCurrency;
      const cachedData = this.exchangeRatesCache.get(cacheKey);

      // Return cached data if available and not expired
      if (cachedData && (Date.now() - cachedData.timestamp < this.cacheExpiry)) {
        return cachedData.rates;
      }

      // Try multiple APIs in order of preference
      let response = null;
      let rates = null;

      // Option 1: Try exchangerate-api.com (free, no key required)
      try {
        response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`, {
          timeout: 5000
        });
        rates = {
          base: response.data.base,
          date: response.data.date,
          rates: response.data.rates
        };
      } catch (err) {
        console.log('Primary exchange rate API unavailable, trying fallback...');
      }

      // Option 2: Try frankfurter.app (free, ECB data, no key required)
      if (!rates) {
        try {
          response = await axios.get(`https://api.frankfurter.app/latest?from=${baseCurrency}`, {
            timeout: 5000
          });
          rates = {
            base: baseCurrency,
            date: response.data.date,
            rates: { ...response.data.rates, [baseCurrency]: 1 } // Add base currency
          };
        } catch (err) {
          console.log('Fallback exchange rate API also unavailable');
        }
      }

      // Option 3: Use static fallback rates (approximate, for USD base)
      if (!rates) {
        console.warn('⚠️  All exchange rate APIs unavailable - using static fallback rates');
        rates = this.getStaticFallbackRates(baseCurrency);
      }

      // Cache the rates
      this.exchangeRatesCache.set(cacheKey, {
        rates,
        timestamp: Date.now()
      });

      return rates;
    } catch (error) {
      console.error('Error fetching exchange rates:', error.message);
      // Return static fallback rates instead of throwing
      return this.getStaticFallbackRates(baseCurrency);
    }
  }

  /**
   * Get static fallback exchange rates (approximate values for common currencies)
   */
  getStaticFallbackRates(baseCurrency = 'USD') {
    // Static rates relative to USD (approximate values, updated periodically)
    const usdRates = {
      'USD': 1,
      'EUR': 0.92,
      'GBP': 0.79,
      'JPY': 149.50,
      'CAD': 1.36,
      'AUD': 1.53,
      'CHF': 0.88,
      'CNY': 7.24,
      'INR': 83.12,
      'MXN': 17.15,
      'BRL': 4.98,
      'ZAR': 18.65,
      'SGD': 1.34,
      'HKD': 7.83,
      'SEK': 10.87,
      'NOK': 10.82,
      'DKK': 6.88,
      'NZD': 1.68,
      'KRW': 1338.50,
      'TRY': 32.15
    };

    // If base is not USD, convert all rates
    if (baseCurrency !== 'USD') {
      const baseRate = usdRates[baseCurrency];
      if (!baseRate) {
        // If base currency not in our list, return USD rates as-is
        console.warn(`⚠️  Unknown base currency ${baseCurrency}, using USD rates`);
        return {
          base: 'USD',
          date: new Date().toISOString().split('T')[0],
          rates: usdRates
        };
      }

      const convertedRates = {};
      for (const [currency, rate] of Object.entries(usdRates)) {
        convertedRates[currency] = rate / baseRate;
      }

      return {
        base: baseCurrency,
        date: new Date().toISOString().split('T')[0],
        rates: convertedRates
      };
    }

    return {
      base: 'USD',
      date: new Date().toISOString().split('T')[0],
      rates: usdRates
    };
  }

  /**
   * Convert amount from one currency to another
   */
  async convertCurrency(amount, fromCurrency, toCurrency) {
    try {
      if (fromCurrency === toCurrency) {
        return amount;
      }

      const rates = await this.getExchangeRates(fromCurrency);
      
      if (!rates.rates[toCurrency]) {
        console.warn(`⚠️  Exchange rate not found for ${toCurrency}, returning original amount`);
        // If conversion not available, return original amount as fallback
        return amount;
      }

      const convertedAmount = amount * rates.rates[toCurrency];
      return parseFloat(convertedAmount.toFixed(2));
    } catch (error) {
      console.error('Currency conversion error:', error.message);
      // Return original amount instead of throwing - allows expense creation to continue
      console.warn(`⚠️  Conversion failed, using original amount: ${amount} ${fromCurrency}`);
      return amount;
    }
  }

  /**
   * Get conversion rate between two currencies
   */
  async getConversionRate(fromCurrency, toCurrency) {
    try {
      if (fromCurrency === toCurrency) {
        return 1;
      }

      const rates = await this.getExchangeRates(fromCurrency);
      
      if (!rates.rates[toCurrency]) {
        console.warn(`⚠️  Exchange rate not found for ${toCurrency}, using rate 1`);
        return 1;
      }

      return rates.rates[toCurrency];
    } catch (error) {
      console.error('Error getting conversion rate:', error.message);
      // Return 1 as fallback rate
      console.warn('⚠️  Returning fallback conversion rate: 1');
      return 1;
    }
  }

  /**
   * Get all supported currencies
   */
  async getAllCurrencies() {
    try {
      const rates = await this.getExchangeRates('USD');
      return Object.keys(rates.rates).sort();
    } catch (error) {
      console.error('Error getting all currencies:', error.message);
      // Return common currencies as fallback
      return ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CNY', 'CHF'];
    }
  }

  /**
   * Clear cache (useful for testing or manual refresh)
   */
  clearCache() {
    this.exchangeRatesCache.clear();
    this.countriesCache = null;
    this.countriesCacheTime = null;
  }
}

module.exports = new CurrencyService();
