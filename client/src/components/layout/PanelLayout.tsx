'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Users,
  GitBranch,
  Building2,
  Receipt,
  LayoutDashboard,
  Menu,
  X,
  LogOut,
  Settings,
  ChevronDown,
  FileText,
  CheckCircle,
  Clock,
  UserPlus,
} from 'lucide-react';
import api from '@/lib/api';

interface PanelLayoutProps {
  children: React.ReactNode;
  role: 'Admin' | 'CFO' | 'Manager' | 'Employee';
}

interface UserInfo {
  _id?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: string;
  company?: {
    _id: string;
    name: string;
    defaultCurrency: string;
  };
}

const PanelLayout: React.FC<PanelLayoutProps> = ({ children, role }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Check if user is authenticated
        const token = localStorage.getItem('authToken');
        if (!token) {
          console.log('PanelLayout - No auth token found, redirecting to login');
          router.push('/auth/login');
          return;
        }

        const userData = await api.getCurrentUser();
        console.log('PanelLayout - Fetched user data:', userData);
        console.log('PanelLayout - User role:', userData.role);
        console.log('PanelLayout - Expected role:', role);
        
        // Check if user has the correct role for this panel
        if (userData.role !== role) {
          console.log('PanelLayout - Role mismatch, redirecting...');
          // Redirect to correct panel based on user's actual role
          const redirectPath = userData.role === 'Admin' ? '/admin' : 
                              userData.role === 'CFO' ? '/cfo' :
                              userData.role === 'Manager' ? '/manager' : '/employee';
          console.log('PanelLayout - Redirecting to:', redirectPath);
          router.push(redirectPath);
          return;
        }
        
        console.log('PanelLayout - Role matches, setting user info');
        setUserInfo(userData as any);
        setLoading(false);
      } catch (error: any) {
        console.error('PanelLayout - Error fetching user:', error);
        setError(error?.response?.data?.message || 'Failed to load user data');
        
        // If unauthorized (401), redirect to login
        if (error?.response?.status === 401) {
          localStorage.removeItem('authToken');
          router.push('/auth/login');
        } else {
          setLoading(false);
        }
      }
    };

    fetchUserInfo();
  }, [router, role]);

  // Define navigation items based on role
  const getNavigation = () => {
    switch (role) {
      case 'Admin':
        return [
          { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
          { name: 'User Management', href: '/admin/users', icon: Users },
          { name: 'Approval Flows', href: '/admin/approval-flows', icon: GitBranch },
          { name: 'All Expenses', href: '/admin/expenses', icon: Receipt },
        ];
      case 'CFO':
        return [
          { name: 'Dashboard', href: '/cfo', icon: LayoutDashboard },
          { name: 'All Expenses', href: '/cfo/expenses', icon: Receipt },
          { name: 'Pending Approvals', href: '/cfo/approvals', icon: Clock },
          { name: 'Reports', href: '/cfo/reports', icon: FileText },
        ];
      case 'Manager':
        return [
          { name: 'Dashboard', href: '/manager', icon: LayoutDashboard },
          { name: 'Pending Approvals', href: '/manager/approvals', icon: Clock },
          { name: 'Team Expenses', href: '/manager/team-expenses', icon: Receipt },
          { name: 'My Expenses', href: '/manager/my-expenses', icon: FileText },
        ];
      case 'Employee':
        return [
          { name: 'Dashboard', href: '/employee', icon: LayoutDashboard },
          { name: 'Submit Expense', href: '/employee/submit', icon: UserPlus },
          { name: 'My Expenses', href: '/employee/expenses', icon: Receipt },
          { name: 'Expense History', href: '/employee/history', icon: FileText },
        ];
      default:
        return [];
    }
  };

  const navigation = getNavigation();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/auth/login');
  };

  const getUserInitials = () => {
    if (userInfo?.firstName) {
      return userInfo.firstName[0].toUpperCase();
    }
    if (userInfo?.email) {
      return userInfo.email[0].toUpperCase();
    }
    return 'U';
  };

  const getUserDisplayName = () => {
    if (userInfo?.firstName && userInfo?.lastName) {
      return `${userInfo.firstName} ${userInfo.lastName}`;
    }
    if (userInfo?.firstName) {
      return userInfo.firstName;
    }
    if (userInfo?.email) {
      return userInfo.email;
    }
    return 'User';
  };

  const getRoleBadgeColor = () => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'Manager':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Employee':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  // Show error state if authentication failed
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <p className="text-gray-300">{error}</p>
          <button
            onClick={() => router.push('/auth/login')}
            className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // Don't render panel if user info is not loaded
  if (!userInfo) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-gray-900/95 backdrop-blur-xl border-r border-gray-800 transition-all duration-300 z-40 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo & Toggle */}
          <div className="flex items-center justify-between p-4 border-b border-gray-800">
            {sidebarOpen && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">E</span>
                </div>
                <span className="text-white font-bold text-lg">ExpenseFlow</span>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Role Badge */}
          {sidebarOpen && (
            <div className="px-4 py-3 border-b border-gray-800">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getRoleBadgeColor()}`}>
                {role} Panel
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white border border-blue-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && <span className="font-medium">{item.name}</span>}
                </Link>
              );
            })}
          </nav>

          {/* User Menu */}
          <div className="border-t border-gray-800 p-3">
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors text-left"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm font-medium">{getUserInitials()}</span>
                </div>
                {sidebarOpen && (
                  <>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {getUserDisplayName()}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{userInfo?.email}</p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </>
                )}
              </button>

              {/* User Dropdown */}
              {userMenuOpen && sidebarOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-gray-800 rounded-lg border border-gray-700 shadow-xl">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-2 px-4 py-2.5 text-red-400 hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div
        className={`transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-20'
        }`}
      >
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-gray-900/80 backdrop-blur-xl border-b border-gray-800">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  {role} Dashboard
                </h1>
                {userInfo?.company && (
                  <p className="text-sm text-gray-400 mt-0.5">
                    {userInfo.company.name} • {userInfo.company.defaultCurrency}
                  </p>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default PanelLayout;
