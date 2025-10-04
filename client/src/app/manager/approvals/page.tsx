'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Eye, Clock } from 'lucide-react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

const PendingApprovalsPage = () => {
  const router = useRouter();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [comment, setComment] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      setLoading(true);
      const userData = await api.getCurrentUser();
      const data = await api.getPendingApprovals(userData.id);
      setExpenses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (expenseId: string) => {
    try {
      setActionLoading(expenseId);
      await api.approveExpense(expenseId, comment[expenseId] || '');
      await fetchPendingApprovals();
      setComment({ ...comment, [expenseId]: '' });
    } catch (error: any) {
      console.error('Error approving expense:', error);
      alert(error.message || 'Failed to approve expense');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (expenseId: string) => {
    const rejectComment = comment[expenseId] || '';
    if (!rejectComment.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    try {
      setActionLoading(expenseId);
      await api.rejectExpense(expenseId, rejectComment);
      await fetchPendingApprovals();
      setComment({ ...comment, [expenseId]: '' });
    } catch (error: any) {
      console.error('Error rejecting expense:', error);
      alert(error.message || 'Failed to reject expense');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          <span className="gradient-text-primary">Pending Approvals</span>
        </h1>
        <p className="text-gray-400">
          Review and approve expense requests from your team
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Pending Approvals</p>
              <p className="text-3xl font-bold text-white mt-2">
                {expenses?.length || 0}
              </p>
            </div>
            <div className="bg-yellow-500/10 p-3 rounded-lg">
              <Clock className="w-8 h-8 text-yellow-400" />
            </div>
          </div>
        </div>

        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Amount</p>
              <p className="text-3xl font-bold text-white mt-2">
                ${expenses?.reduce((sum, e) => sum + (e.amount || 0), 0).toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="bg-blue-500/10 p-3 rounded-lg">
              <CheckCircle className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Average Amount</p>
              <p className="text-3xl font-bold text-white mt-2">
                ${expenses?.length > 0 
                  ? (expenses.reduce((sum, e) => sum + (e.amount || 0), 0) / expenses.length).toFixed(2)
                  : '0.00'}
              </p>
            </div>
            <div className="bg-purple-500/10 p-3 rounded-lg">
              <Eye className="w-8 h-8 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Expenses List */}
      {expenses?.length === 0 ? (
        <div className="glass-dark p-12 rounded-xl border border-gray-700 text-center">
          <Clock className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">
            No Pending Approvals
          </h3>
          <p className="text-gray-500">
            You don't have any expense requests waiting for approval.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {expenses.map((expense) => (
            <div
              key={expense.id || expense._id}
              className="glass-dark p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">
                    {expense.title || expense.description}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Submitted By</p>
                      <p className="text-white font-medium">
                        {expense.submittedBy?.firstName} {expense.submittedBy?.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Amount</p>
                      <p className="text-white font-medium">
                        {expense.currency} {expense.amount}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Category</p>
                      <p className="text-white font-medium">{expense.category}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Date</p>
                      <p className="text-white font-medium">
                        {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {expense.description && (
                    <div className="mt-3">
                      <p className="text-gray-500 text-sm">Description</p>
                      <p className="text-gray-300">{expense.description}</p>
                    </div>
                  )}
                  {expense.merchantName && (
                    <div className="mt-2">
                      <p className="text-gray-500 text-sm">Merchant</p>
                      <p className="text-gray-300">{expense.merchantName}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Receipt */}
              {expense.receiptUrl && (
                <div className="mb-4">
                  <a
                    href={expense.receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    View Receipt
                  </a>
                </div>
              )}

              {/* Comment Input */}
              <div className="mb-4">
                <label className="block text-sm text-gray-400 mb-2">
                  Comment (optional for approval, required for rejection)
                </label>
                <textarea
                  value={comment[expense.id || expense._id] || ''}
                  onChange={(e) =>
                    setComment({
                      ...comment,
                      [expense.id || expense._id]: e.target.value,
                    })
                  }
                  placeholder="Add your comment here..."
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => handleApprove(expense.id || expense._id)}
                  disabled={actionLoading === (expense.id || expense._id)}
                  className="flex-1 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  {actionLoading === (expense.id || expense._id)
                    ? 'Processing...'
                    : 'Approve'}
                </button>
                <button
                  onClick={() => handleReject(expense.id || expense._id)}
                  disabled={actionLoading === (expense.id || expense._id)}
                  className="flex-1 py-3 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <XCircle className="w-5 h-5" />
                  {actionLoading === (expense.id || expense._id)
                    ? 'Processing...'
                    : 'Reject'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingApprovalsPage;
