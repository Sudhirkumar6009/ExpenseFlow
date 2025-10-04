'use client';

import React, { useState, useEffect } from 'react';
import PanelLayout from '@/components/layout/PanelLayout';
import {
  GitBranch,
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  Save,
  ArrowRight,
  Users,
  DollarSign,
  FileText,
  AlertCircle,
} from 'lucide-react';
import api from '@/lib/api';

interface User {
  _id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: string;
}

interface Approver {
  user: string;
  step: number;
}

interface ApprovalFlow {
  _id: string;
  name: string;
  description?: string;
  company: string;
  approvers: Approver[];
  isDefault: boolean;
  isActive: boolean;
  applicableCategories: string[];
  minAmount?: number;
  maxAmount?: number;
  rules: {
    percentageRequired?: number;
    requireSequential?: boolean;
  };
  createdAt: string;
}

const categories = [
  'All',
  'Travel',
  'Food',
  'Office Supplies',
  'Equipment',
  'Software',
  'Marketing',
  'Utilities',
  'Other',
];

const ApprovalFlowManagementPage = () => {
  const [flows, setFlows] = useState<ApprovalFlow[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingFlow, setEditingFlow] = useState<ApprovalFlow | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isDefault: false,
    isActive: true,
    applicableCategories: ['All'] as string[],
    minAmount: '',
    maxAmount: '',
    requireSequential: true,
    percentageRequired: 100,
  });
  const [approvers, setApprovers] = useState<{ user: string; step: number }[]>([
    { user: '', step: 1 },
  ]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [flowsResponse, usersResponse] = await Promise.all([
        api.getApprovalFlows(''),
        api.getUsers(''),
      ]);
      setFlows(Array.isArray(flowsResponse) ? flowsResponse : (flowsResponse as any)?.data || []);
      setUsers(Array.isArray(usersResponse) ? usersResponse : (usersResponse as any)?.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFlow = () => {
    setEditingFlow(null);
    setFormData({
      name: '',
      description: '',
      isDefault: false,
      isActive: true,
      applicableCategories: ['All'],
      minAmount: '',
      maxAmount: '',
      requireSequential: true,
      percentageRequired: 100,
    });
    setApprovers([{ user: '', step: 1 }]);
    setShowModal(true);
  };

  const handleEditFlow = (flow: ApprovalFlow) => {
    setEditingFlow(flow);
    setFormData({
      name: flow.name,
      description: flow.description || '',
      isDefault: flow.isDefault,
      isActive: flow.isActive,
      applicableCategories: flow.applicableCategories || ['All'],
      minAmount: flow.minAmount?.toString() || '',
      maxAmount: flow.maxAmount?.toString() || '',
      requireSequential: flow.rules?.requireSequential ?? true,
      percentageRequired: flow.rules?.percentageRequired ?? 100,
    });
    setApprovers(
      flow.approvers.length > 0
        ? flow.approvers
        : [{ user: '', step: 1 }]
    );
    setShowModal(true);
  };

  const handleAddApprover = () => {
    const nextStep = approvers.length + 1;
    setApprovers([...approvers, { user: '', step: nextStep }]);
  };

  const handleRemoveApprover = (index: number) => {
    if (approvers.length > 1) {
      const newApprovers = approvers.filter((_, i) => i !== index);
      // Re-sequence steps
      newApprovers.forEach((approver, i) => {
        approver.step = i + 1;
      });
      setApprovers(newApprovers);
    }
  };

  const handleApproverChange = (index: number, userId: string) => {
    const newApprovers = [...approvers];
    newApprovers[index].user = userId;
    setApprovers(newApprovers);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate approvers
    const validApprovers = approvers.filter((a) => a.user);
    if (validApprovers.length === 0) {
      alert('Please add at least one approver');
      return;
    }

    const flowData = {
      name: formData.name,
      description: formData.description,
      isDefault: formData.isDefault,
      isActive: formData.isActive,
      applicableCategories: formData.applicableCategories,
      minAmount: formData.minAmount ? parseFloat(formData.minAmount) : undefined,
      maxAmount: formData.maxAmount ? parseFloat(formData.maxAmount) : undefined,
      approvers: validApprovers.map(approver => {
        const user = users.find(u => u._id === approver.user);
        return {
          order: approver.step,
          approverId: approver.user,
          approverName: user ? `${user.firstName} ${user.lastName}` : 'Unknown',
          approverRole: user?.role || 'Unknown',
          status: 'Pending' as const
        };
      }),
      rules: {
        requireSequential: formData.requireSequential,
        percentageRequired: formData.percentageRequired,
      },
    };

    try {
      if (editingFlow) {
        await api.updateApprovalFlow(editingFlow._id, flowData);
        alert('Approval flow updated successfully');
      } else {
        await api.createApprovalFlow(flowData);
        alert('Approval flow created successfully');
      }
      setShowModal(false);
      fetchData();
    } catch (error: any) {
      console.error('Error saving approval flow:', error);
      alert(error.response?.data?.message || 'Failed to save approval flow');
    }
  };

  const handleDeleteFlow = async (flowId: string) => {
    if (!confirm('Are you sure you want to delete this approval flow?')) return;

    try {
      await api.deleteApprovalFlow(flowId);
      alert('Approval flow deleted successfully');
      fetchData();
    } catch (error: any) {
      console.error('Error deleting flow:', error);
      alert(error.response?.data?.message || 'Failed to delete approval flow');
    }
  };

  const getUserName = (userId: string) => {
    const user = users.find((u) => u._id === userId);
    return user ? `${user.firstName} ${user.lastName} (${user.role})` : 'Unknown';
  };

  const filteredFlows = flows.filter((flow) =>
    flow.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PanelLayout role="Admin">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            <span className="gradient-text-primary">Approval Management Flows</span>
          </h1>
          <p className="text-gray-400">
            Configure sequential approval workflows for expense processing
          </p>
        </div>

        {/* Actions Bar */}
        <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search approval flows..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={handleCreateFlow}
              className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>Create Approval Flow</span>
            </button>
          </div>
        </div>

        {/* Approval Flows List */}
        <div className="space-y-4">
          {loading ? (
            <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-400">Loading approval flows...</p>
            </div>
          ) : filteredFlows.length === 0 ? (
            <div className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-12 text-center">
              <GitBranch className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400">No approval flows found</p>
              <button
                onClick={handleCreateFlow}
                className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
              >
                Create your first approval flow
              </button>
            </div>
          ) : (
            filteredFlows.map((flow) => (
              <div
                key={flow._id}
                className="bg-gray-800/50 rounded-lg shadow-sm border border-gray-700 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-semibold text-white">
                        {flow.name}
                      </h3>
                      {flow.isDefault && (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          Default
                        </span>
                      )}
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          flow.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {flow.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {flow.description && (
                      <p className="text-gray-400 mb-3">{flow.description}</p>
                    )}

                    {/* Flow Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-400">
                          Categories:{' '}
                          <span className="font-medium text-white">
                            {flow.applicableCategories?.join(', ') || 'All'}
                          </span>
                        </span>
                      </div>
                      {(flow.minAmount || flow.maxAmount) && (
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-400">
                            Amount:{' '}
                            <span className="font-medium text-white">
                              {flow.minAmount && `$${flow.minAmount}`}
                              {flow.minAmount && flow.maxAmount && ' - '}
                              {flow.maxAmount && `$${flow.maxAmount}`}
                            </span>
                          </span>
                        </div>
                      )}
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-400">
                          Approvers:{' '}
                          <span className="font-medium text-white">
                            {flow.approvers.length}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleEditFlow(flow)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteFlow(flow._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Approval Steps */}
                {flow.approvers.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <p className="text-sm font-medium text-gray-300 mb-3">
                      Approval Steps:
                    </p>
                    <div className="flex items-center space-x-2 overflow-x-auto pb-2">
                      {flow.approvers
                        .sort((a, b) => a.step - b.step)
                        .map((approver, index) => (
                          <React.Fragment key={index}>
                            <div className="flex-shrink-0 bg-blue-50 border border-blue-200 rounded-lg px-4 py-2">
                              <p className="text-xs text-blue-600 font-semibold mb-1">
                                Step {approver.step}
                              </p>
                              <p className="text-sm text-white">
                                {getUserName(approver.user)}
                              </p>
                            </div>
                            {index < flow.approvers.length - 1 && (
                              <ArrowRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                            )}
                          </React.Fragment>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full my-8">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white">
                {editingFlow ? 'Edit Approval Flow' : 'Create Approval Flow'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-400"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Flow Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Standard Approval Flow"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Describe when this approval flow should be used"
                    />
                  </div>

                  <div className="flex items-center space-x-6">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.isDefault}
                        onChange={(e) =>
                          setFormData({ ...formData, isDefault: e.target.checked })
                        }
                        className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-300">Set as Default</span>
                    </label>

                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) =>
                          setFormData({ ...formData, isActive: e.target.checked })
                        }
                        className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-300">Active</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Applicable Conditions */}
              <div className="space-y-4 pt-6 border-t border-gray-700">
                <h3 className="text-lg font-semibold text-white">
                  Applicable Conditions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Categories
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {categories.map((category) => (
                        <label key={category} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={formData.applicableCategories.includes(category)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  applicableCategories: [
                                    ...formData.applicableCategories,
                                    category,
                                  ],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  applicableCategories:
                                    formData.applicableCategories.filter(
                                      (c) => c !== category
                                    ),
                                });
                              }
                            }}
                            className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-300">{category}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Minimum Amount ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.minAmount}
                      onChange={(e) =>
                        setFormData({ ...formData, minAmount: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Maximum Amount ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.maxAmount}
                      onChange={(e) =>
                        setFormData({ ...formData, maxAmount: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="No limit"
                    />
                  </div>
                </div>
              </div>

              {/* Approval Steps */}
              <div className="space-y-4 pt-6 border-t border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Approval Steps (Sequential)
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddApprover}
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Plus className="h-5 w-5" />
                    <span>Add Step</span>
                  </button>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-2">
                  <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-800">
                    Define the sequence of approvers. Each step must be approved before
                    moving to the next step. Example: Step 1 → Manager, Step 2 →
                    Finance, Step 3 → Director
                  </p>
                </div>

                <div className="space-y-3">
                  {approvers.map((approver, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-3 bg-gray-900/50 p-4 rounded-lg"
                    >
                      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-semibold flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <select
                          required
                          value={approver.user}
                          onChange={(e) => handleApproverChange(index, e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select Approver</option>
                          {users
                            .filter(
                              (u) => u.role === 'Manager' || u.role === 'Admin'
                            )
                            .map((user) => (
                              <option key={user._id} value={user._id}>
                                {user.firstName} {user.lastName} ({user.role})
                              </option>
                            ))}
                        </select>
                      </div>
                      {approvers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveApprover(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Approval Rules */}
              <div className="space-y-4 pt-6 border-t border-gray-700">
                <h3 className="text-lg font-semibold text-white">Approval Rules</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Percentage Required (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.percentageRequired}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          percentageRequired: parseInt(e.target.value) || 100,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.requireSequential}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            requireSequential: e.target.checked,
                          })
                        }
                        className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-300">
                        Require Sequential Approval
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-700">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-300 hover:bg-gray-900/50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save className="h-5 w-5" />
                  <span>{editingFlow ? 'Update Flow' : 'Create Flow'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PanelLayout>
  );
};

export default ApprovalFlowManagementPage;
