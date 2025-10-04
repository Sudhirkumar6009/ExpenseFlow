/**
 * Currency Converter Utility
 * Converts all amounts to INR using ExchangeRate API
 */

interface ExchangeRateResponse {
  base: string;
  date: string;
  time_last_updated: number;
  rates: {
    [key: string]: number;
  };
}   

// Cache for exchange rates (expires after 1 hour)
let cachedRates: ExchangeRateResponse | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

/**
 * Fetch latest exchange rates with INR as base currency
 */
async function fetchExchangeRates(): Promise<ExchangeRateResponse> {
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/INR');
    
    if (!response.ok) {
      throw new Error(`Exchange rate API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Update cache
    cachedRates = data;
    cacheTimestamp = Date.now();
    
    return data;
  } catch (error) {
    console.error('Failed to fetch exchange rates:', error);
    
    // Return fallback rates if API fails
    return {
      base: 'INR',
      date: new Date().toISOString().split('T')[0],
      time_last_updated: Date.now(),
      rates: {
        INR: 1,
        USD: 0.012,
        EUR: 0.011,
        GBP: 0.0094,
        JPY: 1.85,
        AUD: 0.019,
        CAD: 0.017,
      }
    };
  }
}

/**
 * Get exchange rates (uses cache if available and fresh)
 */
async function getExchangeRates(): Promise<ExchangeRateResponse> {
  const now = Date.now();
  
  // Return cached rates if still valid
  if (cachedRates && (now - cacheTimestamp) < CACHE_DURATION) {
    return cachedRates;
  }
  
  // Fetch fresh rates
  return await fetchExchangeRates();
}

/**
 * Convert amount from any currency to INR
 * @param amount - Amount to convert
 * @param fromCurrency - Source currency code (e.g., 'USD', 'EUR')
 * @returns Amount in INR
 */
export async function convertToINR(amount: number, fromCurrency: string): Promise<number> {
  // If already in INR, return as is
  if (fromCurrency.toUpperCase() === 'INR') {
    return amount;
  }
  
  try {
    const rates = await getExchangeRates();
    
    // INR is the base currency in the API response
    // To convert FROM other currency TO INR: divide by the rate
    // Example: If USD rate is 0.012 (1 INR = 0.012 USD)
    // Then 1 USD = 1/0.012 = 83.33 INR
    const rate = rates.rates[fromCurrency.toUpperCase()];
    
    if (!rate) {
      console.warn(`Exchange rate not found for ${fromCurrency}, using amount as-is`);
      return amount;
    }
    
    // Convert to INR
    const inrAmount = amount / rate;
    
    return Math.round(inrAmount * 100) / 100; // Round to 2 decimal places
  } catch (error) {
    console.error('Currency conversion error:', error);
    return amount; // Return original amount on error
  }
}

/**
 * Format amount in INR with proper symbol
 * @param amount - Amount in INR
 * @returns Formatted string (e.g., "₹ 49896")
 */
export function formatINR(amount: number): string {
  return `₹ ${amount.toLocaleString('en-IN', { 
    minimumFractionDigits: 0, 
    maximumFractionDigits: 0 
  })}`;
}

/**
 * Convert and format amount to INR in one step
 * @param amount - Amount to convert
 * @param fromCurrency - Source currency code
 * @returns Formatted INR string with original amount info
 */
export async function convertAndFormatToINR(
  amount: number, 
  fromCurrency: string
): Promise<string> {
  const inrAmount = await convertToINR(amount, fromCurrency);
  
  if (fromCurrency.toUpperCase() === 'INR') {
    return formatINR(inrAmount);
  }
  
  // Show both original and INR amount
  return `${formatINR(inrAmount)} (${fromCurrency} ${amount.toFixed(2)})`;
}

/**
 * Preload exchange rates (call this on app initialization)
 */
export async function preloadExchangeRates(): Promise<void> {
  try {
    await fetchExchangeRates();
    console.log('✅ Exchange rates preloaded');
  } catch (error) {
    console.warn('⚠️ Failed to preload exchange rates, will use fallback');
  }
}

/**
 * Get conversion rate for a specific currency to INR
 * @param currency - Currency code
 * @returns Rate (how many INR = 1 unit of currency)
 */
export async function getConversionRate(currency: string): Promise<number> {
  if (currency.toUpperCase() === 'INR') {
    return 1;
  }
  
  const rates = await getExchangeRates();
  const rate = rates.rates[currency.toUpperCase()];
  
  if (!rate) {
    return 1; // Fallback
  }
  
  return 1 / rate;
}
