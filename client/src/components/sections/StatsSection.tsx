"use client";

import { motion } from "framer-motion";
import FadeInUp from "../animations/FadeInUp";

const stats = [
  { label: "Active Users", value: "50,000+", icon: "👥" },
  { label: "Expenses Processed", value: "$10M+", icon: "💰" },
  { label: "Time Saved", value: "500K hrs", icon: "⏱️" },
  { label: "Customer Satisfaction", value: "98%", icon: "⭐" },
];

export default function StatsSection() {
  return (
    <section className="py-20 bg-gradient-to-br from-red-500 to-orange-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <FadeInUp key={index} delay={index * 0.1} className="text-center">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="text-5xl mb-4"
              >
                {stat.icon}
              </motion.div>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                {stat.value}
              </div>
              <div className="text-white/80 text-lg">{stat.label}</div>
            </FadeInUp>
          ))}
        </div>
      </div>
    </section>
  );
}
