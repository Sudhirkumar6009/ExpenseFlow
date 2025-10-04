export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            <span className="gradient-text-primary">About ExpenseFlow</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Transforming expense management through innovation and technology
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mb-20">
          <div className="glass-dark p-8 rounded-2xl border border-gray-700">
            <h2 className="text-3xl font-bold text-white mb-4">Our Mission</h2>
            <p className="text-gray-400 leading-relaxed">
              To empower businesses of all sizes with intelligent expense
              management solutions that save time, reduce errors, and provide
              unparalleled visibility into spending patterns. We believe expense
              management should be effortless, not painful.
            </p>
          </div>

          <div className="glass-dark p-8 rounded-2xl border border-gray-700">
            <h2 className="text-3xl font-bold text-white mb-4">Our Vision</h2>
            <p className="text-gray-400 leading-relaxed">
              To become the world's most trusted expense management platform,
              setting new standards for automation, intelligence, and user
              experience. We envision a future where every expense is captured,
              processed, and analyzed without manual intervention.
            </p>
          </div>
        </div>

        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">
            <span className="gradient-text-primary">Our Values</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {[
            {
              title: "Innovation",
              description:
                "Constantly pushing boundaries with cutting-edge technology",
              icon: "💡",
            },
            {
              title: "Transparency",
              description: "Open and honest in everything we do",
              icon: "🔍",
            },
            {
              title: "Excellence",
              description:
                "Committed to delivering the best possible experience",
              icon: "⭐",
            },
            {
              title: "Security",
              description: "Your data security is our top priority",
              icon: "🔒",
            },
            {
              title: "Customer Success",
              description: "Your success is our success",
              icon: "🎯",
            },
            {
              title: "Simplicity",
              description: "Making complex processes simple and intuitive",
              icon: "✨",
            },
          ].map((value, i) => (
            <div
              key={i}
              className="glass-dark p-6 rounded-xl border border-gray-700 text-center hover:scale-105 transition-all"
            >
              <div className="text-5xl mb-4">{value.icon}</div>
              <h3 className="text-xl font-bold text-white mb-2">
                {value.title}
              </h3>
              <p className="text-gray-400">{value.description}</p>
            </div>
          ))}
        </div>

        <div className="glass-dark p-12 rounded-2xl border border-gray-700 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Join Our Journey
          </h2>
          <p className="text-xl text-gray-400 mb-8 max-w-3xl mx-auto">
            We're always looking for talented individuals to join our team and
            help shape the future of expense management.
          </p>
          <button className="px-8 py-4 gradient-bg-primary text-white font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all">
            View Open Positions
          </button>
        </div>
      </div>
    </div>
  );
}
