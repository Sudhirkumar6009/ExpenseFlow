'use client';

import React, { useState, useEffect } from 'react';
import PanelLayout from '@/components/layout/PanelLayout';
import {
  Receipt,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  DollarSign,
  User,
  FileText,
  X,
  MessageSquare,
  Clock,
} from 'lucide-react';
import api from '@/lib/api';

interface Expense {
  _id: string;
  title: string;
  amount: number;
  currency: string;
  category: string;
  description: string;
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedBy: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  approvalHistory: Array<{
    approver: {
      _id: string;
      firstName?: string;
      lastName?: string;
      email: string;
    };
    status: string;
    comments?: string;
    timestamp: string;
  }>;
  receiptUrl?: string;
  receiptUrls?: string[];
  createdAt: string;
  currentApprovalLevel: number;
  approvalFlow?: {
    _id: string;
    name: string;
  };
}

const AllExpensesPage = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [overrideComment, setOverrideComment] = useState('');
  const [overrideAction, setOverrideAction] = useState<'approve' | 'reject' | null>(null);

  const categories = [
    'All',
    'Travel',
    'Food',
    'Office Supplies',
    'Equipment',
    'Software',
    'Marketing',
    'Utilities',
    'Other',
  ];

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    filterExpenses();
  }, [expenses, searchTerm, statusFilter, categoryFilter]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const response = await api.getExpenses({});
      const expensesData = (response as any).data || response;
      setExpenses(expensesData);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      alert('Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  };

  const filterExpenses = () => {
    let filtered = expenses;

    if (searchTerm) {
      filtered = filtered.filter(
        (expense) =>
          expense.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          expense.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          expense.submittedBy?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter((expense) => expense.status === statusFilter);
    }

    if (categoryFilter !== 'All') {
      filtered = filtered.filter((expense) => expense.category === categoryFilter);
    }

    setFilteredExpenses(filtered);
  };

  const handleViewExpense = (expense: Expense) => {
    setSelectedExpense(expense);
    setShowModal(true);
    setOverrideComment('');
    setOverrideAction(null);
  };

  const handleOverrideApproval = async (action: 'approve' | 'reject') => {
    if (!selectedExpense) return;

    if (!overrideComment.trim()) {
      alert('Please provide a comment for the override action');
      return;
    }

    try {
      if (action === 'approve') {
        await api.approveExpense(selectedExpense._id, overrideComment);
        alert('Expense approved successfully');
      } else {
        await api.rejectExpense(selectedExpense._id, overrideComment);
        alert('Expense rejected successfully');
      }
      setShowModal(false);
      fetchExpenses();
    } catch (error: any) {
      console.error('Error overriding approval:', error);
      alert(error.response?.data?.message || 'Failed to override approval');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            <CheckCircle className="h-4 w-4 mr-1" />
            Approved
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <XCircle className="h-4 w-4 mr-1" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
            <AlertCircle className="h-4 w-4 mr-1" />
            Pending
          </span>
        );
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Travel: 'bg-blue-100 text-blue-800',
      Food: 'bg-orange-100 text-orange-800',
      'Office Supplies': 'bg-purple-100 text-purple-800',
      Equipment: 'bg-green-100 text-green-800',
      Software: 'bg-indigo-100 text-indigo-800',
      Marketing: 'bg-pink-100 text-pink-800',
      Utilities: 'bg-yellow-100 text-yellow-800',
      Other: 'bg-gray-100 text-gray-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const approvedAmount = filteredExpenses
    .filter((e) => e.status === 'Approved')
    .reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <PanelLayout role="Admin">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2">
            <span className="gradient-text-primary">All Expenses</span>
          </h1>
          <p className="text-gray-400">
            View and manage all company expenses with override capabilities
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Expenses</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {filteredExpenses.length}
                </p>
              </div>
              <Receipt className="h-10 w-10 text-blue-600 opacity-20" />
            </div>
          </div>
          <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {filteredExpenses.filter((e) => e.status === 'Pending').length}
                </p>
              </div>
              <AlertCircle className="h-10 w-10 text-yellow-600 opacity-20" />
            </div>
          </div>
          <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Amount</p>
                <p className="text-2xl font-bold text-white mt-1">
                  ${totalAmount.toFixed(2)}
                </p>
              </div>
              <DollarSign className="h-10 w-10 text-green-600 opacity-20" />
            </div>
          </div>
          <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Approved Amount</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  ${approvedAmount.toFixed(2)}
                </p>
              </div>
              <CheckCircle className="h-10 w-10 text-green-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search expenses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="relative">
              <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === 'All' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Expenses Table */}
        <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-400">Loading expenses...</p>
            </div>
          ) : filteredExpenses.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400">No expenses found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900/50 border-b border-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Expense Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Submitted By
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-200">
                  {filteredExpenses.map((expense) => (
                    <tr key={expense._id} className="hover:bg-gray-900/50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-white">
                          {expense.title}
                        </div>
                        <div className="text-sm text-gray-400 truncate max-w-xs">
                          {expense.description}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-blue-600 font-semibold text-xs">
                              {expense.submittedBy?.firstName?.[0] ||
                                expense.submittedBy?.email[0].toUpperCase()}
                            </span>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm text-white">
                              {expense.submittedBy?.firstName}{' '}
                              {expense.submittedBy?.lastName}
                            </div>
                            <div className="text-xs text-gray-400">
                              {expense.submittedBy?.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-white">
                          {expense.currency} {expense.amount.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getCategoryColor(
                            expense.category
                          )}`}
                        >
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {new Date(expense.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(expense.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleViewExpense(expense)}
                          className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                        >
                          <Eye className="h-5 w-5 mr-1" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Expense Detail Modal */}
      {showModal && selectedExpense && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full my-8">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white">Expense Details</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-400"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Expense Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Title
                  </label>
                  <p className="text-lg font-semibold text-white">
                    {selectedExpense.title}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Amount
                  </label>
                  <p className="text-lg font-semibold text-white">
                    {selectedExpense.currency} {selectedExpense.amount.toFixed(2)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Category
                  </label>
                  <span
                    className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getCategoryColor(
                      selectedExpense.category
                    )}`}
                  >
                    {selectedExpense.category}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Date
                  </label>
                  <p className="text-white">
                    {new Date(selectedExpense.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Description
                  </label>
                  <p className="text-white">{selectedExpense.description}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Submitted By
                  </label>
                  <p className="text-white">
                    {selectedExpense.submittedBy?.firstName}{' '}
                    {selectedExpense.submittedBy?.lastName} (
                    {selectedExpense.submittedBy?.email})
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Current Status
                  </label>
                  {getStatusBadge(selectedExpense.status)}
                </div>
              </div>

              {/* Approval History */}
              {selectedExpense.approvalHistory &&
                selectedExpense.approvalHistory.length > 0 && (
                  <div className="pt-6 border-t border-gray-700">
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Approval History
                    </h3>
                    <div className="space-y-4">
                      {selectedExpense.approvalHistory.map((approval, index) => (
                        <div
                          key={index}
                          className="bg-gray-900/50 rounded-lg p-4 flex items-start space-x-4"
                        >
                          <div
                            className={`h-10 w-10 rounded-full flex items-center justify-center ${
                              approval.status === 'Approved'
                                ? 'bg-green-100'
                                : approval.status === 'Rejected'
                                ? 'bg-red-100'
                                : 'bg-yellow-100'
                            }`}
                          >
                            {approval.status === 'Approved' ? (
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            ) : approval.status === 'Rejected' ? (
                              <XCircle className="h-5 w-5 text-red-600" />
                            ) : (
                              <Clock className="h-5 w-5 text-yellow-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-medium text-white">
                                {approval.approver?.firstName}{' '}
                                {approval.approver?.lastName}
                              </p>
                              <span
                                className={`text-xs font-semibold ${
                                  approval.status === 'Approved'
                                    ? 'text-green-600'
                                    : approval.status === 'Rejected'
                                    ? 'text-red-600'
                                    : 'text-yellow-600'
                                }`}
                              >
                                {approval.status}
                              </span>
                            </div>
                            {approval.comments && (
                              <p className="text-sm text-gray-400 mb-1">
                                {approval.comments}
                              </p>
                            )}
                            <p className="text-xs text-gray-400">
                              {new Date(approval.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Admin Override Actions */}
              {selectedExpense.status === 'Pending' && (
                <div className="pt-6 border-t border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Admin Override
                  </h3>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-yellow-800">
                        As an admin, you can override the approval process and directly
                        approve or reject this expense.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Override Comment *
                      </label>
                      <textarea
                        value={overrideComment}
                        onChange={(e) => setOverrideComment(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Provide a reason for your override action..."
                      />
                    </div>

                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleOverrideApproval('approve')}
                        className="flex items-center space-x-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <CheckCircle className="h-5 w-5" />
                        <span>Approve Expense</span>
                      </button>
                      <button
                        onClick={() => handleOverrideApproval('reject')}
                        className="flex items-center space-x-2 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <XCircle className="h-5 w-5" />
                        <span>Reject Expense</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </PanelLayout>
  );
};

export default AllExpensesPage;
