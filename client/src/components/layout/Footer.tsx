"use client";

import { motion } from "framer-motion";
import {
  FaFacebook,
  FaTwitter,
  FaLinkedin,
  FaGithub,
  FaInstagram,
  FaHeart,
  FaEnvelope,
} from "react-icons/fa";
import { HiArrowUp, HiGlobe } from "react-icons/hi";
import { useScrollToTop } from "@/hooks/useScrollAnimation";
import { useNewsletter } from "@/hooks/useNewsletter";
import Link from "next/link";

const socialLinks = [
  { name: "Facebook", icon: FaFacebook, href: "#", color: "hover:bg-blue-600" },
  { name: "Twitter", icon: FaTwitter, href: "#", color: "hover:bg-sky-500" },
  { name: "LinkedIn", icon: FaLinkedin, href: "#", color: "hover:bg-blue-700" },
  { name: "GitHub", icon: FaGithub, href: "#", color: "hover:bg-gray-600" },
  {
    name: "Instagram",
    icon: FaInstagram,
    href: "#",
    color: "hover:bg-pink-600",
  },
];

const footerColumns = [
  {
    title: "PRODUCT",
    links: [
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "FAQ", href: "/faq" },
      { label: "Roadmap", href: "/roadmap" },
    ],
  },
  {
    title: "COMPANY",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
      { label: "Press Kit", href: "/press" },
    ],
  },
  {
    title: "RESOURCES",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "Help Center", href: "/help" },
      { label: "Community", href: "/community" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "LEGAL",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
      { label: "Guidelines", href: "/guidelines" },
    ],
  },
];

export default function Footer() {
  const { showButton, scrollToTop } = useScrollToTop();
  const { email, setEmail, isLoading, message, isSuccess, subscribe } =
    useNewsletter();
  const currentYear = new Date().getFullYear();

  const brandVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  const columnVariants = (index: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, delay: index * 0.1 },
    },
  });

  const socialVariants = (index: number) => ({
    initial: { opacity: 0, scale: 0 },
    animate: {
      opacity: 1,
      scale: 1,
      transition: { delay: index * 0.1 },
    },
  });

  const newsletterVariants = {
    initial: { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, delay: 0.5 },
    },
  };

  const bottomBarVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: { duration: 0.5, delay: 0.6 },
    },
  };

  const scrollToTopVariants = {
    initial: { opacity: 0, scale: 0 },
    animate: {
      opacity: 1,
      scale: 1,
      transition: { delay: 0.8 },
    },
  };

  return (
    <footer className="gradient-bg-dark border-t border-gray-700 relative overflow-hidden">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand Section - Spans 2 Columns */}
          <motion.div
            className="lg:col-span-2"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={brandVariants}
          >
            {/* Logo */}
            <Link
              href="/"
              className="inline-flex items-center space-x-2 mb-4 group"
            >
              <div className="w-10 h-10 rounded-lg gradient-bg-primary flex items-center justify-center transform group-hover:scale-110 transition-all duration-300 group-hover:shadow-xl">
                <span className="text-white font-bold text-xl">E</span>
              </div>
              <span className="text-2xl font-bold gradient-text">
                ExpenseFlow
              </span>
            </Link>

            {/* Company Description */}
            <p className="text-gray-400 leading-relaxed mb-6">
              Streamline your expense management with intelligent automation,
              powerful analytics, and seamless approval workflows.
            </p>

            {/* Social Media Icons */}
            <div className="flex space-x-3">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  custom={index}
                  initial="initial"
                  whileInView="animate"
                  viewport={{ once: true }}
                  variants={socialVariants(index)}
                  whileHover={{ scale: 1.1 }}
                  className={`w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 transition-all duration-300 ${social.color}`}
                  aria-label={social.name}
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Navigation Columns */}
          {footerColumns.map((column, index) => (
            <motion.div
              key={column.title}
              custom={index}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={columnVariants(index)}
            >
              <h3 className="text-white font-semibold mb-4 tracking-wider text-sm">
                {column.title}
              </h3>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-gray-400 hover:text-red-400 transition-colors duration-300 text-sm relative inline-block group"
                    >
                      <span>{link.label}</span>
                      <span className="absolute bottom-0 left-0 w-0 h-0.5 gradient-bg-primary group-hover:w-full transition-all duration-300"></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Newsletter Section */}
      <motion.div
        className="border-t border-gray-700"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        variants={newsletterVariants}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Stay Updated
              </h3>
              <p className="text-gray-400">
                Subscribe to our newsletter for the latest updates and insights.
              </p>
            </div>
            <div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                  disabled={isLoading}
                />
                <button
                  onClick={subscribe}
                  disabled={isLoading}
                  className="px-6 py-3 gradient-bg-primary text-white font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Subscribing..." : "Subscribe"}
                </button>
              </div>
              {message && (
                <p
                  className={`mt-2 text-sm ${
                    isSuccess ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {message}
                </p>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Bottom Bar */}
      <motion.div
        className="border-t border-gray-700"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        variants={bottomBarVariants}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2 text-gray-400 text-sm">
              <span>© {currentYear} ExpenseFlow</span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <span>Made with</span>
                <motion.span
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <FaHeart className="text-red-500" />
                </motion.span>
                <span>by Developers</span>
              </span>
            </div>
            <div className="flex items-center space-x-6 text-gray-400 text-sm">
              <button className="flex items-center space-x-1 hover:text-red-400 transition-colors">
                <HiGlobe className="w-5 h-5" />
                <span>English</span>
              </button>
              <a
                href="mailto:contact@expenseflow.com"
                className="flex items-center space-x-1 hover:text-red-400 transition-colors"
              >
                <FaEnvelope className="w-4 h-4" />
                <span>contact@expenseflow.com</span>
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Scroll to Top Button */}
      {showButton && (
        <motion.button
          initial="initial"
          animate="animate"
          variants={scrollToTopVariants}
          whileHover={{ scale: 1.1 }}
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-12 h-12 gradient-bg-primary rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all duration-300 z-50 group"
          aria-label="Scroll to top"
        >
          <HiArrowUp className="w-6 h-6 group-hover:-translate-y-1 transition-transform" />
        </motion.button>
      )}
    </footer>
  );
}
