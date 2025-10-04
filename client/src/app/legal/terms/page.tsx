"use client";

import { motion } from "framer-motion";
import FadeInUp from "@/components/animations/FadeInUp";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <FadeInUp className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text-primary">Terms of Service</span>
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
                1. Acceptance of Terms
              </h2>
              <p className="text-gray-400">
                By accessing and using this expense management platform, you
                accept and agree to be bound by these Terms of Service. If you
                do not agree to these terms, please do not use our services.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                2. Service Description
              </h2>
              <p className="text-gray-400 mb-4">
                We provide a cloud-based expense management platform that allows
                users to:
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2 ml-4">
                <li>Submit and track expense reports</li>
                <li>Upload and scan receipts using OCR technology</li>
                <li>Manage multi-level approval workflows</li>
                <li>Handle multi-currency transactions</li>
                <li>Generate expense reports and analytics</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                3. User Accounts
              </h2>
              <p className="text-gray-400 mb-4">You are responsible for:</p>
              <ul className="list-disc list-inside text-gray-400 space-y-2 ml-4">
                <li>
                  Maintaining the confidentiality of your account credentials
                </li>
                <li>All activities that occur under your account</li>
                <li>Notifying us immediately of any unauthorized access</li>
                <li>Ensuring the accuracy of information you provide</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                4. Acceptable Use
              </h2>
              <p className="text-gray-400 mb-4">You agree not to:</p>
              <ul className="list-disc list-inside text-gray-400 space-y-2 ml-4">
                <li>Use the service for any illegal purposes</li>
                <li>Submit fraudulent expense claims</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>Interfere with or disrupt the service</li>
                <li>Upload malicious code or viruses</li>
                <li>Violate any applicable laws or regulations</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                5. Payment Terms
              </h2>
              <p className="text-gray-400 mb-4">
                Subscription fees are billed in advance on a monthly or annual
                basis. You authorize us to charge your payment method for all
                fees incurred. Refunds are provided according to our refund
                policy.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                6. Intellectual Property
              </h2>
              <p className="text-gray-400 mb-4">
                All content, features, and functionality of the service are
                owned by us and protected by international copyright, trademark,
                and other intellectual property laws. You retain ownership of
                your expense data.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                7. Service Availability
              </h2>
              <p className="text-gray-400 mb-4">
                We strive to maintain 99.9% uptime but cannot guarantee
                uninterrupted service. We reserve the right to modify or
                discontinue the service with reasonable notice.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                8. Limitation of Liability
              </h2>
              <p className="text-gray-400 mb-4">
                To the maximum extent permitted by law, we shall not be liable
                for any indirect, incidental, special, or consequential damages
                arising from your use of the service.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                9. Termination
              </h2>
              <p className="text-gray-400 mb-4">
                We may suspend or terminate your account if you violate these
                terms. You may cancel your subscription at any time through your
                account settings.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                10. Changes to Terms
              </h2>
              <p className="text-gray-400 mb-4">
                We reserve the right to modify these terms at any time. We will
                notify you of significant changes via email or through the
                service.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-4">
                11. Contact Information
              </h2>
              <p className="text-gray-400">
                For questions about these Terms of Service, contact us at
                legal@expenseapp.com
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
