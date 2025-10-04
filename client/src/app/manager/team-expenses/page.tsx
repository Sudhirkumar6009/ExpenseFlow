"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import PanelLayout from "@/components/layout/PanelLayout";
import api from "@/lib/api";
import { convertToINR, formatINR } from "@/lib/currencyConverter";
import { Loader2, AlertCircle, Users, ArrowUpRight } from "lucide-react";

interface ExpenseRow {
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
  currentApprovalStep?: number;
  submittedBy?: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  employee?: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  approvalFlow?: {
    name?: string;
  };
  requiredApprovers?: Array<{
    user?: {
      _id: string;
      firstName?: string;
      lastName?: string;
      email?: string;
    };
    status?: string;
    step?: number;
  }>;
}

const statusOptions = ["All", "Pending", "In Review", "Approved", "Rejected"];

const ManagerTeamExpensesPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [companyCurrency, setCompanyCurrency] = useState<string>("INR");
  const [inrConversions, setInrConversions] = useState<Record<string, number>>(
    {}
  );

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const user = await api.getCurrentUser();
      const defaultCurrency = (user as any)?.company?.defaultCurrency || "INR";
      setCompanyCurrency(defaultCurrency);

      const filters =
        statusFilter !== "All" ? { status: statusFilter } : undefined;
      const response = await api.getTeamExpenses(filters);
      const expensesData: ExpenseRow[] = Array.isArray(response)
        ? response
        : [];

      setExpenses(expensesData);

      if (expensesData.length > 0) {
        const conversions = await Promise.all(
          expensesData.map(async (expense, index) => {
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
              console.error("Failed to convert to INR", err);
              return [expenseId, baseAmount] as const;
            }
          })
        );

        const conversionMap = conversions.reduce<Record<string, number>>(
          (acc, [id, amount]) => {
            acc[id] = amount;
            return acc;
          },
          {}
        );

        setInrConversions(conversionMap);
      } else {
        setInrConversions({});
      }
    } catch (err: any) {
      console.error("Failed to load team expenses", err);
      setError(err?.response?.data?.message || "Unable to load team expenses");
    } finally {
      setLoading(false);
    }
  };

  const summary = useMemo(() => {
    const totals = {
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
      totals.total += amountInCompany;

      switch (expense.status) {
        case "Pending":
          totals.pending += amountInCompany;
          break;
        case "Approved":
          totals.approved += amountInCompany;
          break;
        case "Rejected":
          totals.rejected += amountInCompany;
          break;
        case "In Review":
          totals.inReview += amountInCompany;
          break;
        default:
          break;
      }
    });

    return totals;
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
    const config: Record<string, { bg: string; text: string }> = {
      Pending: { bg: "bg-yellow-500/20", text: "text-yellow-300" },
      Approved: { bg: "bg-green-500/20", text: "text-green-300" },
      Rejected: { bg: "bg-red-500/20", text: "text-red-300" },
      "In Review": { bg: "bg-blue-500/20", text: "text-blue-300" },
    };

    const badge = config[status] || {
      bg: "bg-gray-500/20",
      text: "text-gray-300",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}
      >
        {status}
      </span>
    );
  };

  const getEscalationLabel = (expense: ExpenseRow) => {
    if (!expense.requiredApprovers || expense.requiredApprovers.length === 0) {
      return "No workflow defined";
    }

    const currentStep = expense.currentApprovalStep ?? 0;
    const pendingCurrent = expense.requiredApprovers.filter(
      (approver) =>
        (approver.step ?? 0) === currentStep && approver.status === "Pending"
    );
    const nextPending = expense.requiredApprovers.filter(
      (approver) =>
        (approver.step ?? 0) > currentStep && approver.status === "Pending"
    );

    const formatName = (approver?: { firstName?: string; lastName?: string }) =>
      [approver?.firstName, approver?.lastName].filter(Boolean).join(" ") ||
      "Approver";

    if (expense.status === "Approved") {
      return "Completed";
    }

    if (expense.status === "Rejected") {
      return "Rejected by workflow";
    }

    if (pendingCurrent.length > 0) {
      return `Waiting for ${pendingCurrent
        .map((item) => formatName(item.user))
        .join(", ")}`;
    }

    if (nextPending.length > 0) {
      return `Escalated to step ${currentStep + 1} (${nextPending
        .map((item) => formatName(item.user))
        .join(", ")})`;
    }

    return "Awaiting workflow update";
  };

  const renderBody = () => {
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
          <Users className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            No expenses found
          </h3>
          <p className="text-gray-400">
            Your team has not submitted any expenses for this filter.
          </p>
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
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Submitted On</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Company Currency</th>
                <th className="px-6 py-4">INR Equivalent</th>
                <th className="px-6 py-4">Escalation</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {expenses.map((expense, index) => {
                const expenseId = expense._id || expense.id || String(index);
                const submitted = expense.date || expense.createdAt;
                const employee = expense.employee || expense.submittedBy;
                const companyAmount =
                  typeof expense.convertedAmount === "number"
                    ? expense.convertedAmount
                    : expense.amount;
                const inrAmount = inrConversions[expenseId] ?? companyAmount;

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
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      {employee
                        ? `${employee.firstName || ""} ${
                            employee.lastName || ""
                          }`.trim() || employee.email
                        : "Unknown"}
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      {expense.category || "Other"}
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      {submitted
                        ? new Date(submitted).toLocaleDateString(undefined, {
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
                    <td className="px-6 py-4 text-gray-300 text-sm">
                      {getEscalationLabel(expense)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <Link
                          href={`/manager/approvals#${expenseId}`}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 transition-all"
                        >
                          View
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </div>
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
        <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-lg p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Team Expenses
            </h1>
            <p className="text-gray-400">
              Monitor every expense your team submits, keep track of approval
              progress, and understand when escalation rules kick in.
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
              className="bg-gray-900/60 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {statusOptions.map((status) => (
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

        {renderBody()}
      </div>
    </PanelLayout>
  );
};

export default ManagerTeamExpensesPage;
