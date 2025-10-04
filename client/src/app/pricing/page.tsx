export default function PricingPage() {
  const plans = [
    {
      name: "Starter",
      price: 29,
      description: "Perfect for small teams",
      features: [
        "Up to 10 users",
        "Basic OCR scanning",
        "Standard support",
        "Mobile app access",
        "100 expenses/month",
        "Basic reporting",
      ],
      popular: false,
    },
    {
      name: "Professional",
      price: 79,
      description: "For growing businesses",
      features: [
        "Up to 50 users",
        "Advanced OCR scanning",
        "Priority support",
        "Mobile app access",
        "Unlimited expenses",
        "Advanced analytics",
        "Multi-currency support",
        "Custom workflows",
      ],
      popular: true,
    },
    {
      name: "Enterprise",
      price: 199,
      description: "For large organizations",
      features: [
        "Unlimited users",
        "Advanced OCR scanning",
        "24/7 dedicated support",
        "Mobile app access",
        "Unlimited expenses",
        "Advanced analytics",
        "Multi-currency support",
        "Custom workflows",
        "API access",
        "SSO integration",
        "Custom training",
      ],
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            <span className="gradient-text-primary">
              Simple, Transparent Pricing
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Choose the plan that's right for your business. All plans include a
            14-day free trial.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`glass-dark p-8 rounded-2xl border-2 ${
                plan.popular ? "border-red-500 scale-105" : "border-gray-700"
              } relative`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="px-4 py-1 gradient-bg-primary text-white text-sm font-semibold rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <h3 className="text-2xl font-bold text-white mb-2">
                {plan.name}
              </h3>
              <p className="text-gray-400 mb-6">{plan.description}</p>

              <div className="mb-6">
                <span className="text-5xl font-bold gradient-text-primary">
                  ${plan.price}
                </span>
                <span className="text-gray-400">/month</span>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-green-400 mt-1">✓</span>
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`w-full py-3 font-semibold rounded-lg transition-all ${
                  plan.popular
                    ? "gradient-bg-primary text-white hover:shadow-lg hover:scale-105"
                    : "border border-gray-700 text-white hover:bg-gray-800"
                }`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>

        <div className="text-center glass-dark p-8 rounded-2xl border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-4">
            Need a custom plan?
          </h2>
          <p className="text-gray-400 mb-6">
            Contact us for enterprise solutions tailored to your needs
          </p>
          <button className="px-8 py-3 border border-red-500 text-red-400 font-semibold rounded-lg hover:bg-red-500/10 transition-all">
            Contact Sales
          </button>
        </div>
      </div>
    </div>
  );
}
