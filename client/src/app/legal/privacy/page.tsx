"use client";

import { motion } from "framer-motion";
import FadeInUp from "@/components/animations/FadeInUp";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <FadeInUp className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text-primary">Privacy Policy</span>
            </h1>
            <p className="text-xl text-gray-300">
              Last updated: March 15, 2024
            </p>
          </FadeInUp>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-8 rounded-2xl space-y-8"
          >
            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                1. Information We Collect
              </h2>
              <p className="text-gray-400 mb-4">
                We collect information you provide directly to us, including
                when you create an account, submit expenses, or contact our
                support team. This may include:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2 ml-4">
                <li>Name, email address, and contact information</li>
                <li>Company and job title information</li>
                <li>Expense data, receipts, and transaction details</li>
                <li>Payment and billing information</li>
                <li>Usage data and device information</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                2. How We Use Your Information
              </h2>
              <p className="text-gray-400 mb-4">
                We use the information we collect to:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2 ml-4">
                <li>Provide, maintain, and improve our services</li>
                <li>Process your expenses and facilitate approvals</li>
                <li>Send you technical notices and support messages</li>
                <li>Respond to your comments and questions</li>
                <li>Detect, prevent, and address fraud and security issues</li>
                <li>Comply with legal obligations</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                3. Data Security
              </h2>
              <p className="text-gray-400 mb-4">
                We take reasonable measures to protect your information from
                unauthorized access, use, or disclosure. We use
                industry-standard encryption technologies and secure data
                centers to safeguard your data.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                4. Facial Recognition
              </h2>
              <p className="text-gray-400 mb-4">
                Our facial recognition feature is entirely client-side. No
                biometric data is stored on our servers or transmitted over the
                network. All facial recognition processing happens locally on
                your device for authentication purposes only.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                5. Data Retention
              </h2>
              <p className="text-gray-400 mb-4">
                We retain your information for as long as your account is active
                or as needed to provide services. You may request deletion of
                your data at any time by contacting support.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                6. Third-Party Services
              </h2>
              <p className="text-gray-400 mb-4">
                We may share your information with third-party service providers
                who perform services on our behalf, such as payment processing,
                data analysis, and customer support. These providers are bound
                by confidentiality agreements.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                7. Your Rights
              </h2>
              <p className="text-gray-400 mb-4">You have the right to:</p>
              <ul className="list-disc list-inside text-gray-400 space-y-2 ml-4">
                <li>Access your personal information</li>
                <li>Correct inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Object to processing of your data</li>
                <li>Export your data in a portable format</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                8. Contact Us
              </h2>
              <p className="text-gray-400">
                If you have any questions about this Privacy Policy, please
                contact us at privacy@expenseapp.com
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
