const Tesseract = require('tesseract.js');
const axios = require('axios');

class OCRService {
  constructor() {
    this.worker = null;
  }

  /**
   * Initialize Tesseract worker
   */
  async initializeWorker() {
    if (!this.worker) {
      this.worker = await Tesseract.createWorker('eng');
    }
    return this.worker;
  }

  /**
   * Extract text from image using OCR
   */
  async extractTextFromImage(imageSource) {
    try {
      const worker = await this.initializeWorker();
      const { data: { text } } = await worker.recognize(imageSource);
      return text;
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('Failed to extract text from image');
    }
  }

  /**
   * Parse expense data from extracted text
   */
  parseExpenseFromText(text) {
    const expenseData = {
      amount: null,
      date: null,
      description: '',
      merchantName: null,
      category: 'Other',
      currency: 'USD'
    };

    // Extract amount - look for currency symbols and numbers
    const amountPatterns = [
      /(?:total|amount|sum|price)[\s:]*[\$£€₹¥]?\s*(\d+[\.,]\d{2})/i,
      /[\$£€₹¥]\s*(\d+[\.,]\d{2})/,
      /(\d+[\.,]\d{2})\s*(?:USD|EUR|GBP|INR|JPY)/i
    ];

    for (const pattern of amountPatterns) {
      const match = text.match(pattern);
      if (match) {
        expenseData.amount = parseFloat(match[1].replace(',', '.'));
        break;
      }
    }

    // Extract currency
    const currencyMatch = text.match(/(?:USD|EUR|GBP|INR|JPY|CAD|AUD|CNY|CHF|\$|£|€|₹|¥)/i);
    if (currencyMatch) {
      const currencyMap = {
        '$': 'USD',
        '£': 'GBP',
        '€': 'EUR',
        '₹': 'INR',
        '¥': 'JPY'
      };
      expenseData.currency = currencyMap[currencyMatch[0]] || currencyMatch[0].toUpperCase();
    }

    // Extract date
    const datePatterns = [
      /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/,
      /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/,
      /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})[,\s]+(\d{4})/i
    ];

    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match) {
        try {
          const dateStr = match[0];
          const parsedDate = new Date(dateStr);
          if (!isNaN(parsedDate.getTime())) {
            expenseData.date = parsedDate;
            break;
          }
        } catch (e) {
          continue;
        }
      }
    }

    // Extract merchant/restaurant name (usually first few lines or words in caps)
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    if (lines.length > 0) {
      // First line is often the merchant name
      expenseData.merchantName = lines[0].trim().substring(0, 100);
      expenseData.description = lines.slice(0, 3).join(' ').trim().substring(0, 200);
    }

    // Detect category based on keywords
    const categoryKeywords = {
      'Travel': ['taxi', 'uber', 'lyft', 'flight', 'airline', 'hotel', 'motel', 'transport', 'train', 'bus'],
      'Food': ['restaurant', 'cafe', 'coffee', 'diner', 'pizza', 'burger', 'food', 'lunch', 'dinner', 'breakfast'],
      'Office Supplies': ['staples', 'office', 'supplies', 'paper', 'pen', 'printer', 'ink'],
      'Equipment': ['electronics', 'computer', 'laptop', 'monitor', 'keyboard', 'mouse'],
      'Software': ['software', 'license', 'subscription', 'saas', 'cloud'],
      'Utilities': ['electric', 'water', 'gas', 'utility', 'internet', 'phone']
    };

    const lowerText = text.toLowerCase();
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(keyword => lowerText.includes(keyword))) {
        expenseData.category = category;
        break;
      }
    }

    // Extract line items if present
    const lineItems = [];
    const itemPattern = /(.+?)\s+(\d+[\.,]\d{2})/g;
    let itemMatch;
    while ((itemMatch = itemPattern.exec(text)) !== null) {
      if (itemMatch[1].length > 2 && itemMatch[1].length < 50) {
        lineItems.push({
          description: itemMatch[1].trim(),
          amount: parseFloat(itemMatch[2].replace(',', '.'))
        });
      }
    }
    if (lineItems.length > 0) {
      expenseData.lineItems = lineItems;
    }

    return expenseData;
  }

  /**
   * Process receipt image and extract expense data
   */
  async processReceipt(imageSource) {
    try {
      const text = await this.extractTextFromImage(imageSource);
      const expenseData = this.parseExpenseFromText(text);
      
      return {
        success: true,
        extractedText: text,
        expenseData,
        confidence: this.calculateConfidence(expenseData)
      };
    } catch (error) {
      console.error('Receipt processing error:', error);
      throw new Error('Failed to process receipt');
    }
  }

  /**
   * Calculate confidence score for extracted data
   */
  calculateConfidence(expenseData) {
    let score = 0;
    const maxScore = 5;

    if (expenseData.amount) score += 2; // Amount is most important
    if (expenseData.date) score += 1;
    if (expenseData.merchantName) score += 1;
    if (expenseData.category !== 'Other') score += 0.5;
    if (expenseData.description) score += 0.5;

    return Math.round((score / maxScore) * 100);
  }

  /**
   * Terminate worker (cleanup)
   */
  async terminate() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}

module.exports = new OCRService();
