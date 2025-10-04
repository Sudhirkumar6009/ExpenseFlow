'use client';

import React, { useState, useEffect } from 'react';
import PanelLayout from '@/components/layout/PanelLayout';
import Link from 'next/link';
import {
  Receipt,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Upload,
} from 'lucide-react';

interface DashboardStats {
  totalExpenses: number;
  pending: number;
  approved: number;
  rejected: number;
  totalAmount: number;
}

const EmployeeDashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalExpenses: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    totalAmount: 0,
  });

  const statCards = [
    {
      title: 'Total Expenses',
      value: stats.totalExpenses,
      icon: Receipt,
      color: 'from-purple-500 to-pink-500',
      link: '/employee/expenses',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'from-yellow-500 to-orange-500',
    },
    {
      title: 'Approved',
      value: stats.approved,
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      color: 'from-red-500 to-rose-500',
    },
  ];

  return (
    <PanelLayout role="Employee">
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-2">Welcome to Employee Dashboard</h2>
          <p className="text-gray-400">Submit expenses and track approval status</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <Link
              key={index}
              href={stat.link || '#'}
              className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/employee/submit" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">
            <Upload className="w-10 h-10 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">Submit Expense</h3>
            <p className="text-gray-400 text-sm">Create new expense claim</p>
          </Link>

          <Link href="/employee/expenses" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">
            <Receipt className="w-10 h-10 text-purple-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">My Expenses</h3>
            <p className="text-gray-400 text-sm">View all submitted expenses</p>
          </Link>

          <Link href="/employee/history" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">
            <CheckCircle className="w-10 h-10 text-green-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">History</h3>
            <p className="text-gray-400 text-sm">View approved/rejected expenses</p>
          </Link>
        </div>
      </div>
    </PanelLayout>
  );
};

export default EmployeeDashboardPage;
