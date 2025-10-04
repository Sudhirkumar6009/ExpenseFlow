"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronDown } from "react-icons/fi";
import FadeInUp from "@/components/animations/FadeInUp";

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      category: "Getting Started",
      questions: [
        {
          question: "How do I get started with the expense management system?",
          answer:
            "Simply sign up for an account, verify your email, and you can start submitting expenses right away. Our onboarding wizard will guide you through setting up your profile, adding your company details, and configuring approval workflows.",
        },
        {
          question: "What file formats are supported for receipt uploads?",
          answer:
            "We support all major image formats (JPG, PNG, HEIC) and PDF documents. Our OCR technology automatically extracts expense details from receipts regardless of format.",
        },
        {
          question: "Can I use the system on mobile devices?",
          answer:
            "Yes! Our platform is fully responsive and works seamlessly on smartphones and tablets. We also offer dedicated iOS and Android apps for on-the-go expense management.",
        },
      ],
    },
    {
      category: "Features",
      questions: [
        {
          question: "How does the OCR receipt scanning work?",
          answer:
            "Our advanced OCR technology uses AI to automatically extract merchant name, date, amount, and other details from your receipts. Simply take a photo or upload a receipt, and the system will populate expense fields automatically.",
        },
        {
          question: "What currencies are supported?",
          answer:
            "We support 150+ currencies with real-time exchange rates. The system automatically converts expenses to your company's base currency for reporting and analytics.",
        },
        {
          question: "Can I customize approval workflows?",
          answer:
            "Absolutely! You can create multi-level approval workflows with custom rules based on amount, category, department, or any other criteria. Set up different workflows for different expense types.",
        },
      ],
    },
    {
      category: "Billing & Pricing",
      questions: [
        {
          question: "What payment methods do you accept?",
          answer:
            "We accept all major credit cards (Visa, Mastercard, Amex), PayPal, and bank transfers for enterprise plans. All payments are processed securely through industry-leading payment gateways.",
        },
        {
          question: "Can I change my plan later?",
          answer:
            "Yes, you can upgrade or downgrade your plan at any time. When upgrading, you'll be charged the prorated difference. When downgrading, the credit will be applied to your next billing cycle.",
        },
        {
          question: "Is there a free trial available?",
          answer:
            "Yes! We offer a 14-day free trial with full access to all features. No credit card required. After the trial, you can choose the plan that best fits your needs.",
        },
      ],
    },
    {
      category: "Security & Privacy",
      questions: [
        {
          question: "How is my data protected?",
          answer:
            "We use bank-level 256-bit SSL encryption for all data transmission and storage. All data is stored in SOC 2 compliant data centers with multiple redundancy layers and daily backups.",
        },
        {
          question: "Who can access my expense data?",
          answer:
            "Only authorized users within your organization can access expense data based on their role and permissions. We never share your data with third parties without explicit consent.",
        },
        {
          question: "Is facial recognition data stored?",
          answer:
            "No. Our facial recognition feature uses local device processing only for authentication. No biometric data is stored on our servers. Authentication is purely client-side for enhanced privacy.",
        },
      ],
    },
    {
      category: "Support",
      questions: [
        {
          question: "What support options are available?",
          answer:
            "We offer 24/7 email support for all plans, live chat for Professional and Enterprise plans, and dedicated account managers for Enterprise customers. Our help center contains detailed documentation and video tutorials.",
        },
        {
          question: "How quickly will I get a response?",
          answer:
            "Email support typically responds within 24 hours. Live chat support has an average response time of under 5 minutes during business hours. Enterprise customers get priority support with guaranteed 1-hour response times.",
        },
        {
          question: "Do you offer training and onboarding?",
          answer:
            "Yes! We provide comprehensive onboarding sessions for all new customers. Enterprise plans include personalized training sessions, custom integration support, and ongoing consultation.",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-1/2 -right-1/4 w-1/2 h-full bg-gradient-to-bl from-orange-500/10 to-red-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          <FadeInUp className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text-primary">
                Frequently Asked Questions
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300">
              Find answers to common questions about our expense management
              platform
            </p>
          </FadeInUp>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {faqs.map((category, categoryIndex) => (
            <div key={categoryIndex} className="mb-12">
              <h2 className="text-2xl font-bold text-white mb-6">
                {category.category}
              </h2>
              <div className="space-y-4">
                {category.questions.map((faq, questionIndex) => {
                  const globalIndex = categoryIndex * 10 + questionIndex;
                  const isOpen = openIndex === globalIndex;

                  return (
                    <motion.div
                      key={globalIndex}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: questionIndex * 0.1 }}
                      className="glass-dark rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setOpenIndex(isOpen ? null : globalIndex)
                        }
                        className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-800/30 transition-colors"
                      >
                        <span className="text-lg font-semibold text-white pr-8">
                          {faq.question}
                        </span>
                        <motion.div
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                          className="flex-shrink-0"
                        >
                          <FiChevronDown className="text-red-500 text-2xl" />
                        </motion.div>
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="px-6 pb-6 text-gray-400 leading-relaxed">
                              {faq.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <FadeInUp>
            <div className="glass-dark p-12 rounded-2xl text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                <span className="gradient-text-primary">
                  Still Have Questions?
                </span>
              </h2>
              <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
                Our support team is here to help you 24/7
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.a
                  href="/contact"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 gradient-bg-primary text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  Contact Support
                </motion.a>
                <motion.a
                  href="/docs"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 bg-gray-800 border border-gray-700 text-white rounded-lg font-semibold hover:bg-gray-700 transition-all"
                >
                  View Documentation
                </motion.a>
              </div>
            </div>
          </FadeInUp>
        </div>
      </section>
    </div>
  );
}
