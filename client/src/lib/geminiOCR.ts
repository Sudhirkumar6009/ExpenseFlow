/**
 * Gemini OCR Service for Receipt Scanning
 * Extracts expense information from receipt images using Google Gemini API
 */

interface ExtractedExpenseData {
  amount: number | null;
  currency: string;
  category: string;
  date: string;
  description: string;
  merchantName: string;
  items: Array<{ name: string; price: number }>;
  confidence: number;
}

/**
 * Convert image file to base64 string
 */
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result as string;
      // Remove data:image/...;base64, prefix
      const base64Data = base64.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Detect MIME type from file
 */
function getMimeType(file: File): string {
  const mimeType = file.type;
  if (mimeType) return mimeType;
  
  // Fallback based on extension
  const extension = file.name.split('.').pop()?.toLowerCase();
  const mimeTypes: { [key: string]: string } = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
  };
  
  return mimeTypes[extension || ''] || 'image/jpeg';
}

/**
 * Extract expense data from receipt using Gemini Vision API
 */
export async function extractExpenseFromReceipt(
  file: File
): Promise<ExtractedExpenseData> {
  const apiKey =
    process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error(
      'Gemini API key is not configured. Please add NEXT_PUBLIC_GEMINI_API_KEY (or GEMINI_API_KEY) to your .env.local file.\n' +
      'Get your API key from: https://aistudio.google.com/app/apikey'
    );
  }

  try {
    // Convert image to base64
    const base64Image = await fileToBase64(file);
    const mimeType = getMimeType(file);

    // Gemini API endpoint - Using gemini-2.5-flash (native thinking enabled by default)
    // Alternative models: gemini-1.5-flash, gemini-2.5-pro
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    // Prepare the request with enhanced prompt
    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: `You are an expert OCR system specializing in receipt analysis. Analyze this receipt image VERY CAREFULLY and extract ALL visible information.

IMPORTANT: Extract data ONLY from what you can clearly see in the image. Do not make assumptions or use default values.

Return a JSON object with this EXACT structure:

{
  "amount": <total amount as a number - extract from TOTAL/GRAND TOTAL line, use null if not found>,
  "currency": "<extract currency code from currency symbol: $ = USD, € = EUR, ₹ = INR, £ = GBP, ¥ = JPY, C$ = CAD, A$ = AUD, etc.>",
  "category": "<categorize based on merchant type and items>",
  "date": "<extract date in YYYY-MM-DD format, use null if not clearly visible>",
  "description": "<describe the purchase based on items and merchant>",
  "merchantName": "<extract the merchant/store name from the receipt header/logo>",
  "items": [
    {"name": "<item name>", "price": <item price as number>}
  ],
  "confidence": <rate your confidence in extraction from 0.0 to 1.0>
}

EXTRACTION RULES:
1. **Amount**: Look for "TOTAL", "GRAND TOTAL", "BALANCE", "AMOUNT DUE" - extract the FINAL amount
2. **Currency**: Identify from symbols ($, €, ₹, £, ¥) or text (USD, EUR, INR, GBP, JPY, CAD, AUD)
3. **Date**: Search for "Date:", "DATE:", date stamps, or transaction dates in format MM/DD/YYYY or DD/MM/YYYY
4. **Merchant**: Extract from top of receipt (company name, logo, store name)
5. **Items**: List all line items with their individual prices
6. **Category**: Intelligently categorize:
   - Restaurant/Cafe/Food items → "Food & Dining"
   - Hotel/Motel/Inn → "Accommodation"  
   - Gas Station/Parking/Taxi/Uber → "Transportation"
   - Airline/Train/Bus → "Travel"
   - Office supplies/Stationery → "Office Supplies"
   - Movies/Theater/Events → "Entertainment"
   - Pharmacy/Doctor/Hospital → "Healthcare"
   - Utility bills → "Utilities"
   - Others → "Other"
7. **Confidence**: 
   - 1.0 = All fields clearly visible and readable
   - 0.7-0.9 = Most fields clear, some unclear
   - 0.4-0.6 = Partially readable
   - 0.0-0.3 = Poor quality/unreadable

CRITICAL: 
- If you CANNOT clearly read a field, use null for numbers or "Unknown" for strings
- DO NOT invent or assume data
- DO NOT use placeholder values
- Return ONLY valid JSON, no markdown formatting
- Be extremely accurate with the total amount and date`
            },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Image,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2, // Lower temperature for more accurate extraction
        topK: 32,
        topP: 1,
        maxOutputTokens: 4096,
        thinkingConfig: {
          thinkingBudget: 0, // Disable "thinking" for faster, lower-cost inference as per latest docs
        },
      },
    };

    console.log('🤖 Sending request to Gemini API...');
    console.log('📍 API URL:', apiUrl.split('?')[0]); // Log without API key

    // Make API request
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Gemini API Error:', errorData);
      throw new Error(
        `Gemini API error: ${errorData.error?.message || response.statusText}`
      );
    }

    const data = await response.json();
    console.log('✅ Gemini API Response received');

    // Extract text from response
    const generatedText =
      data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    console.log('📄 Generated text:', generatedText.substring(0, 200) + '...');

    // Parse JSON from response (remove markdown code blocks if present)
    const jsonMatch = generatedText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from Gemini response');
    }

    const extractedData: ExtractedExpenseData = JSON.parse(jsonMatch[0]);

    console.log('📊 Extracted data:', {
      amount: extractedData.amount,
      currency: extractedData.currency,
      date: extractedData.date,
      merchantName: extractedData.merchantName,
      confidence: extractedData.confidence,
    });

    // Return ONLY the extracted data from the image - NO defaults
    return {
      amount: extractedData.amount, // Can be null if not found
      currency: extractedData.currency || 'USD',
      category: extractedData.category || 'Other',
      date: extractedData.date, // Can be null if not found
      description: extractedData.description || 'Expense from receipt',
      merchantName: extractedData.merchantName || 'Unknown',
      items: extractedData.items || [],
      confidence: extractedData.confidence || 0,
    };
  } catch (error: any) {
    console.error('❌ Gemini OCR Error:', error);
    
    // Provide helpful error messages
    if (error.message.includes('API key')) {
      throw error; // Re-throw API key errors as-is
    }
    
    if (error.message.includes('models/gemini')) {
      throw new Error(
        'Gemini API model error. Please ensure your API key has access to Gemini 2.5 Flash (or switch to another available model in `geminiOCR.ts`). ' +
        'Visit https://aistudio.google.com/app/apikey to verify your API key permissions.'
      );
    }
    
    throw new Error(
      `Failed to extract data from receipt: ${error.message}. Please ensure the image is clear and contains a valid receipt.`
    );
  }
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

/**
 * Validate extracted data
 */
export function validateExtractedData(
  data: ExtractedExpenseData
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.amount || data.amount <= 0) {
    errors.push('Amount not found in receipt - please enter manually');
  }

  if (!data.date) {
    errors.push('Date not found in receipt - please enter manually');
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    errors.push('Date format unclear - please verify');
  }

  if (!data.merchantName || data.merchantName === 'Unknown' || data.merchantName === 'Unknown Merchant') {
    errors.push('Merchant name not clear in receipt');
  }

  if (!data.description || data.description === 'Expense from receipt') {
    errors.push('Could not determine purchase details');
  }

  if (data.confidence < 0.3) {
    errors.push('Image quality too low - please use a clearer photo');
  } else if (data.confidence < 0.6) {
    errors.push('Some details unclear - please verify all fields');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
