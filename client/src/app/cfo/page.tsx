'use client';

import React, { useState, useEffect } from 'react';
import { 
  Receipt, 
  Clock, 
  CheckCircle, 
  XCircle, 
  TrendingUp,
  DollarSign,
  FileText,
  Users
} from 'lucide-react';
import api from '@/lib/api';
import { Expense } from '@/types';

export default function CFODashboard() {
  const [stats, setStats] = useState({
    totalExpenses: 0,
    pendingApprovals: 0,
    approvedThisMonth: 0,
    rejectedThisMonth: 0,
    totalAmount: 0,
    pendingAmount: 0,
  });
  const [recentExpenses, setRecentExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch all expenses (CFO sees everything)
      const expenses = await api.getExpenses();

      // Calculate stats
      const pending = expenses.filter((e: Expense) => e.status === 'Pending');
      const approved = expenses.filter((e: Expense) => 
        e.status === 'Approved' && isCurrentMonth(e.createdAt)
      );
      const rejected = expenses.filter((e: Expense) => 
        e.status === 'Rejected' && isCurrentMonth(e.createdAt)
      );

      const totalAmount = expenses.reduce((sum: number, e: Expense) => 
        sum + (e.amount || 0), 0
      );
      const pendingAmount = pending.reduce((sum: number, e: Expense) => 
        sum + (e.amount || 0), 0
      );

      setStats({
        totalExpenses: expenses.length,
        pendingApprovals: pending.length,
        approvedThisMonth: approved.length,
        rejectedThisMonth: rejected.length,
        totalAmount,
        pendingAmount,
      });

      // Get recent expenses (last 5)
      setRecentExpenses(expenses.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const isCurrentMonth = (date: string | Date) => {
    const expenseDate = new Date(date);
    const now = new Date();
    return expenseDate.getMonth() === now.getMonth() && 
           expenseDate.getFullYear() === now.getFullYear();
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Pending: 'bg-yellow-100 text-yellow-800',
      Approved: 'bg-green-100 text-green-800',
      Rejected: 'bg-red-100 text-red-800',
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">CFO Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Company-wide expense overview and final approvals
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Receipt className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Expenses</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalExpenses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending Approvals</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.pendingApprovals}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Amount</p>
              <p className="text-2xl font-semibold text-gray-900">
                ${stats.totalAmount.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending Amount</p>
              <p className="text-2xl font-semibold text-gray-900">
                ${stats.pendingAmount.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Approved This Month</p>
              <p className="text-3xl font-bold text-green-600">{stats.approvedThisMonth}</p>
            </div>
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Rejected This Month</p>
              <p className="text-3xl font-bold text-red-600">{stats.rejectedThisMonth}</p>
            </div>
            <XCircle className="h-12 w-12 text-red-600" />
          </div>
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Expenses</h2>
        </div>
        <div className="overflow-x-auto">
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
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentExpenses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    No expenses found
                  </td>
                </tr>
              ) : (
                recentExpenses.map((expense) => (
                  <tr key={expense.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {expense.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {expense.employeeId || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {expense.currency} {expense.amount?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(expense.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(expense.status)}`}>
                        {expense.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a
          href="/cfo/approvals"
          className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg shadow p-6 hover:from-indigo-600 hover:to-purple-700 transition-all duration-200"
        >
          <Clock className="h-8 w-8 mb-2" />
          <h3 className="text-lg font-semibold">Pending Approvals</h3>
          <p className="text-sm opacity-90">Review and approve expenses</p>
        </a>

        <a
          href="/cfo/expenses"
          className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg shadow p-6 hover:from-blue-600 hover:to-cyan-700 transition-all duration-200"
        >
          <Receipt className="h-8 w-8 mb-2" />
          <h3 className="text-lg font-semibold">All Expenses</h3>
          <p className="text-sm opacity-90">View company-wide expenses</p>
        </a>

        <a
          href="/cfo/reports"
          className="bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg shadow p-6 hover:from-green-600 hover:to-teal-700 transition-all duration-200"
        >
          <FileText className="h-8 w-8 mb-2" />
          <h3 className="text-lg font-semibold">Reports</h3>
          <p className="text-sm opacity-90">Generate financial reports</p>
        </a>
      </div>
    </div>
  );
}
