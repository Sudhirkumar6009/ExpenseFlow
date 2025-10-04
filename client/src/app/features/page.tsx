export default function FeaturesPage() {
  const features = [
    {
      title: "OCR Receipt Scanning",
      description:
        "Automatically extract expense data from receipts using advanced OCR technology. Simply snap a photo and let our AI do the rest.",
      benefits: [
        "Automatic data extraction",
        "Multi-language support",
        "High accuracy rate",
        "Time-saving automation",
      ],
    },
    {
      title: "Multi-Level Approval Workflows",
      description:
        "Configure complex approval hierarchies with sequential, percentage-based, or hybrid rules tailored to your organization.",
      benefits: [
        "Flexible approval rules",
        "Manager hierarchy support",
        "Conditional approvals",
        "Audit trail tracking",
      ],
    },
    {
      title: "Multi-Currency Support",
      description:
        "Handle expenses in any currency with automatic real-time conversion to your company's base currency.",
      benefits: [
        "150+ currencies supported",
        "Real-time exchange rates",
        "Automatic conversion",
        "Historical rate tracking",
      ],
    },
    {
      title: "Role-Based Access Control",
      description:
        "Secure your data with granular permissions for Admin, Manager, and Employee roles.",
      benefits: [
        "Custom role permissions",
        "Data security",
        "Access control",
        "User management",
      ],
    },
    {
      title: "Real-Time Analytics",
      description:
        "Get instant insights into spending patterns, approval times, and expense categories with powerful dashboards.",
      benefits: [
        "Live dashboards",
        "Custom reports",
        "Spending insights",
        "Export capabilities",
      ],
    },
    {
      title: "Mobile Ready",
      description:
        "Submit and approve expenses on the go with our fully responsive mobile interface.",
      benefits: [
        "Responsive design",
        "Touch-optimized",
        "Offline support",
        "Push notifications",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            <span className="gradient-text-primary">Powerful Features</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Everything you need to streamline your expense management process
          </p>
        </div>

        <div className="space-y-12">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`glass-dark p-8 rounded-2xl border border-gray-700 ${
                index % 2 === 0 ? "md:ml-0 md:mr-12" : "md:ml-12 md:mr-0"
              }`}
            >
              <h2 className="text-3xl font-bold text-white mb-4">
                {feature.title}
              </h2>
              <p className="text-gray-400 text-lg mb-6">
                {feature.description}
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                {feature.benefits.map((benefit, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <span className="text-green-400 text-xl">✓</span>
                    <span className="text-gray-300">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center glass-dark p-12 rounded-2xl border border-gray-700">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to get started?
          </h2>
          <p className="text-gray-400 mb-8">
            Try ExpenseFlow free for 14 days. No credit card required.
          </p>
          <button className="px-8 py-4 gradient-bg-primary text-white font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all">
            Start Free Trial
          </button>
        </div>
      </div>
    </div>
  );
}
