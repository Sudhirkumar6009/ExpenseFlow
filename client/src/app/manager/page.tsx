"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { convertToINR, formatINR } from "@/lib/currencyConverter";
import {
  Clock,
  Receipt,
  CheckCircle,
  Users,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  X,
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
  const [myApprovedExpenses, setMyApprovedExpenses] = useState<any[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [inrAmounts, setInrAmounts] = useState<{
    total: number;
    pending: number;
    approved: number;
    expenses: { [key: string]: number };
    myApproved: { [key: string]: number };
  }>({
    total: 0,
    pending: 0,
    approved: 0,
    expenses: {},
    myApproved: {},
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

      // Fetch manager's approved expenses
      const approvedExpenses = await api.getMyExpenses({ status: "Approved" });
      setMyApprovedExpenses(approvedExpenses);

      // Convert amounts to INR using company default currency
      const companyCurrency =
        (userData as any).company?.defaultCurrency || "USD";

      const [totalInINR, pendingInINR, approvedInINR] = await Promise.all([
        convertToINR(dashboardStats.totalAmount || 0, companyCurrency),
        convertToINR(dashboardStats.pendingAmount || 0, companyCurrency),
        convertToINR(dashboardStats.approvedAmount || 0, companyCurrency),
      ]);

      // Convert individual expense amounts for pending approvals
      const expenseAmounts: { [key: string]: number } = {};
      if (dashboardStats.pendingApprovals) {
        await Promise.all(
          dashboardStats.pendingApprovals.map(async (expense: any) => {
            try {
              const inrAmount = await convertToINR(
                expense.amount,
                expense.currency || companyCurrency
              );
              expenseAmounts[expense._id] = inrAmount;
            } catch (err) {
              expenseAmounts[expense._id] = expense.amount;
            }
          })
        );
      }

      // Convert individual expense amounts for my approved expenses
      const myApprovedAmounts: { [key: string]: number } = {};
      if (approvedExpenses) {
        await Promise.all(
          approvedExpenses.map(async (expense: any) => {
            try {
              const inrAmount = await convertToINR(
                expense.amount,
                expense.currency || companyCurrency
              );
              myApprovedAmounts[expense._id] = inrAmount;
            } catch (err) {
              myApprovedAmounts[expense._id] = expense.amount;
            }
          })
        );
      }

      setInrAmounts({
        total: totalInINR,
        pending: pendingInINR,
        approved: approvedInINR,
        expenses: expenseAmounts,
        myApproved: myApprovedAmounts,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (expenseId: string) => {
    try {
      setProcessingId(expenseId);

      const comment = prompt("Add an approval comment (optional):")?.trim();

      await api.approveExpense(
        expenseId,
        comment && comment.length > 0 ? comment : undefined
      );

      // Refresh dashboard data
      await fetchDashboardData();

      alert("Expense approved successfully!");
    } catch (error: any) {
      console.error("Approve error:", error);
      alert(error.response?.data?.message || "Failed to approve expense");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (expenseId: string) => {
    const reason = prompt("Please provide a reason for rejection:");

    if (!reason || reason.trim() === "") {
      alert("Rejection reason is required");
      return;
    }

    try {
      setProcessingId(expenseId);

      await api.rejectExpense(expenseId, reason);

      // Refresh dashboard data
      await fetchDashboardData();

      alert("Expense rejected successfully!");
    } catch (error: any) {
      console.error("Reject error:", error);
      alert(error.response?.data?.message || "Failed to reject expense");
    } finally {
      setProcessingId(null);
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
      link: "/manager/team-expenses",
    },
    {
      title: "My Expenses",
      value: stats.myExpenses,
      icon: Receipt,
      color: "from-purple-500 to-pink-500",
      link: "/manager/my-expenses",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Welcome, {user?.firstName || "Manager"}!
            </h2>
            <p className="text-gray-400">
              Review and approve team expenses, manage your team
            </p>
            +
            {user?.company && (
              <p className="text-sm text-blue-300 mt-1">
                {user.company.name} • Default Currency:{" "}
                {user.company.defaultCurrency}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-right">
              <p className="text-sm text-gray-400">Total Team Value</p>
              <p className="text-2xl font-bold text-white">
                {formatINR(inrAmounts.total)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-yellow-300">
                {stats.pendingApprovals} pending approval
                {stats.pendingApprovals !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Link
            key={index}
            href={stat.link || "#"}
            prefetch={true}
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
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Team Overview</h3>
            <span className="text-sm text-blue-300">
              {stats.teamStats.totalMembers || 0} team member
              {(stats.teamStats.totalMembers || 0) !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-900/40 rounded-lg p-4 border border-gray-700">
              <p className="text-gray-400 text-sm mb-1">Team Members</p>
              <p className="text-2xl font-bold text-white">
                {stats.teamStats.totalMembers || 0}
              </p>
            </div>
            <div className="bg-gray-900/40 rounded-lg p-4 border border-gray-700">
              <p className="text-gray-400 text-sm mb-1">Total Expenses</p>
              <p className="text-2xl font-bold text-white">
                {stats.teamExpenses || 0}
              </p>
            </div>
            <div className="bg-gray-900/40 rounded-lg p-4 border border-gray-700">
              <p className="text-gray-400 text-sm mb-1">Total Amount (INR)</p>
              <p className="text-2xl font-bold text-white">
                {formatINR(inrAmounts.total)}
              </p>
            </div>
            <div className="bg-gray-900/40 rounded-lg p-4 border border-gray-700">
              <p className="text-yellow-300 text-sm mb-1">Pending Amount</p>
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
          prefetch={true}
          className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
        >
          <Clock className="w-10 h-10 text-yellow-400 mb-3 group-hover:scale-110 transition-transform" />
          <h3 className="text-white font-semibold mb-1">Pending Approvals</h3>
          <p className="text-gray-400 text-sm">
            Review expenses waiting for approval
          </p>
        </Link>

        <Link
          href="/manager/team-expenses"
          prefetch={true}
          className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
        >
          <Users className="w-10 h-10 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
          <h3 className="text-white font-semibold mb-1">Team Expenses</h3>
          <p className="text-gray-400 text-sm">View all team member expenses</p>
        </Link>

        <Link
          href="/manager/my-expenses"
          prefetch={true}
          className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800/70 transition-all group"
        >
          <Receipt className="w-10 h-10 text-purple-400 mb-3 group-hover:scale-110 transition-transform" />
          <h3 className="text-white font-semibold mb-1">My Expenses</h3>
          <p className="text-gray-400 text-sm">
            View and submit your own expenses
          </p>
        </Link>
      </div>

      {stats.pendingApprovalsList && stats.pendingApprovalsList.length > 0 && (
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Pending Approvals</h3>
            <Link
              href="/manager/approvals"
              prefetch={true}
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium"
            >
              View All ({stats.pendingApprovals})
            </Link>
          </div>
          <div className="space-y-3">
            {stats.pendingApprovalsList.slice(0, 5).map((expense: any) => {
              const inrAmount =
                inrAmounts.expenses[expense._id] || expense.amount;
              const isProcessing = processingId === expense._id;

              return (
                <div
                  key={expense._id}
                  className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700/50"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="text-white font-semibold truncate">
                      {expense.title ||
                        expense.description ||
                        "Untitled Expense"}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      {expense.employee?.firstName ||
                        expense.submittedBy?.firstName}{" "}
                      {expense.employee?.lastName ||
                        expense.submittedBy?.lastName}{" "}
                      • {expense.category || "Other"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right flex-shrink-0">
                      <p className="text-white font-bold text-lg">
                        {formatINR(inrAmount)}
                      </p>
                      {expense.currency !== "INR" && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {expense.currency} {expense.amount.toFixed(2)}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleApprove(expense._id)}
                        disabled={isProcessing}
                        className="p-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Approve"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <ThumbsUp className="w-5 h-5" />
                        )}
                      </button>
                      <button
                        onClick={() => handleReject(expense._id)}
                        disabled={isProcessing}
                        className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Reject"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <ThumbsDown className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {stats.pendingApprovals > 5 && (
            <div className="mt-4 text-center">
              <Link
                href="/manager/approvals"
                prefetch={true}
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium"
              >
                + {stats.pendingApprovals - 5} more pending approval
                {stats.pendingApprovals - 5 !== 1 ? "s" : ""}
              </Link>
            </div>
          )}
        </div>
      )}

      {myApprovedExpenses && myApprovedExpenses.length > 0 && (
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">
              My Approved Expenses
            </h3>
            <Link
              href="/manager/my-expenses"
              prefetch={true}
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium"
            >
              View All ({myApprovedExpenses.length})
            </Link>
          </div>
          <div className="space-y-3">
            {myApprovedExpenses.slice(0, 5).map((expense: any) => {
              const inrAmount =
                inrAmounts.myApproved[expense._id] || expense.amount;

              return (
                <div
                  key={expense._id}
                  className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700/50"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="text-white font-semibold truncate">
                      {expense.title ||
                        expense.description ||
                        "Untitled Expense"}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      {expense.category || "Other"} • Submitted on{" "}
                      {expense.createdAt
                        ? new Date(expense.createdAt).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-white font-bold text-lg">
                      {formatINR(inrAmount)}
                    </p>
                    {expense.currency !== "INR" && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {expense.currency} {expense.amount.toFixed(2)}
                      </p>
                    )}
                    <span className="text-xs px-2.5 py-1 rounded-full bg-green-500/20 text-green-400 mt-2 inline-block font-medium">
                      Approved
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          {myApprovedExpenses.length > 5 && (
            <div className="mt-4 text-center">
              <Link
                href="/manager/my-expenses"
                prefetch={true}
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium"
              >
                + {myApprovedExpenses.length - 5} more approved expense
                {myApprovedExpenses.length - 5 !== 1 ? "s" : ""}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ManagerDashboardPage;
