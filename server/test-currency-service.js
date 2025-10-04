/**
 * Currency Service Test Script
 * Run with: node test-currency-service.js
 */

const currencyService = require('./utils/currencyService');

async function testCurrencyService() {
  console.log('\n🧪 Testing Currency Service...\n');

  try {
    // Test 1: Get exchange rates
    console.log('Test 1: Fetching USD exchange rates...');
    const rates = await currencyService.getExchangeRates('USD');
    console.log(`✅ Success! Base: ${rates.base}, Date: ${rates.date}`);
    console.log(`   Available currencies: ${Object.keys(rates.rates).length}`);
    console.log(`   Sample rates: EUR=${rates.rates.EUR}, GBP=${rates.rates.GBP}, JPY=${rates.rates.JPY}\n`);

    // Test 2: Currency conversion
    console.log('Test 2: Converting 100 USD to EUR...');
    const converted = await currencyService.convertCurrency(100, 'USD', 'EUR');
    console.log(`✅ Success! 100 USD = ${converted} EUR\n`);

    // Test 3: Same currency conversion
    console.log('Test 3: Converting 100 USD to USD (same currency)...');
    const sameConversion = await currencyService.convertCurrency(100, 'USD', 'USD');
    console.log(`✅ Success! 100 USD = ${sameConversion} USD\n`);

    // Test 4: Get conversion rate
    console.log('Test 4: Getting EUR to USD conversion rate...');
    const rate = await currencyService.getConversionRate('EUR', 'USD');
    console.log(`✅ Success! 1 EUR = ${rate} USD\n`);

    // Test 5: Get all currencies
    console.log('Test 5: Getting all supported currencies...');
    const allCurrencies = await currencyService.getAllCurrencies();
    console.log(`✅ Success! ${allCurrencies.length} currencies available`);
    console.log(`   Sample: ${allCurrencies.slice(0, 10).join(', ')}\n`);

    // Test 6: Multiple conversions
    console.log('Test 6: Multiple currency conversions...');
    const conversions = [
      { amount: 100, from: 'USD', to: 'EUR' },
      { amount: 1000, from: 'EUR', to: 'GBP' },
      { amount: 50, from: 'GBP', to: 'INR' },
      { amount: 200, from: 'USD', to: 'JPY' }
    ];

    for (const conv of conversions) {
      const result = await currencyService.convertCurrency(conv.amount, conv.from, conv.to);
      console.log(`   ${conv.amount} ${conv.from} → ${result} ${conv.to}`);
    }
    console.log('✅ All conversions completed\n');

    console.log('🎉 All tests passed! Currency service is working correctly.\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('   Stack:', error.stack);
  }
}

// Run tests
testCurrencyService();
