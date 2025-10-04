"use client";

import React, { useState, useEffect } from "react";
import PanelLayout from "@/components/layout/PanelLayout";
import Link from "next/link";
import api from "@/lib/api";
import { convertToINR, formatINR } from "@/lib/currencyConverter";
import {
  Clock,
  Receipt,
  CheckCircle,
  XCircle,
  Users,
  DollarSign,
} from "lucide-react";

interface DashboardStats {
  pendingApprovals: number;
  approvedExpenses: number;
  teamExpenses: number;
  myExpenses: number;
  totalAmount: number;
  pendingAmount: number;
  approvedAmount: number;
  recentExpenses: any[];
  pendingApprovalsList: any[];
  teamStats: any;
}

const ManagerDashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats>({
    pendingApprovals: 0,
    approvedExpenses: 0,
    teamExpenses: 0,
    myExpenses: 0,
    totalAmount: 0,
    pendingAmount: 0,
    approvedAmount: 0,
    recentExpenses: [],
    pendingApprovalsList: [],
    teamStats: null,
  });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [inrAmounts, setInrAmounts] = useState<{
    total: number;
    pending: number;
    approved: number;
    expenses: { [key: string]: number };
  }>({
    total: 0,
    pending: 0,
    approved: 0,
    expenses: {},
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const userData = await api.getCurrentUser();
      setUser(userData);

      const dashboardStats: any = await api.getDashboardStats(
        userData.id,
        "Manager"
      );
      setStats({
        pendingApprovals:
          dashboardStats.pendingApprovals?.length ||
          dashboardStats.pendingExpenses ||
          0,
        approvedExpenses: dashboardStats.approvedExpenses || 0,
        teamExpenses: dashboardStats.totalExpenses || 0,
        myExpenses: dashboardStats.myExpenses || 0,
        totalAmount: dashboardStats.totalAmount || 0,
        pendingAmount: dashboardStats.pendingAmount || 0,
        approvedAmount: dashboardStats.approvedAmount || 0,
        recentExpenses: dashboardStats.recentExpenses || [],
        pendingApprovalsList: dashboardStats.pendingApprovals || [],
        teamStats: dashboardStats.teamStats || null,
      });

      // Convert amounts to INR (assuming USD for now, adjust based on your company currency)
      const companyCurrency =
        (userData as any).company?.defaultCurrency || "USD";

      const totalInINR = await convertToINR(
        dashboardStats.totalAmount || 0,
        companyCurrency
      );
      const pendingInINR = await convertToINR(
        dashboardStats.pendingAmount || 0,
        companyCurrency
      );
      const approvedInINR = await convertToINR(
        dashboardStats.approvedAmount || 0,
        companyCurrency
      );

      // Convert individual expense amounts
      const expenseAmounts: { [key: string]: number } = {};
      if (dashboardStats.pendingApprovals) {
        for (const expense of dashboardStats.pendingApprovals) {
          try {
            const inrAmount = await convertToINR(
              expense.amount,
              expense.currency || companyCurrency
            );
            expenseAmounts[expense._id] = inrAmount;
          } catch (err) {
            expenseAmounts[expense._id] = expense.amount;
          }
        }
      }

      setInrAmounts({
        total: totalInINR,
        pending: pendingInINR,
        approved: approvedInINR,
        expenses: expenseAmounts,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Pending Approvals",
      value: stats.pendingApprovals,
      icon: Clock,
      color: "from-yellow-500 to-orange-500",
      link: "/manager/approvals",
    },
    {
      title: "Approved",
      value: stats.approvedExpenses,
      icon: CheckCircle,
      color: "from-green-500 to-emerald-500",
    },
    {
      title: "Team Expenses",
      value: stats.teamExpenses,
      icon: Users,
      color: "from-blue-500 to-cyan-500",
      link: "/manager/team",
    },
    {
      title: "My Expenses",
      value: stats.myExpenses,
      icon: Receipt,
      color: "from-purple-500 to-pink-500",
      link: "/manager/expenses",
    },
  ];

  if (loading) {
    return (
      <PanelLayout role="Manager">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </PanelLayout>
    );
  }

  return (
    <PanelLayout role="Manager">
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            Welcome, {user?.firstName || "Manager"}!
          </h2>
          <p className="text-gray-400">
            Review and approve team expenses, manage your team
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <Link
              key={index}
              href={stat.link || "#"}
              className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium mb-1">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </div>
                <div
                  className={`w-14 h-14 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}
                >
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {stats.teamStats && (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4">Team Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Team Members</p>
                <p className="text-2xl font-bold text-white">
                  {stats.teamStats.totalMembers || 0}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Amount</p>
                <p className="text-2xl font-bold text-white">
                  {formatINR(inrAmounts.total)}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Pending Amount</p>
                <p className="text-2xl font-bold text-yellow-400">
                  {formatINR(inrAmounts.pending)}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/manager/approvals"
            className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
          >
            <Clock className="w-10 h-10 text-yellow-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">Pending Approvals</h3>
            <p className="text-gray-400 text-sm">
              Review expenses waiting for approval
            </p>
          </Link>

          <Link
            href="/manager/team"
            className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
          >
            <Users className="w-10 h-10 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">Team Expenses</h3>
            <p className="text-gray-400 text-sm">
              View all team member expenses
            </p>
          </Link>

          <Link
            href="/manager/expenses"
            className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
          >
            <Receipt className="w-10 h-10 text-purple-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">My Expenses</h3>
            <p className="text-gray-400 text-sm">
              View and submit your own expenses
            </p>
          </Link>
        </div>

        {stats.pendingApprovalsList &&
          stats.pendingApprovalsList.length > 0 && (
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">
                Pending Approvals
              </h3>
              <div className="space-y-3">
                {stats.pendingApprovalsList.slice(0, 5).map((expense: any) => {
                  const inrAmount =
                    inrAmounts.expenses[expense._id] || expense.amount;

                  return (
                    <Link
                      key={expense._id}
                      href={`/manager/approvals#${expense._id}`}
                      className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg hover:bg-gray-900/70 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="text-white font-medium">
                          {expense.description}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {expense.employee?.firstName}{" "}
                          {expense.employee?.lastName} • {expense.category}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-semibold">
                          {formatINR(inrAmount)}
                        </p>
                        {expense.currency !== "INR" && (
                          <p className="text-xs text-gray-400">
                            {expense.currency} {expense.amount.toFixed(2)}
                          </p>
                        )}
                        <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 mt-1 inline-block">
                          Pending
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
      </div>
    </PanelLayout>
  );
};

export default ManagerDashboardPage;
