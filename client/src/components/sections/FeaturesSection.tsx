"use client";

import { motion } from "framer-motion";
import {
  HiDocumentText,
  HiCurrencyDollar,
  HiUsers,
  HiChartBar,
  HiShieldCheck,
  HiLightningBolt,
} from "react-icons/hi";
import FadeInUp from "../animations/FadeInUp";

const features = [
  {
    icon: HiDocumentText,
    title: "OCR Receipt Scanning",
    description:
      "Automatically extract expense data from receipts using advanced OCR technology. No manual entry required.",
    color: "text-red-400",
  },
  {
    icon: HiUsers,
    title: "Multi-Level Approvals",
    description:
      "Configure complex approval workflows with sequential, percentage-based, or hybrid approval rules.",
    color: "text-orange-400",
  },
  {
    icon: HiCurrencyDollar,
    title: "Currency Conversion",
    description:
      "Support multiple currencies with real-time conversion rates. Perfect for international teams.",
    color: "text-yellow-400",
  },
  {
    icon: HiChartBar,
    title: "Real-Time Analytics",
    description:
      "Get instant insights into spending patterns, approval times, and expense categories.",
    color: "text-green-400",
  },
  {
    icon: HiShieldCheck,
    title: "Role-Based Access",
    description:
      "Secure your expense data with role-based permissions for Admin, Manager, and Employee roles.",
    color: "text-blue-400",
  },
  {
    icon: HiLightningBolt,
    title: "Instant Notifications",
    description:
      "Stay updated with real-time notifications for submissions, approvals, and rejections.",
    color: "text-purple-400",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeInUp className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text-primary">Powerful Features</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Everything you need to manage expenses efficiently and transparently
          </p>
        </FadeInUp>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -10 }}
              className="glass-dark p-8 rounded-2xl border border-gray-700 hover:border-red-500/50 transition-all duration-300 cursor-pointer"
            >
              <div
                className={`w-14 h-14 rounded-lg gradient-bg-primary flex items-center justify-center mb-6`}
              >
                <feature.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
