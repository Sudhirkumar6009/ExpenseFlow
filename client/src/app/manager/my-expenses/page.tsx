"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import PanelLayout from "@/components/layout/PanelLayout";
import api from "@/lib/api";
import { convertToINR, formatINR } from "@/lib/currencyConverter";
import { Loader2, AlertCircle, Receipt, PencilLine } from "lucide-react";

interface PersonalExpense {
  _id?: string;
  id?: string;
  title?: string;
  description?: string;
  category?: string;
  amount: number;
  currency: string;
  convertedAmount?: number;
  conversionRate?: number;
  status: string;
  date?: string;
  createdAt?: string;
  updatedAt?: string;
  approvalHistory?: Array<{
    approver?: {
      firstName?: string;
      lastName?: string;
      email?: string;
    };
    status?: string;
    comments?: string;
    timestamp?: string;
  }>;
  rejectionReason?: string;
  notes?: string;
}

const statusFilters = ["All", "Pending", "In Review", "Approved", "Rejected"];

const ManagerMyExpensesPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<PersonalExpense[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [companyCurrency, setCompanyCurrency] = useState<string>("INR");
  const [inrConversions, setInrConversions] = useState<Record<string, number>>(
    {}
  );

  useEffect(() => {
    fetchExpenses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError(null);

      const user = await api.getCurrentUser();
      const defaultCurrency = (user as any)?.company?.defaultCurrency || "INR";
      setCompanyCurrency(defaultCurrency);

      const filters =
        statusFilter !== "All" ? { status: statusFilter } : undefined;
      const response = await api.getMyExpenses(filters);
      const data: PersonalExpense[] = Array.isArray(response) ? response : [];
      setExpenses(data);

      if (data.length > 0) {
        const conversions = await Promise.all(
          data.map(async (expense, index) => {
            const expenseId = expense._id || expense.id || String(index);
            const baseAmount =
              typeof expense.convertedAmount === "number"
                ? expense.convertedAmount
                : expense.amount;
            const baseCurrency =
              typeof expense.convertedAmount === "number"
                ? defaultCurrency
                : expense.currency || defaultCurrency;

            try {
              const inrAmount = await convertToINR(baseAmount, baseCurrency);
              return [expenseId, inrAmount] as const;
            } catch (err) {
              console.error("INR conversion failed", err);
              return [expenseId, baseAmount] as const;
            }
          })
        );

        const map = conversions.reduce<Record<string, number>>(
          (acc, [id, amount]) => {
            acc[id] = amount;
            return acc;
          },
          {}
        );
        setInrConversions(map);
      } else {
        setInrConversions({});
      }
    } catch (err: any) {
      console.error("Failed to load my expenses", err);
      setError(err?.response?.data?.message || "Unable to load your expenses");
    } finally {
      setLoading(false);
    }
  };

  const summary = useMemo(() => {
    const aggregates = {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      inReview: 0,
    };

    expenses.forEach((expense) => {
      const amountInCompany =
        typeof expense.convertedAmount === "number"
          ? expense.convertedAmount
          : expense.amount;

      aggregates.total += amountInCompany;

      switch (expense.status) {
        case "Pending":
          aggregates.pending += amountInCompany;
          break;
        case "Approved":
          aggregates.approved += amountInCompany;
          break;
        case "Rejected":
          aggregates.rejected += amountInCompany;
          break;
        case "In Review":
          aggregates.inReview += amountInCompany;
          break;
        default:
          break;
      }
    });

    return aggregates;
  }, [expenses]);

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

  const getStatusBadge = (status: string) => {
    const config: Record<string, { bg: string; text: string; label?: string }> =
      {
        Pending: { bg: "bg-yellow-500/20", text: "text-yellow-300" },
        Approved: { bg: "bg-green-500/20", text: "text-green-300" },
        Rejected: { bg: "bg-red-500/20", text: "text-red-300" },
        "In Review": {
          bg: "bg-blue-500/20",
          text: "text-blue-300",
          label: "In Review",
        },
      };

    const badge = config[status] || {
      bg: "bg-gray-500/20",
      text: "text-gray-300",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}
      >
        {badge.label || status}
      </span>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <p className="text-red-300">{error}</p>
        </div>
      );
    }

    if (expenses.length === 0) {
      return (
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-12 text-center">
          <Receipt className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            No expenses yet
          </h3>
          <p className="text-gray-400">
            You haven’t submitted any expenses for this filter.
          </p>
          <Link
            href="/employee/expenses/new"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-md bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-all"
          >
            <PencilLine className="w-4 h-4" />
            Submit a new expense
          </Link>
        </div>
      );
    }

    return (
      <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-900/50 border-b border-gray-700 text-left text-xs uppercase tracking-wider text-gray-400">
                <th className="px-6 py-4">Expense</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Submitted On</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Company Currency</th>
                <th className="px-6 py-4">INR Equivalent</th>
                <th className="px-6 py-4">Approvals</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {expenses.map((expense, index) => {
                const expenseId = expense._id || expense.id || String(index);
                const companyAmount =
                  typeof expense.convertedAmount === "number"
                    ? expense.convertedAmount
                    : expense.amount;
                const inrAmount = inrConversions[expenseId] ?? companyAmount;
                const submittedOn = expense.date || expense.createdAt;

                return (
                  <tr
                    key={expenseId}
                    className="hover:bg-gray-900/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="text-white font-semibold">
                        {expense.title || expense.description || "Expense"}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {expense.currency} {expense.amount.toFixed(2)}
                      </div>
                      {expense.notes && (
                        <div className="text-xs text-blue-300 mt-1">
                          Notes: {expense.notes}
                        </div>
                      )}
                      {expense.rejectionReason && (
                        <div className="text-xs text-red-300 mt-1">
                          Rejection reason: {expense.rejectionReason}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      {expense.category || "Other"}
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      {submittedOn
                        ? new Date(submittedOn).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "-"}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(expense.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-white font-semibold">
                        {formatCompanyCurrency(companyAmount)}
                      </div>
                      {expense.conversionRate &&
                        expense.currency !== companyCurrency && (
                          <div className="text-xs text-gray-400 mt-1">
                            1 {expense.currency} ={" "}
                            {expense.conversionRate.toFixed(2)}{" "}
                            {companyCurrency}
                          </div>
                        )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-white font-semibold">
                        {formatINR(inrAmount)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-300 text-sm space-y-1">
                      {expense.approvalHistory &&
                      expense.approvalHistory.length > 0 ? (
                        expense.approvalHistory.map((entry, idx) => (
                          <div key={`${expenseId}-approval-${idx}`}>
                            <span className="font-semibold text-white">
                              {[
                                entry.approver?.firstName,
                                entry.approver?.lastName,
                              ]
                                .filter(Boolean)
                                .join(" ") || "Approver"}
                            </span>
                            : {entry.status}
                            {entry.comments && (
                              <span className="text-xs text-gray-400 block">
                                {entry.comments}
                              </span>
                            )}
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-500">No approvals yet</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <PanelLayout role="Manager">
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-lg p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">My Expenses</h1>
            <p className="text-gray-400">
              Track every claim you submit, keep an eye on approval progress,
              and ensure comments are recorded for every decision.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="status-filter" className="text-sm text-gray-400">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="bg-gray-900/60 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {statusFilters.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-400">Total Submitted</p>
            <p className="text-2xl font-bold text-white">
              {formatCompanyCurrency(summary.total)}
            </p>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-yellow-300">Pending</p>
            <p className="text-2xl font-bold text-white">
              {formatCompanyCurrency(summary.pending)}
            </p>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-blue-300">In Review</p>
            <p className="text-2xl font-bold text-white">
              {formatCompanyCurrency(summary.inReview)}
            </p>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-green-300">Approved</p>
            <p className="text-2xl font-bold text-white">
              {formatCompanyCurrency(summary.approved)}
            </p>
          </div>
        </div>

        {renderContent()}
      </div>
    </PanelLayout>
  );
};

export default ManagerMyExpensesPage;
