"use client";

import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  AlertCircle,
  TrendingUp,
  Users,
} from "lucide-react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { convertToINR, formatINR } from "@/lib/currencyConverter";

const PendingApprovalsPage = () => {
  const router = useRouter();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [comment, setComment] = useState<{ [key: string]: string }>({});
  const [user, setUser] = useState<any>(null);
  const [inrAmounts, setInrAmounts] = useState<{ [key: string]: number }>({});
  const [companyCurrency, setCompanyCurrency] = useState<string>("USD");

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      setLoading(true);
      const userData: any = await api.getCurrentUser();
      setUser(userData);

      const defaultCurrency = userData?.company?.defaultCurrency || "USD";
      setCompanyCurrency(defaultCurrency);

      console.log("🔍 Fetching pending approvals for user:", {
        userId: userData.id,
        role: userData.role,
        companyId: userData.company?._id,
      });

      const data: any = await api.getPendingApprovals();

      console.log("📊 Raw API response:", {
        isArray: Array.isArray(data),
        count: Array.isArray(data) ? data.length : 0,
        data: data,
      });

      // Filter to only show pending expenses
      const pendingExpenses = Array.isArray(data)
        ? data.filter((exp: any) => exp.status === "Pending")
        : [];

      console.log("✅ Filtered pending expenses:", {
        count: pendingExpenses.length,
        expenses: pendingExpenses,
      });

      setExpenses(pendingExpenses);

      // Convert amounts to INR
      if (pendingExpenses.length > 0) {
        const conversions = await Promise.all(
          pendingExpenses.map(async (expense: any) => {
            const expenseId = expense._id || expense.id;
            const baseAmount = expense.convertedAmount || expense.amount;
            const baseCurrency = expense.convertedAmount
              ? defaultCurrency
              : expense.currency || defaultCurrency;

            try {
              const inrAmount = await convertToINR(baseAmount, baseCurrency);
              return [expenseId, inrAmount] as const;
            } catch (err) {
              console.error(`Failed to convert ${expenseId}:`, err);
              return [expenseId, baseAmount] as const;
            }
          })
        );

        const conversionMap = conversions.reduce<{ [key: string]: number }>(
          (acc, [id, value]) => {
            acc[id] = value;
            return acc;
          },
          {}
        );

        setInrAmounts(conversionMap);
      }
    } catch (error) {
      console.error("Error fetching pending approvals:", error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (expenseId: string) => {
    try {
      setActionLoading(expenseId);
      const approvalComment = comment[expenseId]?.trim() || undefined;

      await api.approveExpense(expenseId, approvalComment);

      // Show success message
      alert("✅ Expense approved successfully!");

      // Refresh the list
      await fetchPendingApprovals();

      // Clear comment
      setComment({ ...comment, [expenseId]: "" });
    } catch (error: any) {
      console.error("Error approving expense:", error);
      alert(
        "❌ " +
          (error.response?.data?.message ||
            error.message ||
            "Failed to approve expense")
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (expenseId: string) => {
    const rejectComment = comment[expenseId]?.trim() || "";
    if (!rejectComment) {
      alert("⚠️ Please provide a reason for rejection");
      return;
    }

    try {
      setActionLoading(expenseId);

      await api.rejectExpense(expenseId, rejectComment);

      // Show success message
      alert("✅ Expense rejected successfully!");

      // Refresh the list
      await fetchPendingApprovals();

      // Clear comment
      setComment({ ...comment, [expenseId]: "" });
    } catch (error: any) {
      console.error("Error rejecting expense:", error);
      alert(
        "❌ " +
          (error.response?.data?.message ||
            error.message ||
            "Failed to reject expense")
      );
    } finally {
      setActionLoading(null);
    }
  };

  const formatCompanyCurrency = (value: number) => {
    if (!value && value !== 0) return "-";
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: companyCurrency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    } catch (err) {
      return `${companyCurrency} ${value.toFixed(0)}`;
    }
  };

  const getWorkflowInfo = (expense: any) => {
    if (!expense.requiredApprovers || expense.requiredApprovers.length === 0) {
      return "No workflow configured";
    }

    const currentStep = expense.currentApprovalStep || 0;
    const currentApprovers = expense.requiredApprovers.filter(
      (app: any) => (app.step || 0) === currentStep && app.status === "Pending"
    );

    if (currentApprovers.length === 0) {
      return "Awaiting workflow";
    }

    const approverNames = currentApprovers
      .map((app: any) => {
        const user = app.user;
        return (
          `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
          "Approver"
        );
      })
      .join(", ");

    return `Step ${currentStep}: ${approverNames}`;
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
          Review and approve expense requests from your team • Showing only{" "}
          <span className="text-yellow-400 font-semibold">Pending</span> status
          expenses
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
              <p className="text-gray-400 text-sm">Total Amount (INR)</p>
              <p className="text-3xl font-bold text-white mt-2">
                {expenses?.length > 0
                  ? formatINR(
                      Object.values(inrAmounts).reduce(
                        (sum, val) => sum + val,
                        0
                      )
                    )
                  : formatINR(0)}
              </p>
            </div>
            <div className="bg-blue-500/10 p-3 rounded-lg">
              <TrendingUp className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Average Amount (INR)</p>
              <p className="text-3xl font-bold text-white mt-2">
                {expenses?.length > 0
                  ? formatINR(
                      Object.values(inrAmounts).reduce(
                        (sum, val) => sum + val,
                        0
                      ) / expenses.length
                    )
                  : formatINR(0)}
              </p>
            </div>
            <div className="bg-purple-500/10 p-3 rounded-lg">
              <Eye className="w-8 h-8 text-purple-400" />
            </div>
          </div>
        </div>

        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Company Currency</p>
              <p className="text-3xl font-bold text-white mt-2">
                {companyCurrency}
              </p>
            </div>
            <div className="bg-green-500/10 p-3 rounded-lg">
              <Users className="w-8 h-8 text-green-400" />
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
          <p className="text-gray-600 text-sm mt-2">
            All expenses with "Pending" status that require your approval will
            appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {expenses.map((expense) => {
            const expenseId = expense._id || expense.id;
            const inrAmount = inrAmounts[expenseId] || expense.amount;
            const companyAmount = expense.convertedAmount || expense.amount;

            return (
              <div
                key={expenseId}
                className="glass-dark p-6 rounded-xl border border-gray-700 hover:border-blue-500/30 transition-all"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-white">
                        {expense.title || expense.description}
                      </h3>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                        Pending Approval
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                      <div>
                        <p className="text-gray-500">Submitted By</p>
                        <p className="text-white font-medium">
                          {expense.employee?.firstName ||
                            expense.submittedBy?.firstName}{" "}
                          {expense.employee?.lastName ||
                            expense.submittedBy?.lastName}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Original Amount</p>
                        <p className="text-white font-medium">
                          {expense.currency} {expense.amount?.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Company Currency</p>
                        <p className="text-white font-medium">
                          {formatCompanyCurrency(companyAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Amount (INR)</p>
                        <p className="text-white font-bold text-lg">
                          {formatINR(inrAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Category</p>
                        <p className="text-white font-medium">
                          {expense.category || "Other"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Submitted On</p>
                        <p className="text-white font-medium">
                          {new Date(
                            expense.createdAt || expense.date
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Workflow Status</p>
                        <p className="text-blue-300 font-medium text-xs">
                          {getWorkflowInfo(expense)}
                        </p>
                      </div>
                    </div>

                    {expense.description && expense.title && (
                      <div className="mt-3 p-3 bg-gray-800/50 rounded-lg">
                        <p className="text-gray-500 text-sm mb-1">
                          Description
                        </p>
                        <p className="text-gray-300">{expense.description}</p>
                      </div>
                    )}

                    {expense.merchantName && (
                      <div className="mt-2">
                        <p className="text-gray-500 text-sm">Merchant</p>
                        <p className="text-gray-300">{expense.merchantName}</p>
                      </div>
                    )}

                    {expense.notes && (
                      <div className="mt-2 p-3 bg-blue-500/5 rounded-lg border border-blue-500/20">
                        <p className="text-gray-500 text-sm mb-1">Notes</p>
                        <p className="text-gray-300 text-sm">{expense.notes}</p>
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
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-all border border-blue-500/30"
                    >
                      <Eye className="w-4 h-4" />
                      View Receipt
                    </a>
                  </div>
                )}

                {/* Comment Input */}
                <div className="mb-4">
                  <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Comment (optional for approval,{" "}
                    <span className="text-red-400 font-semibold">
                      required for rejection
                    </span>
                    )
                  </label>
                  <textarea
                    value={comment[expenseId] || ""}
                    onChange={(e) =>
                      setComment({
                        ...comment,
                        [expenseId]: e.target.value,
                      })
                    }
                    placeholder="Add your approval/rejection comment here..."
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => handleApprove(expenseId)}
                    disabled={actionLoading === expenseId}
                    className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-green-500/50"
                  >
                    {actionLoading === expenseId ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Approve Expense
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleReject(expenseId)}
                    disabled={actionLoading === expenseId}
                    className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-red-500/50"
                  >
                    {actionLoading === expenseId ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5" />
                        Reject Expense
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PendingApprovalsPage;
