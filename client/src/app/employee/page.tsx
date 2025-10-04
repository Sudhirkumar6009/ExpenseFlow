"use client";

import React, { useState, useEffect } from "react";
import PanelLayout from "@/components/layout/PanelLayout";
import Link from "next/link";
import api from "@/lib/api";
import { convertToINR, formatINR } from "@/lib/currencyConverter";
import {
  Receipt,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Upload,
} from "lucide-react";

interface DashboardStats {
  totalExpenses: number;
  pendingExpenses: number;
  approvedExpenses: number;
  rejectedExpenses: number;
  totalAmount: number;
  pendingAmount: number;
  approvedAmount: number;
  rejectedAmount: number;
  recentExpenses: any[];
}

const EmployeeDashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalExpenses: 0,
    pendingExpenses: 0,
    approvedExpenses: 0,
    rejectedExpenses: 0,
    totalAmount: 0,
    pendingAmount: 0,
    approvedAmount: 0,
    rejectedAmount: 0,
    recentExpenses: [],
  });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [inrAmounts, setInrAmounts] = useState<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    expenses: { [key: string]: number };
  }>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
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
        "Employee"
      );
      setStats({
        totalExpenses: dashboardStats.totalExpenses || 0,
        pendingExpenses: dashboardStats.pendingExpenses || 0,
        approvedExpenses: dashboardStats.approvedExpenses || 0,
        rejectedExpenses: dashboardStats.rejectedExpenses || 0,
        totalAmount: dashboardStats.totalAmount || 0,
        pendingAmount: dashboardStats.pendingAmount || 0,
        approvedAmount: dashboardStats.approvedAmount || 0,
        rejectedAmount: dashboardStats.rejectedAmount || 0,
        recentExpenses: dashboardStats.recentExpenses || [],
      });

      // Convert amounts to INR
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
      const rejectedInINR = await convertToINR(
        dashboardStats.rejectedAmount || 0,
        companyCurrency
      );

      // Convert individual expense amounts
      const expenseAmounts: { [key: string]: number } = {};
      if (dashboardStats.recentExpenses) {
        for (const expense of dashboardStats.recentExpenses) {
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
        rejected: rejectedInINR,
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
      title: "Total Expenses",
      value: stats.totalExpenses,
      icon: Receipt,
      color: "from-purple-500 to-pink-500",
      link: "/employee/expenses",
    },
    {
      title: "Pending",
      value: stats.pendingExpenses,
      icon: Clock,
      color: "from-yellow-500 to-orange-500",
    },
    {
      title: "Approved",
      value: stats.approvedExpenses,
      icon: CheckCircle,
      color: "from-green-500 to-emerald-500",
    },
    {
      title: "Rejected",
      value: stats.rejectedExpenses,
      icon: XCircle,
      color: "from-red-500 to-rose-500",
    },
  ];

  if (loading) {
    return (
      <PanelLayout role="Employee">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </PanelLayout>
    );
  }

  return (
    <PanelLayout role="Employee">
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            Welcome, {user?.firstName || "Employee"}!
          </h2>
          <p className="text-gray-400">
            Submit expenses and track approval status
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

        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Total Amounts</h3>
            <DollarSign className="w-6 h-6 text-green-400" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <div>
              <p className="text-gray-400 text-sm mb-1">Approved Amount</p>
              <p className="text-2xl font-bold text-green-400">
                {formatINR(inrAmounts.approved)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/employee/submit"
            className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
          >
            <Upload className="w-10 h-10 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">Submit Expense</h3>
            <p className="text-gray-400 text-sm">Create new expense claim</p>
          </Link>

          <Link
            href="/employee/expenses"
            className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
          >
            <Receipt className="w-10 h-10 text-purple-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">My Expenses</h3>
            <p className="text-gray-400 text-sm">View all submitted expenses</p>
          </Link>

          <Link
            href="/employee/history"
            className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
          >
            <CheckCircle className="w-10 h-10 text-green-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-white font-semibold mb-1">History</h3>
            <p className="text-gray-400 text-sm">
              View approved/rejected expenses
            </p>
          </Link>
        </div>

        {stats.recentExpenses && stats.recentExpenses.length > 0 && (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4">
              Recent Expenses
            </h3>
            <div className="space-y-3">
              {stats.recentExpenses.slice(0, 5).map((expense: any) => {
                const inrAmount =
                  inrAmounts.expenses[expense._id] || expense.amount;

                return (
                  <div
                    key={expense._id}
                    className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="text-white font-medium">
                        {expense.description}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {expense.category} •{" "}
                        {new Date(expense.date).toLocaleDateString()}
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
                      <span
                        className={`text-xs px-2 py-1 rounded-full mt-1 inline-block ${
                          expense.status === "Approved"
                            ? "bg-green-500/20 text-green-400"
                            : expense.status === "Rejected"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {expense.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </PanelLayout>
  );
};

export default EmployeeDashboardPage;
