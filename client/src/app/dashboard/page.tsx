"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  HiDocumentAdd,
  HiCurrencyDollar,
  HiCalendar,
  HiTag,
  HiCamera,
  HiUpload,
  HiCheckCircle,
  HiXCircle,
  HiClock,
} from "react-icons/hi";
import {
  extractExpenseFromReceipt,
  validateExtractedData,
} from "@/lib/geminiOCR";

export default function DashboardPage() {
  const [selectedTab, setSelectedTab] = useState("submit");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // OCR states
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrSuccess, setOcrSuccess] = useState(false);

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

  const tabs = [
    { id: "submit", label: "Submit Expense", icon: HiDocumentAdd },
    { id: "pending", label: "Pending Approvals", icon: HiClock },
    { id: "history", label: "Expense History", icon: HiCheckCircle },
  ];

  const mockExpenses = [
    {
      id: 1,
      description: "Client Dinner",
      amount: 150,
      currency: "USD",
      status: "Approved",
      date: "2024-10-01",
    },
    {
      id: 2,
      description: "Office Supplies",
      amount: 75,
      currency: "USD",
      status: "Pending",
      date: "2024-10-02",
    },
    {
      id: 3,
      description: "Travel Expenses",
      amount: 500,
      currency: "USD",
      status: "Rejected",
      date: "2024-10-03",
    },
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
          date: extractedData.date || "", // Empty if not found in image
          description: extractedData.description || "",
          merchantName:
            extractedData.merchantName === "Unknown"
              ? ""
              : extractedData.merchantName || "",
        };

        // Track which fields were filled from the receipt
        if (extractedData.amount) filled.add("amount");
        if (extractedData.currency && extractedData.currency !== "USD")
          filled.add("currency");
        if (extractedData.category && extractedData.category !== "Other")
          filled.add("category");
        if (extractedData.date) filled.add("date");
        if (extractedData.description) filled.add("description");
        if (
          extractedData.merchantName &&
          extractedData.merchantName !== "Unknown"
        )
          filled.add("merchantName");

        setFormData(newFormData);
        setOcrFilledFields(filled);

        // Show appropriate feedback based on validation
        if (validation.isValid) {
          setOcrSuccess(true);
          setOcrError(null);
        } else if (extractedData.confidence > 0.4) {
          // Partial success - some data extracted
          setOcrSuccess(true);
          setOcrError(
            `⚠️ Some details couldn't be extracted from the receipt:\n• ${validation.errors.join(
              "\n• "
            )}\n\nPlease fill in the missing fields manually.`
          );
        } else {
          // Low confidence - poor image quality
          setOcrSuccess(false);
          setOcrError(
            `❌ Could not extract data reliably:\n• ${validation.errors.join(
              "\n• "
            )}\n\nPlease try:\n1. Take a clearer photo with better lighting\n2. Ensure the receipt is flat and in focus\n3. Or fill in the form manually`
          );
        }
      } catch (error: any) {
        console.error("OCR Error:", error);
        setOcrError(
          error.message ||
            "Failed to extract data from receipt. Please fill in manually."
        );
      } finally {
        setIsProcessingOCR(false);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Approved: "bg-green-500/20 text-green-400 border-green-500/30",
      Pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      Rejected: "bg-red-500/20 text-red-400 border-red-500/30",
    };
    return styles[status as keyof typeof styles] || styles.Pending;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            <span className="gradient-text-primary">Expense Dashboard</span>
          </h1>
          <p className="text-gray-400">Manage your expenses and approvals</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              label: "Total Expenses",
              value: "$2,450",
              icon: HiCurrencyDollar,
              color: "from-blue-500 to-cyan-500",
            },
            {
              label: "Pending",
              value: "5",
              icon: HiClock,
              color: "from-yellow-500 to-orange-500",
            },
            {
              label: "Approved",
              value: "12",
              icon: HiCheckCircle,
              color: "from-green-500 to-emerald-500",
            },
            {
              label: "Rejected",
              value: "1",
              icon: HiXCircle,
              color: "from-red-500 to-pink-500",
            },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-dark p-6 rounded-xl border border-gray-700"
            >
              <div
                className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4`}
              >
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">
                {stat.value}
              </div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex space-x-2 glass-dark p-2 rounded-lg inline-flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex items-center px-6 py-3 rounded-lg font-semibold transition-all ${
                  selectedTab === tab.id
                    ? "gradient-bg-primary text-white"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                <tab.icon className="w-5 h-5 mr-2" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {selectedTab === "submit" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-8 rounded-2xl border border-gray-700"
          >
            <h2 className="text-2xl font-bold text-white mb-6">
              Submit New Expense
            </h2>

            <form className="space-y-6">
              {/* OCR Status Messages */}
              {isProcessingOCR && (
                <div className="flex items-center gap-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <div className="animate-spin">
                    <HiClock className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-blue-400 font-medium">
                      Processing receipt with AI...
                    </p>
                    <p className="text-blue-300 text-sm">
                      Extracting expense information using Gemini AI
                    </p>
                  </div>
                </div>
              )}

              {ocrSuccess && !isProcessingOCR && (
                <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <HiCheckCircle className="w-5 h-5 text-green-400" />
                  <div>
                    <p className="text-green-400 font-medium">
                      Receipt scanned successfully! 📸
                    </p>
                    <p className="text-green-300 text-sm">
                      Data extracted from your receipt image. Please review the
                      auto-filled fields below.
                    </p>
                  </div>
                </div>
              )}

              {ocrError && !isProcessingOCR && (
                <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <HiXCircle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-yellow-400 font-medium">OCR Warning</p>
                    <div className="text-yellow-300 text-sm whitespace-pre-line">
                      {ocrError}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-6">
                {/* Amount */}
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
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData({ ...formData, amount: e.target.value })
                      }
                      className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                      step="0.01"
                      required
                    />
                  </div>
                </div>

                {/* Currency */}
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
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="INR">INR - Indian Rupee</option>
                    <option value="JPY">JPY - Japanese Yen</option>
                    <option value="CAD">CAD - Canadian Dollar</option>
                    <option value="AUD">AUD - Australian Dollar</option>
                  </select>
                </div>

                {/* Category */}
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
                    >
                      <option value="Travel">Travel</option>
                      <option value="Food & Dining">Food & Dining</option>
                      <option value="Office Supplies">Office Supplies</option>
                      <option value="Accommodation">Accommodation</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Transportation">Transportation</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Date */}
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

              {/* Receipt Upload */}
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

              {/* Submit Button */}
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  className="px-6 py-3 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 gradient-bg-primary text-white font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all"
                >
                  Submit Expense
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Expense History */}
        {selectedTab === "history" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark rounded-2xl border border-gray-700 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Description
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {mockExpenses.map((expense) => (
                    <tr
                      key={expense.id}
                      className="hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="px-6 py-4 text-white">
                        {expense.description}
                      </td>
                      <td className="px-6 py-4 text-white">
                        {expense.currency} ${expense.amount}
                      </td>
                      <td className="px-6 py-4 text-gray-400">
                        {expense.date}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(
                            expense.status
                          )}`}
                        >
                          {expense.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-red-400 hover:text-red-300 font-semibold">
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Pending Approvals */}
        {selectedTab === "pending" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {mockExpenses
              .filter((e) => e.status === "Pending")
              .map((expense) => (
                <div
                  key={expense.id}
                  className="glass-dark p-6 rounded-xl border border-gray-700"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">
                        {expense.description}
                      </h3>
                      <p className="text-gray-400">
                        Submitted on {expense.date}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">
                        ${expense.amount}
                      </div>
                      <div className="text-gray-400">{expense.currency}</div>
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button className="flex-1 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-all">
                      Approve
                    </button>
                    <button className="flex-1 py-3 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-all">
                      Reject
                    </button>
                  </div>
                </div>
              ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
