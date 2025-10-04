"use client";

import React, { useState, useEffect } from "react";
import { Receipt, Eye, Search, Filter } from "lucide-react";
import api from "@/lib/api";

const TeamExpensesPage = () => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchTeamExpenses();
  }, []);

  useEffect(() => {
    filterExpenses();
  }, [expenses, searchTerm, statusFilter]);

  const fetchTeamExpenses = async () => {
    try {
      setLoading(true);
      const userData = await api.getCurrentUser();

      // Fetch all expenses without filters - backend will handle filtering based on manager role
      const data = await api.getExpenses({});

      // Filter to only show team members' expenses (those who report to this manager)
      const teamExpenses = Array.isArray(data)
        ? data.filter((exp: any) => {
            // Show expenses from employees who report to this manager
            return (
              exp.submittedBy?.manager?._id === userData.id ||
              exp.submittedBy?.manager === userData.id
            );
          })
        : [];

      setExpenses(teamExpenses);
    } catch (error) {
      console.error("Error fetching team expenses:", error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  const filterExpenses = () => {
    let filtered = [...(expenses || [])];

    if (searchTerm) {
      filtered = filtered.filter(
        (expense) =>
          expense.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          expense.description
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          expense.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          expense.submittedBy?.firstName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          expense.submittedBy?.lastName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "All") {
      filtered = filtered.filter((expense) => expense.status === statusFilter);
    }

    setFilteredExpenses(filtered);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400 border border-green-500/30">
            Approved
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            Pending
          </span>
        );
    }
  };

  const stats = {
    total: expenses?.length || 0,
    pending: expenses?.filter((e) => e.status === "Pending").length || 0,
    approved: expenses?.filter((e) => e.status === "Approved").length || 0,
    rejected: expenses?.filter((e) => e.status === "Rejected").length || 0,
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
          <span className="gradient-text-primary">Team Expenses</span>
        </h1>
        <p className="text-gray-400">
          View all expenses submitted by your team members
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <p className="text-gray-400 text-sm mb-2">Total Expenses</p>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <p className="text-gray-400 text-sm mb-2">Pending</p>
          <p className="text-3xl font-bold text-yellow-400">{stats.pending}</p>
        </div>
        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <p className="text-gray-400 text-sm mb-2">Approved</p>
          <p className="text-3xl font-bold text-green-400">{stats.approved}</p>
        </div>
        <div className="glass-dark p-6 rounded-xl border border-gray-700">
          <p className="text-gray-400 text-sm mb-2">Rejected</p>
          <p className="text-3xl font-bold text-red-400">{stats.rejected}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-dark p-6 rounded-xl border border-gray-700 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by description, category, or employee..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Expenses Table */}
      {filteredExpenses?.length === 0 ? (
        <div className="glass-dark p-12 rounded-xl border border-gray-700 text-center">
          <Receipt className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">
            No Team Expenses Found
          </h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter !== "All"
              ? "Try adjusting your search or filters"
              : "Your team members haven't submitted any expenses yet."}
          </p>
        </div>
      ) : (
        <div className="glass-dark rounded-xl border border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800/50 border-b border-gray-700">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Employee
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredExpenses.map((expense) => (
                  <tr
                    key={expense.id || expense._id}
                    className="hover:bg-gray-800/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-white">
                      {expense.submittedBy?.firstName}{" "}
                      {expense.submittedBy?.lastName}
                    </td>
                    <td className="px-6 py-4 text-white">
                      {expense.description || expense.title}
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      {expense.category}
                    </td>
                    <td className="px-6 py-4 text-white font-semibold">
                      {expense.currency} {expense.amount}
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      {new Date(expense.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(expense.status)}
                    </td>
                    <td className="px-6 py-4">
                      {expense.receiptUrl && (
                        <a
                          href={expense.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          Receipt
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamExpensesPage;
