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

      const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
      
      const rates = {
        base: response.data.base,
        date: response.data.date,
        rates: response.data.rates
      };

      // Cache the rates
      this.exchangeRatesCache.set(cacheKey, {
        rates,
        timestamp: Date.now()
      });

      return rates;
    } catch (error) {
      console.error('Error fetching exchange rates:', error.message);
      throw new Error('Failed to fetch exchange rates');
    }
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
        throw new Error(`Exchange rate not found for ${toCurrency}`);
      }

      const convertedAmount = amount * rates.rates[toCurrency];
      return parseFloat(convertedAmount.toFixed(2));
    } catch (error) {
      console.error('Currency conversion error:', error.message);
      throw new Error('Failed to convert currency');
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
        throw new Error(`Exchange rate not found for ${toCurrency}`);
      }

      return rates.rates[toCurrency];
    } catch (error) {
      console.error('Error getting conversion rate:', error.message);
      throw new Error('Failed to get conversion rate');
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
