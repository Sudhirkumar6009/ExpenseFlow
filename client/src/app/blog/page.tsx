"use client";

import { motion } from "framer-motion";
import { FiCalendar, FiUser, FiClock, FiArrowRight } from "react-icons/fi";
import FadeInUp from "@/components/animations/FadeInUp";
import Link from "next/link";

export default function BlogPage() {
  const blogPosts = [
    {
      id: 1,
      title: "10 Best Practices for Expense Management",
      excerpt:
        "Learn how to streamline your expense tracking and approval workflows with these proven strategies.",
      author: "Sarah Johnson",
      date: "March 15, 2024",
      readTime: "5 min read",
      category: "Best Practices",
      image:
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80",
    },
    {
      id: 2,
      title: "How AI is Transforming Receipt Scanning",
      excerpt:
        "Discover how artificial intelligence and OCR technology are revolutionizing expense documentation.",
      author: "Michael Chen",
      date: "March 12, 2024",
      readTime: "7 min read",
      category: "Technology",
      image:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80",
    },
    {
      id: 3,
      title: "Multi-Currency Expense Management Guide",
      excerpt:
        "Everything you need to know about handling expenses across different currencies and exchange rates.",
      author: "Emily Rodriguez",
      date: "March 10, 2024",
      readTime: "6 min read",
      category: "Guides",
      image:
        "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=80",
    },
    {
      id: 4,
      title: "The Future of Expense Approval Workflows",
      excerpt:
        "Explore how modern approval systems are reducing processing time and improving compliance.",
      author: "David Park",
      date: "March 8, 2024",
      readTime: "4 min read",
      category: "Trends",
      image:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
    },
    {
      id: 5,
      title: "Mobile Expense Management: Tips & Tricks",
      excerpt: "Maximize productivity with mobile expense tracking on the go.",
      author: "Lisa Anderson",
      date: "March 5, 2024",
      readTime: "5 min read",
      category: "Mobile",
      image:
        "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80",
    },
    {
      id: 6,
      title: "Compliance and Audit Readiness",
      excerpt:
        "Ensure your expense management system meets all regulatory requirements.",
      author: "Robert Taylor",
      date: "March 1, 2024",
      readTime: "8 min read",
      category: "Compliance",
      image:
        "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&q=80",
    },
  ];

  const categories = [
    "All",
    "Best Practices",
    "Technology",
    "Guides",
    "Trends",
    "Mobile",
    "Compliance",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-1/2 -left-1/4 w-1/2 h-full bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <FadeInUp className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text-primary">Our Blog</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto">
              Insights, tips, and best practices for modern expense management
            </p>
          </FadeInUp>
        </div>
      </section>

      {/* Categories Filter */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2 bg-gray-800/50 border border-gray-700 rounded-full text-gray-300 hover:bg-gray-800 hover:border-red-500 transition-all"
              >
                {category}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-dark rounded-2xl overflow-hidden group hover:shadow-2xl transition-all"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-red-500 text-white text-sm font-semibold rounded-full">
                      {post.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-red-500 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-gray-400 mb-4">{post.excerpt}</p>

                  {/* Meta Info */}
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <FiUser size={14} />
                      <span>{post.author}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiCalendar size={14} />
                      <span>{post.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiClock size={14} />
                      <span>{post.readTime}</span>
                    </div>
                  </div>

                  {/* Read More */}
                  <Link
                    href={`/blog/${post.id}`}
                    className="inline-flex items-center gap-2 text-red-500 hover:text-red-400 font-semibold group"
                  >
                    Read More
                    <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <FadeInUp>
            <div className="glass-dark p-12 rounded-2xl text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                <span className="gradient-text-primary">
                  Subscribe to Our Newsletter
                </span>
              </h2>
              <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
                Get the latest insights, tips, and updates delivered directly to
                your inbox
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-6 py-3 bg-gray-800/50 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-white"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 gradient-bg-primary text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  Subscribe
                </motion.button>
              </div>
            </div>
          </FadeInUp>
        </div>
      </section>
    </div>
  );
}
