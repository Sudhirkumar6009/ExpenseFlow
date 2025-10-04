'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Calendar, DollarSign } from 'lucide-react';
import api from '@/lib/api';

const ExpenseHistoryPage = () => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExpenseHistory();
  }, []);

  const fetchExpenseHistory = async () => {
    try {
      setLoading(true);
      const userData = await api.getCurrentUser();
      const data = await api.getExpenses({ submittedBy: userData.id });
      
      // Filter only approved and rejected expenses
      const history = Array.isArray(data) ? data.filter((e: any) => e.status === 'Approved' || e.status === 'Rejected') : [];
      setExpenses(history);
    } catch (error) {
      console.error('Error fetching expense history:', error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const approvedExpenses = expenses?.filter((e) => e.status === 'Approved') || [];
  const rejectedExpenses = expenses?.filter((e) => e.status === 'Rejected') || [];
  const totalApproved = approvedExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const totalRejected = rejectedExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          <span className="gradient-text-primary">Expense History</span>
        </h1>
        <p className="text-gray-400">View your approved and rejected expenses</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-400 text-sm mb-1">Approved Expenses</p>
              <p className="text-3xl font-bold text-white">{approvedExpenses.length}</p>
              <p className="text-green-400 text-lg mt-2">${totalApproved.toFixed(2)}</p>
            </div>
            <CheckCircle className="w-16 h-16 text-green-500 opacity-30" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500/10 to-rose-500/10 border border-red-500/30 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-400 text-sm mb-1">Rejected Expenses</p>
              <p className="text-3xl font-bold text-white">{rejectedExpenses.length}</p>
              <p className="text-red-400 text-lg mt-2">${totalRejected.toFixed(2)}</p>
            </div>
            <XCircle className="w-16 h-16 text-red-500 opacity-30" />
          </div>
        </div>
      </div>

      {/* Approved Expenses */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
          <CheckCircle className="w-6 h-6 mr-2 text-green-400" />
          Approved Expenses
        </h2>
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg overflow-hidden">
          {approvedExpenses.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-400">No approved expenses yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-700">
              {approvedExpenses.map((expense) => (
                <div key={expense._id || expense.id} className="p-6 hover:bg-gray-700/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-1">
                        {expense.title || expense.description}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-400">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(expense.date).toLocaleDateString()}
                        </span>
                        <span>{expense.category}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-white font-semibold text-lg">
                        <DollarSign className="w-5 h-5" />
                        {expense.amount?.toFixed(2)}
                      </div>
                      <span className="text-xs text-green-400">Approved</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Rejected Expenses */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
          <XCircle className="w-6 h-6 mr-2 text-red-400" />
          Rejected Expenses
        </h2>
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg overflow-hidden">
          {rejectedExpenses.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-400">No rejected expenses</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-700">
              {rejectedExpenses.map((expense) => (
                <div key={expense._id || expense.id} className="p-6 hover:bg-gray-700/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-1">
                        {expense.title || expense.description}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-400">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(expense.date).toLocaleDateString()}
                        </span>
                        <span>{expense.category}</span>
                      </div>
                      {expense.comments && expense.comments.length > 0 && (
                        <p className="mt-2 text-sm text-red-400">
                          Reason: {expense.comments[expense.comments.length - 1]?.comment}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-white font-semibold text-lg">
                        <DollarSign className="w-5 h-5" />
                        {expense.amount?.toFixed(2)}
                      </div>
                      <span className="text-xs text-red-400">Rejected</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpenseHistoryPage;
