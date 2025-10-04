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

export default function DashboardPage() {
  const [selectedTab, setSelectedTab] = useState("submit");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptFile(e.target.files[0]);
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
              <div className="grid md:grid-cols-2 gap-6">
                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Amount
                  </label>
                  <div className="relative">
                    <HiCurrencyDollar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      placeholder="0.00"
                      className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>

                {/* Currency */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Currency
                  </label>
                  <select className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500">
                    <option>USD</option>
                    <option>EUR</option>
                    <option>GBP</option>
                    <option>INR</option>
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Category
                  </label>
                  <div className="relative">
                    <HiTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <select className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500">
                      <option>Travel</option>
                      <option>Food & Dining</option>
                      <option>Office Supplies</option>
                      <option>Accommodation</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Date
                  </label>
                  <div className="relative">
                    <HiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="date"
                      className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Enter expense details..."
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Receipt Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Receipt (OCR Enabled)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center cursor-pointer hover:border-red-500 transition-all"
                >
                  {receiptFile ? (
                    <div className="flex items-center justify-center space-x-2">
                      <HiCheckCircle className="w-6 h-6 text-green-400" />
                      <span className="text-white">{receiptFile.name}</span>
                    </div>
                  ) : (
                    <>
                      <HiCamera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-400 mb-2">
                        Click to upload receipt
                      </p>
                      <p className="text-gray-500 text-sm">
                        OCR will automatically extract data
                      </p>
                    </>
                  )}
                </div>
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
