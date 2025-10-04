"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiMenu, HiX, HiSearch, HiMoon, HiSun, HiUser } from "react-icons/hi";
import Link from "next/link";
import { useScrollDirection } from "@/hooks/useScrollAnimation";

const mainNavigation = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "About", href: "/about" },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const scrollDirection = useScrollDirection();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <>
      <motion.header
        initial={{ y: 0 }}
        animate={{
          y: scrollDirection === "down" && isScrolled ? -100 : 0,
        }}
        transition={{ duration: 0.3 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "glass-dark shadow-lg" : "bg-transparent"
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center space-x-3 group relative z-10"
            >
              <div className="relative">
                <div className="absolute inset-0 gradient-bg-primary rounded-xl blur opacity-50 group-hover:opacity-75 transition-opacity duration-300"></div>
                <div className="relative w-12 h-12 rounded-xl gradient-bg-primary flex items-center justify-center transform group-hover:scale-110 transition-all duration-300 shadow-lg">
                  <span className="text-white font-bold text-2xl">E</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl md:text-3xl font-bold gradient-text tracking-tight">
                  ExpenseFlow
                </span>
                <span className="text-xs text-gray-400 font-medium tracking-wider">
                  Expense Management
                </span>
              </div>
            </Link>

            {/* Right Section - Navigation + Actions */}
            <div className="flex items-center space-x-2 lg:space-x-6">
              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center space-x-2">
                {mainNavigation.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="px-5 py-2.5 text-gray-300 hover:text-white rounded-xl hover:bg-gradient-to-r hover:from-gray-800/50 hover:to-gray-700/50 transition-all duration-300 text-sm font-semibold relative group"
                  >
                    <span className="relative z-10">{item.label}</span>
                    <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-red-600/0 to-orange-600/0 group-hover:from-red-600/10 group-hover:to-orange-600/10 transition-all duration-300"></span>
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 gradient-bg-primary group-hover:w-3/4 transition-all duration-300 rounded-full"></span>
                  </Link>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3">
                {/* User Profile/Login */}
                <Link
                  href="/auth/login"
                  className="hidden md:flex items-center space-x-2 px-4 py-2.5 text-gray-300 hover:text-white rounded-xl border border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/30 transition-all duration-300 group"
                  aria-label="User profile"
                >
                  <HiUser className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-sm font-semibold hidden xl:block">
                    Login
                  </span>
                </Link>

                {/* Dashboard Button - Desktop */}
                <Link
                  href="/dashboard"
                  className="hidden md:flex items-center space-x-2 px-6 py-2.5 gradient-bg-primary text-white font-bold rounded-xl hover:shadow-xl hover:shadow-red-500/20 hover:scale-105 transition-all duration-300 relative overflow-hidden group"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                  <span className="relative z-10 text-sm">Dashboard</span>
                </Link>

                {/* Theme Toggle */}
                <button
                  onClick={toggleTheme}
                  className="p-2 text-gray-300 hover:text-white rounded-lg hover:bg-gray-800/50 transition-all duration-300"
                  aria-label="Toggle theme"
                >
                  {isDarkMode ? (
                    <HiSun className="w-5 h-5" />
                  ) : (
                    <HiMoon className="w-5 h-5" />
                  )}
                </button>

                {/* User Profile/Login */}
                <Link
                  href="/auth/login"
                  className="hidden md:flex items-center px-4 py-2 text-gray-300 hover:text-white rounded-lg hover:bg-gray-800/50 transition-all duration-300"
                >
                  Login
                </Link>

                {/* Get Started / Sign Up Button - Desktop */}
                <Link
                  href="/auth/signup"
                  className="hidden md:block px-6 py-2 gradient-bg-primary text-white font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
                >
                  Get Started
                </Link>

                {/* Mobile Menu Button */}
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="lg:hidden p-2 text-gray-300 hover:text-white rounded-lg hover:bg-gray-800/50 transition-all duration-300"
                  aria-label="Toggle menu"
                >
                  {isMobileMenuOpen ? (
                    <HiX className="w-6 h-6" />
                  ) : (
                    <HiMenu className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Search Bar */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-gray-700"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                  autoFocus
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/80 z-40 lg:hidden"
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed top-0 right-0 bottom-0 w-full sm:w-80 glass-dark border-l border-gray-700/50 z-50 lg:hidden overflow-y-auto"
            >
              <div className="p-6">
                {/* Close Button */}
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg gradient-bg-primary flex items-center justify-center">
                      <span className="text-white font-bold text-lg">E</span>
                    </div>
                    <span className="text-lg font-bold gradient-text">
                      Menu
                    </span>
                  </div>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 text-gray-300 hover:text-white rounded-lg hover:bg-gray-800/50 transition-all duration-300"
                  >
                    <HiX className="w-6 h-6" />
                  </button>
                </div>

                {/* Navigation Links */}
                <nav className="space-y-2">
                  {mainNavigation.map((item, index) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-3.5 text-gray-300 hover:text-white rounded-xl hover:bg-gradient-to-r hover:from-gray-800/50 hover:to-gray-700/50 transition-all duration-300 font-semibold group"
                      >
                        <span>{item.label}</span>
                        <span className="text-gray-500 group-hover:text-red-500 group-hover:translate-x-1 transition-all duration-300">
                          →
                        </span>
                      </Link>
                    </motion.div>
                  ))}

                  {/* Get Started Link - Mobile */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="pt-4"
                  >
                    <Link
                      href="/auth/signup"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center space-x-2 px-4 py-3.5 gradient-bg-primary text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:shadow-red-500/20 hover:scale-105 transition-all duration-300 relative overflow-hidden group"
                    >
                      Get Started
                    </Link>
                  </motion.div>

                  {/* Login Link - Mobile */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Link
                      href="/auth/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center space-x-2 px-4 py-3.5 text-gray-300 hover:text-white border border-gray-700/50 hover:border-gray-600 rounded-xl hover:bg-gray-800/30 transition-all duration-300 font-semibold"
                    >
                      <HiUser className="w-5 h-5" />
                      <span>Login</span>
                    </Link>
                  </motion.div>
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
