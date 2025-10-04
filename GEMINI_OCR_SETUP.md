# 🤖 Gemini AI OCR Integration Guide

## Overview

Your expense management application now includes **AI-powered receipt scanning** using Google's Gemini Vision API. This feature automatically extracts expense information from receipt images, saving time and reducing manual data entry errors.

## 🎯 What It Does

When you upload a receipt image, Gemini AI automatically extracts:

- **Amount** - Total expense amount
- **Currency** - Currency code (USD, EUR, INR, etc.)
- **Category** - Intelligent categorization (Travel, Food, Office Supplies, etc.)
- **Date** - Transaction date in YYYY-MM-DD format
- **Description** - Brief purchase description
- **Merchant Name** - Vendor/store name
- **Line Items** - Individual items and prices (if available)
- **Confidence Score** - AI confidence level (0-1)

## 🔑 Getting Your Gemini API Key

### Step 1: Visit Google AI Studio

Go to one of these URLs:
- **Primary**: https://aistudio.google.com/app/apikey
- **Alternative**: https://makersuite.google.com/app/apikey

### Step 2: Sign In

- Sign in with your Google account
- Accept the terms of service if prompted

### Step 3: Create API Key

1. Click on **"Get API Key"** or **"Create API Key"**
2. Select an existing Google Cloud project or create a new one
3. Click **"Create API key in new project"** (recommended for testing)
4. Your API key will be generated instantly

### Step 4: Copy Your API Key

- Copy the generated API key (starts with `AIza...`)
- **Important**: Keep this key secure and never commit it to public repositories

## ⚙️ Configuration

### 1. Update Environment File

Open `client/.env.local` and replace the placeholder with your actual API key:

```bash
# Gemini API Configuration
NEXT_PUBLIC_GEMINI_API_KEY=AIzaSyD_your_actual_api_key_here
```

### 2. Restart Development Server

After updating the `.env.local` file:

```bash
# Stop the server (Ctrl+C) and restart
cd client
npm run dev
```

The server must be restarted for environment variable changes to take effect.

## 🚀 Using the OCR Feature

### 1. Navigate to Dashboard

- Log in to your account
- Go to the **Dashboard** page
- Select **"Submit Expense"** tab

### 2. Upload Receipt

- Click the **receipt upload area** (with camera icon)
- Select a clear photo of your receipt
- Supported formats: JPG, PNG, WEBP
- Recommended: Max 5MB file size

### 3. AI Processing

- The AI will process your receipt automatically
- You'll see a **"Processing with AI..."** indicator
- Processing typically takes 2-5 seconds

### 4. Review & Submit

- Review the auto-filled fields
- Make any necessary corrections
- Click **"Submit Expense"** to save

## 📝 Tips for Best Results

### ✅ Do's

- **Use good lighting** - Natural daylight works best
- **Keep receipt flat** - Avoid wrinkles and folds
- **Capture entire receipt** - Include all text from top to bottom
- **Use high resolution** - Clear, focused images work better
- **Rotate correctly** - Ensure text is right-side up

### ❌ Don'ts

- **Blurry images** - Use camera focus properly
- **Poor lighting** - Avoid shadows and glare
- **Partial receipts** - Missing information reduces accuracy
- **Handwritten receipts** - OCR works best with printed text
- **Faded receipts** - Use fresh receipts when possible

## 💰 Pricing & Limits

### Free Tier (Gemini API)

- **Free quota**: 60 requests per minute
- **Free monthly limit**: Varies by model
- **Gemini 1.5 Flash**: Optimized for speed and cost-efficiency

### Rate Limits

The application uses **Gemini 1.5 Flash** which offers:
- Fast processing (2-5 seconds per receipt)
- Cost-effective pricing
- High accuracy for receipt scanning

### Upgrading

For production use:
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Enable billing for your project
3. Upgrade to paid tier for higher limits

## 🔒 Security Best Practices

### API Key Protection

1. **Never commit** `.env.local` to Git (already in `.gitignore`)
2. **Use environment variables** for production deployments
3. **Rotate keys regularly** if exposed
4. **Restrict API key** in Google Cloud Console:
   - Limit to specific APIs (Generative Language API)
   - Add HTTP referrer restrictions
   - Set IP address restrictions if needed

### Production Deployment

For production environments:

**Vercel:**
```bash
# Add to Vercel environment variables
NEXT_PUBLIC_GEMINI_API_KEY=your_key_here
```

**Other platforms:**
Set the environment variable in your hosting provider's dashboard.

## 🐛 Troubleshooting

### Error: "API key is not configured"

**Solution**: Ensure you've added the API key to `.env.local` and restarted the dev server.

### Error: "Failed to extract data from receipt"

**Possible causes:**
- Poor image quality
- Unsupported file format
- API key invalid or expired
- Network connectivity issues

**Solutions:**
- Try a clearer photo
- Verify API key is correct
- Check internet connection
- Review browser console for details

### Error: "Gemini API error: 429"

**Cause**: Rate limit exceeded

**Solutions:**
- Wait 60 seconds and try again
- Upgrade to paid tier for higher limits
- Reduce concurrent uploads

### Low Confidence Score

**Cause**: Image quality issues or unclear receipt

**Solutions:**
- Retake photo with better lighting
- Ensure receipt is flat and in focus
- Manually verify extracted data

## 🔄 API Response Format

The Gemini service returns data in this structure:

```typescript
{
  amount: 45.99,
  currency: "USD",
  category: "Food & Dining",
  date: "2024-12-16",
  description: "Lunch with client",
  merchantName: "Starbucks",
  items: [
    { name: "Coffee", price: 5.99 },
    { name: "Sandwich", price: 8.99 }
  ],
  confidence: 0.92
}
```

## 📊 Supported Categories

The AI categorizes expenses into:

- ✈️ **Travel** - Flights, trains, taxis
- 🍔 **Food & Dining** - Restaurants, cafes, groceries
- 📎 **Office Supplies** - Stationery, equipment
- 🏨 **Accommodation** - Hotels, lodging
- 🎭 **Entertainment** - Events, subscriptions
- 🚗 **Transportation** - Gas, parking, tolls
- 🏥 **Healthcare** - Medical expenses
- ⚡ **Utilities** - Phone, internet, electricity
- 📦 **Other** - Miscellaneous expenses

## 🌐 Multi-Currency Support

Gemini AI recognizes currency symbols and converts them to codes:

| Symbol | Code | Name |
|--------|------|------|
| $ | USD | US Dollar |
| € | EUR | Euro |
| £ | GBP | British Pound |
| ₹ | INR | Indian Rupee |
| ¥ | JPY | Japanese Yen |
| $ | CAD | Canadian Dollar |
| $ | AUD | Australian Dollar |

## 📚 Additional Resources

- [Gemini API Documentation](https://ai.google.dev/docs)
- [Google AI Studio](https://aistudio.google.com/)
- [API Pricing](https://ai.google.dev/pricing)
- [Rate Limits](https://ai.google.dev/docs/rate_limits)

## 💡 Feature Roadmap

Future enhancements:
- [ ] Batch receipt processing
- [ ] Receipt history and re-analysis
- [ ] Multi-language receipt support
- [ ] Receipt image preview before processing
- [ ] Manual field correction tracking
- [ ] Export OCR data to CSV/Excel

## 🆘 Support

If you encounter issues:

1. Check this documentation
2. Review browser console for errors
3. Verify API key configuration
4. Test with a sample receipt
5. Check Gemini API status page

---

**Status**: ✅ OCR Integration Complete  
**Last Updated**: December 2024  
**Powered by**: Google Gemini 1.5 Flash
