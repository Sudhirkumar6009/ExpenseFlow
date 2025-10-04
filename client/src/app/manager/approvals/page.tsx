"use client";

import React, { useState, useEffect } from "react";
import PanelLayout from "@/components/layout/PanelLayout";
import api from "@/lib/api";
import { convertToINR, formatINR } from "@/lib/currencyConverter";
import { CheckCircle, XCircle, Loader2, AlertCircle } from "lucide-react";

interface ExpenseApproval {
  _id: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  status: string;
  employee: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  receiptUrl?: string;
}

const ManagerApprovalsPage = () => {
  const [approvals, setApprovals] = useState<ExpenseApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inrAmounts, setInrAmounts] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      setLoading(true);
      setError(null);

      const user = await api.getCurrentUser();
      const response = await api.getPendingApprovals(user.id);

      // Handle both array and object responses
      const approvalsData = Array.isArray(response)
        ? response
        : (response as any).data || [];

      setApprovals(approvalsData);

      // Convert all amounts to INR
      const inrConversions: { [key: string]: number } = {};

      for (const approval of approvalsData) {
        try {
          const inrAmount = await convertToINR(
            approval.amount,
            approval.currency
          );
          inrConversions[approval._id] = inrAmount;
        } catch (err) {
          console.error(`Failed to convert ${approval._id}:`, err);
          inrConversions[approval._id] = approval.amount; // Fallback
        }
      }

      setInrAmounts(inrConversions);
    } catch (error: any) {
      console.error("Error fetching approvals:", error);
      setError(
        error.response?.data?.message || "Failed to load pending approvals"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (expenseId: string) => {
    try {
      setProcessingId(expenseId);

      await api.approveExpense(expenseId);

      // Remove from list or refetch
      setApprovals((prev) => prev.filter((a) => a._id !== expenseId));

      // Show success feedback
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

      // Remove from list
      setApprovals((prev) => prev.filter((a) => a._id !== expenseId));

      alert("Expense rejected successfully!");
    } catch (error: any) {
      console.error("Reject error:", error);
      alert(error.response?.data?.message || "Failed to reject expense");
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: {
      [key: string]: { bg: string; text: string; label: string };
    } = {
      Pending: {
        bg: "bg-yellow-500/20",
        text: "text-yellow-400",
        label: "Pending",
      },
      Approved: {
        bg: "bg-green-500/20",
        text: "text-green-400",
        label: "Approved",
      },
      Rejected: {
        bg: "bg-red-500/20",
        text: "text-red-400",
        label: "Rejected",
      },
      "In Review": {
        bg: "bg-blue-500/20",
        text: "text-blue-400",
        label: "In Review",
      },
    };

    const config = statusConfig[status] || statusConfig["Pending"];

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}
      >
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <PanelLayout role="Manager">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        </div>
      </PanelLayout>
    );
  }

  return (
    <PanelLayout role="Manager">
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-lg p-6">
          <h1 className="text-3xl font-bold text-white mb-2">
            Approvals to Review
          </h1>
          <p className="text-gray-400">
            Review and approve/reject team expense requests
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Approvals Table */}
        {approvals.length === 0 ? (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-12 text-center">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              All Caught Up!
            </h3>
            <p className="text-gray-400">No pending approvals at the moment.</p>
          </div>
        ) : (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-900/50 border-b border-gray-700">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Approval Subject
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Request Owner
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Request Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Total Amount
                      <br />
                      (in company's currency)
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {approvals.map((approval) => {
                    const isProcessing = processingId === approval._id;
                    const inrAmount =
                      inrAmounts[approval._id] || approval.amount;
                    const showActions = approval.status === "Pending";

                    return (
                      <tr
                        key={approval._id}
                        className="hover:bg-gray-900/30 transition-colors"
                      >
                        {/* Approval Subject (Description) */}
                        <td className="px-6 py-4 text-white font-medium">
                          {approval.description || "none"}
                        </td>

                        {/* Request Owner */}
                        <td className="px-6 py-4 text-gray-300">
                          {approval.employee
                            ? `${approval.employee.firstName} ${approval.employee.lastName}`
                            : "Unknown"}
                        </td>

                        {/* Category */}
                        <td className="px-6 py-4 text-gray-300">
                          {approval.category || "Other"}
                        </td>

                        {/* Request Status */}
                        <td className="px-6 py-4">
                          {getStatusBadge(approval.status)}
                        </td>

                        {/* Total Amount in INR */}
                        <td className="px-6 py-4">
                          <div className="text-white font-semibold">
                            {formatINR(inrAmount)}
                          </div>
                          {approval.currency !== "INR" && (
                            <div className="text-xs text-gray-400 mt-1">
                              {approval.currency} {approval.amount.toFixed(2)}
                            </div>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4">
                          {showActions ? (
                            <div className="flex items-center justify-center gap-3">
                              <button
                                onClick={() => handleApprove(approval._id)}
                                disabled={isProcessing}
                                className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all flex items-center gap-2"
                              >
                                {isProcessing ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <CheckCircle className="w-4 h-4" />
                                )}
                                Approve
                              </button>
                              <button
                                onClick={() => handleReject(approval._id)}
                                disabled={isProcessing}
                                className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all flex items-center gap-2"
                              >
                                {isProcessing ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <XCircle className="w-4 h-4" />
                                )}
                                Reject
                              </button>
                            </div>
                          ) : (
                            <div className="text-center text-gray-400 text-sm">
                              {approval.status === "Approved" &&
                                "Already Approved"}
                              {approval.status === "Rejected" &&
                                "Already Rejected"}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </PanelLayout>
  );
};

export default ManagerApprovalsPage;
