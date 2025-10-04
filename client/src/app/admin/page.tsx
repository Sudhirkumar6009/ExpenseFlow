'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import Link from 'next/link';
import {
  Users,
  GitBranch,
  Building2,
  Receipt,
  TrendingUp,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  DollarSign,
  Calendar,
} from 'lucide-react';
import api from '@/lib/api';

interface DashboardStats {
  totalUsers: number;
  totalManagers: number;
  totalEmployees: number;
  totalExpenses: number;
  pendingExpenses: number;
  approvedExpenses: number;
  rejectedExpenses: number;
  totalAmount: number;
  approvedAmount: number;
  totalApprovalFlows: number;
}

interface RecentActivity {
  _id: string;
  type: 'expense' | 'user' | 'approval';
  title: string;
  description: string;
  timestamp: string;
  status?: string;
}

const AdminDashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalManagers: 0,
    totalEmployees: 0,
    totalExpenses: 0,
    pendingExpenses: 0,
    approvedExpenses: 0,
    rejectedExpenses: 0,
    totalAmount: 0,
    approvedAmount: 0,
    totalApprovalFlows: 0,
  });
  const [recentExpenses, setRecentExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [usersResponse, expensesResponse, flowsResponse] = await Promise.all([
        api.getUsers(''),
        api.getExpenses({}),
        api.getApprovalFlows(''),
      ]);

      const users = usersResponse.data || usersResponse;
      const expenses = expensesResponse.data || expensesResponse;
      const flows = flowsResponse.data || flowsResponse;

      // Calculate stats
      const totalUsers = Array.isArray(users) ? users.length : 0;
      const totalManagers = Array.isArray(users)
        ? users.filter((u: any) => u.role === 'Manager').length
        : 0;
      const totalEmployees = Array.isArray(users)
        ? users.filter((u: any) => u.role === 'Employee').length
        : 0;

      const totalExpenses = Array.isArray(expenses) ? expenses.length : 0;
      const pendingExpenses = Array.isArray(expenses)
        ? expenses.filter((e: any) => e.status === 'Pending').length
        : 0;
      const approvedExpenses = Array.isArray(expenses)
        ? expenses.filter((e: any) => e.status === 'Approved').length
        : 0;
      const rejectedExpenses = Array.isArray(expenses)
        ? expenses.filter((e: any) => e.status === 'Rejected').length
        : 0;

      const totalAmount = Array.isArray(expenses)
        ? expenses.reduce((sum: number, e: any) => sum + (e.amount || 0), 0)
        : 0;
      const approvedAmount = Array.isArray(expenses)
        ? expenses
            .filter((e: any) => e.status === 'Approved')
            .reduce((sum: number, e: any) => sum + (e.amount || 0), 0)
        : 0;

      const totalApprovalFlows = Array.isArray(flows) ? flows.length : 0;

      setStats({
        totalUsers,
        totalManagers,
        totalEmployees,
        totalExpenses,
        pendingExpenses,
        approvedExpenses,
        rejectedExpenses,
        totalAmount,
        approvedAmount,
        totalApprovalFlows,
      });

      // Get recent expenses
      if (Array.isArray(expenses)) {
        const sorted = [...expenses]
          .sort(
            (a: any, b: any) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          .slice(0, 5);
        setRecentExpenses(sorted);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Create User',
      description: 'Add a new employee or manager',
      icon: Users,
      href: '/admin/users',
      color: 'bg-blue-500',
    },
    {
      title: 'Create Approval Flow',
      description: 'Set up a new approval workflow',
      icon: GitBranch,
      href: '/admin/approval-flows',
      color: 'bg-purple-500',
    },
    {
      title: 'View All Expenses',
      description: 'Review and manage expenses',
      icon: Receipt,
      href: '/admin/expenses',
      color: 'bg-green-500',
    },
    {
      title: 'Company Settings',
      description: 'Update company information',
      icon: Building2,
      href: '/admin/company',
      color: 'bg-orange-500',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
            <AlertCircle className="h-3 w-3 mr-1" />
            Pending
          </span>
        );
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">
            Welcome back! Here's an overview of your organization
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {stats.totalUsers}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.totalManagers} Managers, {stats.totalEmployees} Employees
                </p>
              </div>
              <Users className="h-12 w-12 text-blue-600 opacity-20" />
            </div>
          </div>

          {/* Total Expenses */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Expenses</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {stats.totalExpenses}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.pendingExpenses} Pending
                </p>
              </div>
              <Receipt className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </div>

          {/* Total Amount */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  ${stats.totalAmount.toFixed(0)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  ${stats.approvedAmount.toFixed(0)} Approved
                </p>
              </div>
              <DollarSign className="h-12 w-12 text-purple-600 opacity-20" />
            </div>
          </div>

          {/* Approval Flows */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approval Flows</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {stats.totalApprovalFlows}
                </p>
                <p className="text-xs text-gray-500 mt-1">Active workflows</p>
              </div>
              <GitBranch className="h-12 w-12 text-orange-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Expense Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Pending</h3>
              <AlertCircle className="h-6 w-6 text-yellow-600" />
            </div>
            <p className="text-3xl font-bold text-yellow-600">
              {stats.pendingExpenses}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Awaiting approval
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Approved</h3>
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-green-600">
              {stats.approvedExpenses}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Successfully processed
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Rejected</h3>
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <p className="text-3xl font-bold text-red-600">
              {stats.rejectedExpenses}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Not approved
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                href={action.href}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow group"
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`${action.color} rounded-lg p-3 group-hover:scale-110 transition-transform`}
                  >
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {action.description}
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Expenses */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Recent Expenses</h2>
            <Link
              href="/admin/expenses"
              className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center"
            >
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No expenses yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Expense
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Submitted By
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentExpenses.map((expense) => (
                    <tr key={expense._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {expense.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          {expense.category}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {expense.submittedBy?.firstName}{' '}
                        {expense.submittedBy?.lastName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {expense.currency} {expense.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(expense.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(expense.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
