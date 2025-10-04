'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle, FileText } from 'lucide-react';
import api from '@/lib/api';
import { Expense } from '@/types';

export default function CFOApprovals() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchExpenses();
  }, [filter]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const allExpenses = await api.getExpenses();
      
      // Filter based on selected tab
      let filtered = allExpenses;
      if (filter === 'pending') {
        filtered = allExpenses.filter((e: Expense) => e.status === 'Pending');
      } else if (filter === 'approved') {
        filtered = allExpenses.filter((e: Expense) => e.status === 'Approved');
      } else if (filter === 'rejected') {
        filtered = allExpenses.filter((e: Expense) => e.status === 'Rejected');
      }
      
      setExpenses(filtered);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setLoading(false);
    }
  };

  const handleApprove = async (expenseId: string) => {
    if (!confirm('Are you sure you want to approve this expense? As CFO, this will be the final approval.')) {
      return;
    }

    try {
      setActionLoading(expenseId);
      await api.approveExpense(expenseId, 'Approved by CFO - Final Approval');
      
      // Refresh the list
      await fetchExpenses();
      setActionLoading(null);
    } catch (error: any) {
      console.error('Error approving expense:', error);
      alert(error?.response?.data?.message || 'Failed to approve expense');
      setActionLoading(null);
    }
  };

  const handleReject = async (expenseId: string) => {
    const comment = prompt('Please provide a reason for rejection:');
    if (!comment) return;

    try {
      setActionLoading(expenseId);
      await api.rejectExpense(expenseId, comment);
      
      // Refresh the list
      await fetchExpenses();
      setActionLoading(null);
    } catch (error: any) {
      console.error('Error rejecting expense:', error);
      alert(error?.response?.data?.message || 'Failed to reject expense');
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Pending: 'bg-yellow-100 text-yellow-800',
      Approved: 'bg-green-100 text-green-800',
      Rejected: 'bg-red-100 text-red-800',
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const stats = {
    all: expenses.length,
    pending: expenses.filter(e => e.status === 'Pending').length,
    approved: expenses.filter(e => e.status === 'Approved').length,
    rejected: expenses.filter(e => e.status === 'Rejected').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Expense Approvals</h1>
        <p className="mt-2 text-sm text-gray-600">
          Review and approve company expenses. Your approval is final.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setFilter('pending')}
              className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${
                filter === 'pending'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span>Pending</span>
                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
                  {stats.pending}
                </span>
              </div>
            </button>
            <button
              onClick={() => setFilter('approved')}
              className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${
                filter === 'approved'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span>Approved</span>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                  {stats.approved}
                </span>
              </div>
            </button>
            <button
              onClick={() => setFilter('rejected')}
              className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${
                filter === 'rejected'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <XCircle className="h-4 w-4" />
                <span>Rejected</span>
                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">
                  {stats.rejected}
                </span>
              </div>
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${
                filter === 'all'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>All</span>
                <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs">
                  {stats.all}
                </span>
              </div>
            </button>
          </nav>
        </div>

        {/* Expenses Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : expenses.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No expenses found</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  {filter === 'pending' && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {expenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{expense.description}</div>
                        {expense.receiptUrl && (
                          <a
                            href={expense.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-900 text-xs"
                          >
                            View Receipt
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {expense.employeeId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {expense.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      {expense.currency} {expense.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(expense.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(expense.status)}`}>
                        {expense.status}
                      </span>
                    </td>
                    {filter === 'pending' && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleApprove(expense.id)}
                            disabled={actionLoading === expense.id}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                          >
                            {actionLoading === expense.id ? (
                              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                            ) : (
                              <>
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Approve
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleReject(expense.id)}
                            disabled={actionLoading === expense.id}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                          >
                            {actionLoading === expense.id ? (
                              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                            ) : (
                              <>
                                <XCircle className="h-3 w-3 mr-1" />
                                Reject
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <AlertCircle className="h-5 w-5 text-blue-600 mr-2 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-blue-900">CFO Approval Authority</h3>
            <p className="text-sm text-blue-700 mt-1">
              Your approval as CFO is final and will automatically approve the expense regardless of any 
              pending approval workflows. Use this authority responsibly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
