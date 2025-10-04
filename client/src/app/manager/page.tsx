'use client';

import React, { useState, useEffect } from 'react';
import PanelLayout from '@/components/layout/PanelLayout';
import Link from 'next/link';
import {
  Clock,
  Receipt,
  CheckCircle,
  XCircle,
  Users,
  DollarSign,
} from 'lucide-react';

interface DashboardStats {
  pendingApprovals: number;
  approvedToday: number;
  teamExpenses: number;
  myExpenses: number;
  totalAmount: number;
}

const ManagerDashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats>({
    pendingApprovals: 0,
    approvedToday: 0,
    teamExpenses: 0,
    myExpenses: 0,
    totalAmount: 0,
  });

  const statCards = [
    {
      title: 'Pending Approvals',
      value: stats.pendingApprovals,
      icon: Clock,
      color: 'from-yellow-500 to-orange-500',
      link: '/manager/approvals',
    },
    {
      title: 'Approved Today',
      value: stats.approvedToday,
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
    },
    {
      title: 'Team Expenses',
      value: stats.teamExpenses,
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      link: '/manager/team-expenses',
    },
    {
      title: 'My Expenses',
      value: stats.myExpenses,
      icon: Receipt,
      color: 'from-purple-500 to-pink-500',
      link: '/manager/my-expenses',
    },
  ];

  return (
    <PanelLayout role="Manager">
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-2">Welcome to Manager Dashboard</h2>
          <p className="text-gray-400">Review and approve team expenses, manage your team</p>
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
          <Link href="/manager/approvals" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">
            <Clock className="w-10 h-10 text-yellow-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">Pending Approvals</h3>
            <p className="text-gray-400 text-sm">Review expenses waiting for approval</p>
          </Link>

          <Link href="/manager/team-expenses" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">
            <Users className="w-10 h-10 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">Team Expenses</h3>
            <p className="text-gray-400 text-sm">View all team member expenses</p>
          </Link>

          <Link href="/manager/my-expenses" className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group">
            <Receipt className="w-10 h-10 text-purple-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">My Expenses</h3>
            <p className="text-gray-400 text-sm">Submit and track your expenses</p>
          </Link>
        </div>
      </div>
    </PanelLayout>
  );
};

export default ManagerDashboardPage;
