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
} from 'lucide-react';
import api from '@/lib/api';

interface AdminLayoutProps {
  children: React.ReactNode;
}

interface UserInfo {
  firstName?: string;
  lastName?: string;
  email: string;
  role: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Fetch current user info
    const fetchUserInfo = async () => {
      try {
  const userData: any = await api.getCurrentUser();

  // Normalize response shape: api.getCurrentUser() may return { success, data: user }
  const user: any = (userData && (userData.data || userData.user)) ? (userData.data || userData.user) : userData;

        // Check if user is admin (case-insensitive)
        const role = (user && user.role) ? String(user.role) : undefined;
        if (!role || role.toLowerCase() !== 'admin') {
          router.push('/dashboard');
          return;
        }

        setUserInfo(user);
      } catch (error) {
        console.error('Error fetching user:', error);
        router.push('/auth/login');
      }
    };

    fetchUserInfo();
  }, [router]);

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'User Management', href: '/admin/users', icon: Users },
    { name: 'Approval Flows', href: '/admin/approval-flows', icon: GitBranch },
    { name: 'Company Settings', href: '/admin/company', icon: Building2 },
    { name: 'All Expenses', href: '/admin/expenses', icon: Receipt },
  ];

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
    return 'A';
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
    return 'Admin';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 glass-dark border-r border-gray-700/50 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-700/50">
            <Link href="/admin" className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text-primary">Admin Panel</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white border border-blue-500/30 shadow-lg shadow-blue-500/20'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Menu */}
          <div className="border-t border-gray-700/50 p-4">
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center justify-between w-full px-4 py-3 rounded-lg hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <span className="text-white font-semibold">{getUserInitials()}</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">{getUserDisplayName()}</p>
                    <p className="text-xs text-gray-400">{userInfo?.role || 'Administrator'}</p>
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-2 glass-dark rounded-lg border border-gray-700/50 overflow-hidden">
                  <Link
                    href="/admin/settings"
                    className="flex items-center space-x-3 px-4 py-3 hover:bg-white/5 transition-colors"
                  >
                    <Settings className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-300">Settings</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 px-4 py-3 hover:bg-white/5 transition-colors w-full text-left"
                  >
                    <LogOut className="h-5 w-5 text-red-400" />
                    <span className="text-sm text-red-400">Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`lg:pl-64 min-h-screen transition-all duration-300`}>
        {/* Top Header */}
        <header className="glass-dark border-b border-gray-700/50 sticky top-0 z-40 backdrop-blur-xl">
          <div className="flex items-center justify-between h-16 px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            <div className="flex items-center space-x-4 ml-auto">
              <div className="hidden md:block">
                <p className="text-sm text-gray-400">
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">{children}</main>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;
