"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  HiCurrencyDollar,
  HiCalendar,
  HiTag,
  HiCamera,
  HiCheckCircle,
  HiClock,
} from "react-icons/hi";
import {
  extractExpenseFromReceipt,
  validateExtractedData,
} from "@/lib/geminiOCR";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function SubmitExpensePage() {
  const router = useRouter();
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // OCR states
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrSuccess, setOcrSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    amount: "",
    currency: "USD",
    category: "Other",
    date: new Date().toISOString().split("T")[0],
    description: "",
    merchantName: "",
  });

  // Track which fields were auto-filled by OCR
  const [ocrFilledFields, setOcrFilledFields] = useState<Set<string>>(
    new Set()
  );

  // Predefined categories (matching backend)
  const categories = [
    "Travel",
    "Food & Dining",
    "Accommodation",
    "Transportation",
    "Office Supplies",
    "Software/Subscriptions",
    "Training/Education",
    "Entertainment",
    "Healthcare",
    "Utilities",
    "Other",
  ];

  // Predefined currencies
  const currencies = [
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "INR", name: "Indian Rupee", symbol: "₹" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
    { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setReceiptFile(file);
      setOcrError(null);
      setOcrSuccess(false);

      // Start OCR processing
      setIsProcessingOCR(true);

      try {
        // Extract data from receipt using Gemini AI
        const extractedData = await extractExpenseFromReceipt(file);

        // Validate extracted data
        const validation = validateExtractedData(extractedData);

        // Auto-fill form ONLY with data extracted from the image
        const filled = new Set<string>();

        const newFormData = {
          amount: extractedData.amount?.toString() || "",
          currency: extractedData.currency || "USD",
          category: extractedData.category || "Other",
          date: extractedData.date || formData.date,
          description: extractedData.description || "",
          merchantName: extractedData.merchantName || "",
        };

        // Track which fields were filled
        if (extractedData.amount) filled.add("amount");
        if (extractedData.currency) filled.add("currency");
        if (extractedData.category) filled.add("category");
        if (extractedData.date) filled.add("date");
        if (extractedData.description) filled.add("description");
        if (extractedData.merchantName) filled.add("merchantName");

        setFormData(newFormData);
        setOcrFilledFields(filled);

        if (!validation.isValid) {
          setOcrError(
            `Partial extraction: ${validation.errors.join(", ")}. Please verify and complete the form.`
          );
        } else {
          setOcrSuccess(true);
        }
      } catch (error: any) {
        console.error("OCR Error:", error);
        setOcrError(
          error.message || "Failed to process receipt. Please try again or fill manually."
        );
      } finally {
        setIsProcessingOCR(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      // Create the expense
      const expenseData = {
        description: formData.description,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        category: formData.category,
        date: formData.date,
        merchantName: formData.merchantName,
      };

      const newExpense: any = await api.createExpense(expenseData);

      // Upload receipt if provided
      if (receiptFile && newExpense._id) {
        await api.uploadReceipt(newExpense._id, receiptFile);
      }

      setSubmitSuccess(true);

      // Reset form
      setFormData({
        amount: "",
        currency: "USD",
        category: "Other",
        date: new Date().toISOString().split("T")[0],
        description: "",
        merchantName: "",
      });
      setReceiptFile(null);
      setOcrFilledFields(new Set());
      setOcrSuccess(false);

      // Redirect after 2 seconds
      setTimeout(() => {
        router.push("/employee/expenses");
      }, 2000);
    } catch (error: any) {
      console.error("Submit Error:", error);
      setSubmitError(
        error.message || "Failed to submit expense. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-green-500/20 text-green-400 border-green-500";
      case "Pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500";
      case "Rejected":
        return "bg-red-500/20 text-red-400 border-red-500";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold gradient-text mb-2">
            Submit New Expense
          </h1>
          <p className="text-gray-400">
            Upload a receipt and let AI extract the details automatically 🤖
          </p>
        </motion.div>

        {/* Success Message */}
        {submitSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg flex items-center space-x-3"
          >
            <HiCheckCircle className="w-6 h-6 text-green-400" />
            <span className="text-green-400 font-medium">
              Expense submitted successfully! Redirecting to your expenses...
            </span>
          </motion.div>
        )}

        {/* Submit Error Message */}
        {submitError && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg"
          >
            <p className="text-red-400">{submitError}</p>
          </motion.div>
        )}

        {/* OCR Error/Warning Message */}
        {ocrError && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-yellow-500/20 border border-yellow-500 rounded-lg"
          >
            <p className="text-yellow-400 text-sm">{ocrError}</p>
          </motion.div>
        )}

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-dark p-8 rounded-2xl border border-gray-700"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Receipt Upload - First for AI processing */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Receipt (AI OCR Enabled 🤖)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isProcessingOCR}
              />
              <div
                onClick={() =>
                  !isProcessingOCR && fileInputRef.current?.click()
                }
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
                  isProcessingOCR
                    ? "border-blue-500 bg-blue-500/5 cursor-wait"
                    : receiptFile
                    ? "border-green-500 bg-green-500/5 cursor-pointer hover:bg-green-500/10"
                    : "border-gray-700 cursor-pointer hover:border-red-500 hover:bg-red-500/5"
                }`}
              >
                {isProcessingOCR ? (
                  <div className="flex flex-col items-center space-y-3">
                    <div className="animate-spin">
                      <HiClock className="w-12 h-12 text-blue-400" />
                    </div>
                    <p className="text-blue-400 font-medium">
                      Analyzing receipt with Gemini AI...
                    </p>
                    <p className="text-blue-300 text-sm">
                      This may take a few seconds
                    </p>
                  </div>
                ) : receiptFile ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center space-x-2">
                      <HiCheckCircle className="w-6 h-6 text-green-400" />
                      <span className="text-white font-medium">
                        {receiptFile.name}
                      </span>
                    </div>
                    {ocrSuccess && (
                      <p className="text-green-400 text-sm">
                        ✓ Data extracted successfully
                      </p>
                    )}
                    <p className="text-gray-400 text-sm">
                      Click to upload a different receipt
                    </p>
                  </div>
                ) : (
                  <>
                    <HiCamera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-300 mb-2 font-medium">
                      Click to upload receipt
                    </p>
                    <p className="text-gray-500 text-sm mb-1">
                      AI will automatically extract expense details
                    </p>
                    <p className="text-gray-600 text-xs">
                      Supported: JPG, PNG, WEBP (Max 5MB)
                    </p>
                  </>
                )}
              </div>
              <p className="text-gray-500 text-xs mt-2">
                💡 Tip: For best results, use clear, well-lit photos with
                readable text
              </p>
            </div>

            {/* Amount and Currency */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Amount *
                  {ocrFilledFields.has("amount") && (
                    <span className="ml-2 text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">
                      ✓ From Receipt
                    </span>
                  )}
                </label>
                <div className="relative">
                  <HiCurrencyDollar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Currency *
                  {ocrFilledFields.has("currency") && (
                    <span className="ml-2 text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">
                      ✓ From Receipt
                    </span>
                  )}
                </label>
                <select
                  value={formData.currency}
                  onChange={(e) =>
                    setFormData({ ...formData, currency: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  required
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category and Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Category *
                  {ocrFilledFields.has("category") && (
                    <span className="ml-2 text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">
                      ✓ From Receipt
                    </span>
                  )}
                </label>
                <div className="relative">
                  <HiTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Date *
                  {ocrFilledFields.has("date") && (
                    <span className="ml-2 text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">
                      ✓ From Receipt
                    </span>
                  )}
                </label>
                <div className="relative">
                  <HiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Merchant Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Merchant/Vendor Name
                {ocrFilledFields.has("merchantName") && (
                  <span className="ml-2 text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">
                    ✓ From Receipt
                  </span>
                )}
              </label>
              <input
                type="text"
                placeholder="e.g., Amazon, Uber, Starbucks"
                value={formData.merchantName}
                onChange={(e) =>
                  setFormData({ ...formData, merchantName: e.target.value })
                }
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description *
                {ocrFilledFields.has("description") && (
                  <span className="ml-2 text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">
                    ✓ From Receipt
                  </span>
                )}
              </label>
              <textarea
                rows={4}
                placeholder="Enter expense details..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                required
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-3 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-all"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || isProcessingOCR}
                className="px-6 py-3 gradient-bg-primary text-white font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Submitting..." : "Submit Expense"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
