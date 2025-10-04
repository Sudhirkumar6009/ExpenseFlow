'use client';'use client';



import React, { useState, useEffect } from 'react';import React, { useState, useEffect } from 'react';

import PanelLayout from '@/components/layout/PanelLayout';import AdminLayout from '@/components/admin/AdminLayout';

import Link from 'next/link';import Link from 'next/link';

import {import {

  Users,  Users,

  GitBranch,  GitBranch,

  Building2,  Building2,

  Receipt,  Receipt,

  CheckCircle,  TrendingUp,

  XCircle,  CheckCircle,

  Clock,  XCircle,

  DollarSign,  AlertCircle,

} from 'lucide-react';  ArrowRight,

  DollarSign,

interface DashboardStats {  Calendar,

  totalUsers: number;} from 'lucide-react';

  totalManagers: number;import api from '@/lib/api';

  totalEmployees: number;

  totalExpenses: number;interface DashboardStats {

  pendingExpenses: number;  totalUsers: number;

  approvedExpenses: number;  totalManagers: number;

  rejectedExpenses: number;  totalEmployees: number;

  totalAmount: number;  totalExpenses: number;

}  pendingExpenses: number;

  approvedExpenses: number;

const AdminDashboardPage = () => {  rejectedExpenses: number;

  const [stats, setStats] = useState<DashboardStats>({  totalAmount: number;

    totalUsers: 0,  approvedAmount: number;

    totalManagers: 0,  totalApprovalFlows: number;

    totalEmployees: 0,}

    totalExpenses: 0,

    pendingExpenses: 0,interface RecentActivity {

    approvedExpenses: 0,  _id: string;

    rejectedExpenses: 0,  type: 'expense' | 'user' | 'approval';

    totalAmount: 0,  title: string;

  });  description: string;

  timestamp: string;

  const statCards = [  status?: string;

    {}

      title: 'Total Users',

      value: stats.totalUsers,const AdminDashboardPage = () => {

      icon: Users,  const [stats, setStats] = useState<DashboardStats>({

      color: 'from-blue-500 to-cyan-500',    totalUsers: 0,

      link: '/admin/users',    totalManagers: 0,

    },    totalEmployees: 0,

    {    totalExpenses: 0,

      title: 'Total Expenses',    pendingExpenses: 0,

      value: stats.totalExpenses,    approvedExpenses: 0,

      icon: Receipt,    rejectedExpenses: 0,

      color: 'from-purple-500 to-pink-500',    totalAmount: 0,

      link: '/admin/expenses',    approvedAmount: 0,

    },    totalApprovalFlows: 0,

    {  });

      title: 'Pending',  const [recentExpenses, setRecentExpenses] = useState<any[]>([]);

      value: stats.pendingExpenses,  const [loading, setLoading] = useState(true);

      icon: Clock,

      color: 'from-yellow-500 to-orange-500',  useEffect(() => {

    },    fetchDashboardData();

    {  }, []);

      title: 'Approved',

      value: stats.approvedExpenses,  const fetchDashboardData = async () => {

      icon: CheckCircle,    try {

      color: 'from-green-500 to-emerald-500',      setLoading(true);

    },      const [usersResponse, expensesResponse, flowsResponse] = await Promise.all([

  ];        api.getUsers(''),

        api.getExpenses({}),

  return (        api.getApprovalFlows(''),

    <PanelLayout role="Admin">      ]);

      <div className="space-y-6">

        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-lg p-6">      const users = usersResponse.data || usersResponse;

          <h2 className="text-2xl font-bold text-white mb-2">Welcome to Admin Dashboard</h2>      const expenses = expensesResponse.data || expensesResponse;

          <p className="text-gray-400">Manage users, configure approval workflows, and oversee all expenses</p>      const flows = flowsResponse.data || flowsResponse;

        </div>

      // Calculate stats

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">      const totalUsers = Array.isArray(users) ? users.length : 0;

          {statCards.map((stat, index) => (      const totalManagers = Array.isArray(users)

            <Link        ? users.filter((u: any) => u.role === 'Manager').length

              key={index}        : 0;

              href={stat.link || '#'}      const totalEmployees = Array.isArray(users)

              className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all"        ? users.filter((u: any) => u.role === 'Employee').length

            >        : 0;

              <div className="flex items-center justify-between">

                <div>      const totalExpenses = Array.isArray(expenses) ? expenses.length : 0;

                  <p className="text-gray-400 text-sm font-medium mb-1">{stat.title}</p>      const pendingExpenses = Array.isArray(expenses)

                  <p className="text-3xl font-bold text-white">{stat.value}</p>        ? expenses.filter((e: any) => e.status === 'Pending').length

                </div>        : 0;

                <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>      const approvedExpenses = Array.isArray(expenses)

                  <stat.icon className="w-7 h-7 text-white" />        ? expenses.filter((e: any) => e.status === 'Approved').length

                </div>        : 0;

              </div>      const rejectedExpenses = Array.isArray(expenses)

            </Link>        ? expenses.filter((e: any) => e.status === 'Rejected').length

          ))}        : 0;

        </div>

      const totalAmount = Array.isArray(expenses)

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">        ? expenses.reduce((sum: number, e: any) => sum + (e.amount || 0), 0)

          <Link href="/admin/users" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">        : 0;

            <Users className="w-10 h-10 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />      const approvedAmount = Array.isArray(expenses)

            <h3 className="text-white font-semibold mb-1">Manage Users</h3>        ? expenses

            <p className="text-gray-400 text-sm">Create employees & managers</p>            .filter((e: any) => e.status === 'Approved')

          </Link>            .reduce((sum: number, e: any) => sum + (e.amount || 0), 0)

        : 0;

          <Link href="/admin/approval-flows" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">

            <GitBranch className="w-10 h-10 text-purple-400 mb-3 group-hover:scale-110 transition-transform" />      const totalApprovalFlows = Array.isArray(flows) ? flows.length : 0;

            <h3 className="text-white font-semibold mb-1">Approval Flows</h3>

            <p className="text-gray-400 text-sm">Configure workflows</p>      setStats({

          </Link>        totalUsers,

        totalManagers,

          <Link href="/admin/company" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">        totalEmployees,

            <Building2 className="w-10 h-10 text-green-400 mb-3 group-hover:scale-110 transition-transform" />        totalExpenses,

            <h3 className="text-white font-semibold mb-1">Company Settings</h3>        pendingExpenses,

            <p className="text-gray-400 text-sm">Manage company details</p>        approvedExpenses,

          </Link>        rejectedExpenses,

        totalAmount,

          <Link href="/admin/expenses" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">        approvedAmount,

            <Receipt className="w-10 h-10 text-yellow-400 mb-3 group-hover:scale-110 transition-transform" />        totalApprovalFlows,

            <h3 className="text-white font-semibold mb-1">All Expenses</h3>      });

            <p className="text-gray-400 text-sm">View and override approvals</p>

          </Link>      // Get recent expenses

        </div>      if (Array.isArray(expenses)) {

      </div>        const sorted = [...expenses]

    </PanelLayout>          .sort(

  );            (a: any, b: any) =>

};              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()

          )

export default AdminDashboardPage;          .slice(0, 5);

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
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400 border border-green-500/30">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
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
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-300">Loading dashboard...</p>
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
          <h1 className="text-4xl font-bold mb-2">
            <span className="gradient-text-primary">Admin Dashboard</span>
          </h1>
          <p className="text-gray-400">
            Welcome back! Here's an overview of your organization
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-blue-500/30 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Users</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {stats.totalUsers}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.totalManagers} Managers, {stats.totalEmployees} Employees
                </p>
              </div>
              <Users className="h-12 w-12 text-blue-500 opacity-30" />
            </div>
          </div>

          {/* Total Expenses */}
          <div className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-green-500/30 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Expenses</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {stats.totalExpenses}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.pendingExpenses} Pending
                </p>
              </div>
              <Receipt className="h-12 w-12 text-green-500 opacity-30" />
            </div>
          </div>

          {/* Total Amount */}
          <div className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-purple-500/30 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Amount</p>
                <p className="text-3xl font-bold text-white mt-1">
                  ${stats.totalAmount.toFixed(0)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  ${stats.approvedAmount.toFixed(0)} Approved
                </p>
              </div>
              <DollarSign className="h-12 w-12 text-purple-500 opacity-30" />
            </div>
          </div>

          {/* Approval Flows */}
          <div className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-orange-500/30 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Approval Flows</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {stats.totalApprovalFlows}
                </p>
                <p className="text-xs text-gray-500 mt-1">Active workflows</p>
              </div>
              <GitBranch className="h-12 w-12 text-orange-500 opacity-30" />
            </div>
          </div>
        </div>

        {/* Expense Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-yellow-500/30 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Pending</h3>
              <AlertCircle className="h-6 w-6 text-yellow-500" />
            </div>
            <p className="text-3xl font-bold text-yellow-500">
              {stats.pendingExpenses}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Awaiting approval
            </p>
          </div>

          <div className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-green-500/30 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Approved</h3>
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-green-500">
              {stats.approvedExpenses}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Successfully processed
            </p>
          </div>

          <div className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-red-500/30 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Rejected</h3>
              <XCircle className="h-6 w-6 text-red-500" />
            </div>
            <p className="text-3xl font-bold text-red-500">
              {stats.rejectedExpenses}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Not approved
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                href={action.href}
                className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300 group"
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`${action.color} rounded-lg p-3 group-hover:scale-110 transition-transform`}
                  >
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-400 mt-1">
                      {action.description}
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Expenses */}
        <div className="glass-dark rounded-lg border border-gray-700/50">
          <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
            <h2 className="text-2xl font-bold text-white">Recent Expenses</h2>
            <Link
              href="/admin/expenses"
              className="text-blue-400 hover:text-blue-300 font-medium text-sm flex items-center group"
            >
              View All
              <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No expenses yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Expense
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Submitted By
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {recentExpenses.map((expense) => (
                    <tr key={expense._id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-white">
                          {expense.title}
                        </div>
                        <div className="text-sm text-gray-400">
                          {expense.category}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {expense.submittedBy?.firstName}{' '}
                        {expense.submittedBy?.lastName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">
                        {expense.currency} {expense.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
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
