import HeroSection from "@/components/sections/HeroSection";
import FeaturesSection from "@/components/sections/FeaturesSection";
import StatsSection from "@/components/sections/StatsSection";

export default function HomePage() {
  return (
    <>
      {/* Phase 1: Hero Section */}
      <HeroSection />

      {/* Phase 2: Features Overview */}
      <FeaturesSection />

      {/* Phase 3: Statistics & Achievements */}
      <StatsSection />

      {/* Phase 4: Interactive Demo - Placeholder */}
      <section id="demo" className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-8">
            <span className="gradient-text-primary">See It In Action</span>
          </h2>
          <p className="text-xl text-gray-400 mb-12 max-w-3xl mx-auto">
            Watch how ExpenseFlow simplifies your expense management workflow
          </p>
          <div className="aspect-video bg-gray-800 rounded-2xl flex items-center justify-center glass-dark">
            <p className="text-gray-500 text-lg">Interactive Demo Video</p>
          </div>
        </div>
      </section>

      {/* Phase 5: Services Showcase */}
      <section id="services" className="py-20 bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text-primary">Our Services</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Complete expense management solutions for businesses of all sizes
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              "Expense Tracking",
              "Approval Workflows",
              "Analytics & Reporting",
            ].map((service, i) => (
              <div
                key={i}
                className="glass-dark p-8 rounded-2xl hover:scale-105 transition-all cursor-pointer"
              >
                <h3 className="text-2xl font-bold text-white mb-4">
                  {service}
                </h3>
                <p className="text-gray-400">
                  Comprehensive solutions tailored to your needs.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Phase 6: About Us */}
      <section id="about" className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                <span className="gradient-text-primary">About ExpenseFlow</span>
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed mb-6">
                We're revolutionizing expense management with AI-powered
                automation and intelligent workflows. Our platform helps
                companies save time, reduce errors, and gain better visibility
                into spending.
              </p>
              <p className="text-gray-400 text-lg leading-relaxed">
                Trusted by thousands of companies worldwide, ExpenseFlow is the
                modern solution for expense management in the digital age.
              </p>
            </div>
            <div className="glass-dark p-12 rounded-2xl">
              <div className="text-6xl mb-4">🚀</div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Our Mission
              </h3>
              <p className="text-gray-400">
                To make expense management effortless, transparent, and
                intelligent for every business.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Phase 7: Testimonials */}
      <section id="testimonials" className="py-20 bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text-primary">
                What Our Clients Say
              </span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-dark p-8 rounded-2xl">
                <div className="text-yellow-400 mb-4">⭐⭐⭐⭐⭐</div>
                <p className="text-gray-300 mb-6">
                  "ExpenseFlow has transformed our expense management process!"
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-500 to-orange-500 mr-4"></div>
                  <div>
                    <div className="text-white font-semibold">John Doe</div>
                    <div className="text-gray-400 text-sm">
                      CEO, Company {i}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Phase 8: Technology Stack */}
      <section id="tech" className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-12">
            <span className="gradient-text-primary">
              Built With Modern Technology
            </span>
          </h2>
          <div className="flex flex-wrap justify-center gap-8">
            {[
              "Next.js",
              "React",
              "TypeScript",
              "Node.js",
              "Express",
              "PostgreSQL",
            ].map((tech) => (
              <div
                key={tech}
                className="glass-dark px-8 py-4 rounded-lg hover:scale-110 transition-all"
              >
                <span className="text-white font-semibold">{tech}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Phase 9: Pricing */}
      <section id="pricing" className="py-20 bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text-primary">Simple Pricing</span>
            </h2>
            <p className="text-xl text-gray-400">
              Choose the plan that fits your needs
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {["Starter", "Professional", "Enterprise"].map((plan, i) => (
              <div
                key={plan}
                className={`glass-dark p-8 rounded-2xl border-2 ${
                  i === 1 ? "border-red-500 scale-105" : "border-gray-700"
                }`}
              >
                <h3 className="text-2xl font-bold text-white mb-4">{plan}</h3>
                <div className="text-4xl font-bold gradient-text-primary mb-6">
                  ${(i + 1) * 29}/mo
                </div>
                <ul className="space-y-3 mb-8">
                  {["Feature 1", "Feature 2", "Feature 3", "Feature 4"].map(
                    (f) => (
                      <li key={f} className="text-gray-400 flex items-center">
                        <span className="text-green-400 mr-2">✓</span> {f}
                      </li>
                    )
                  )}
                </ul>
                <button className="w-full py-3 gradient-bg-primary text-white font-semibold rounded-lg hover:shadow-lg transition-all">
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Phase 10: FAQ */}
      <section id="faq" className="py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text-primary">
                Frequently Asked Questions
              </span>
            </h2>
          </div>
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-dark p-6 rounded-xl">
                <h3 className="text-xl font-semibold text-white mb-2">
                  Question {i}?
                </h3>
                <p className="text-gray-400">
                  Answer to question {i}. Lorem ipsum dolor sit amet.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Phase 11: Blog Preview */}
      <section id="blog" className="py-20 bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text-primary">Latest Articles</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="glass-dark rounded-2xl overflow-hidden hover:scale-105 transition-all cursor-pointer"
              >
                <div className="h-48 bg-gradient-to-br from-red-500 to-orange-500"></div>
                <div className="p-6">
                  <div className="text-sm text-red-400 mb-2">
                    Category • 5 min read
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    Blog Post Title {i}
                  </h3>
                  <p className="text-gray-400">
                    Brief excerpt from the blog post...
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Phase 12: Call-to-Action */}
      <section
        id="cta"
        className="py-32 bg-gradient-to-br from-red-500 via-orange-500 to-pink-500"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Ready to Transform Your Expense Management?
          </h2>
          <p className="text-xl text-white/90 mb-12">
            Join thousands of companies already using ExpenseFlow
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-red-500 font-semibold rounded-lg hover:scale-105 transition-all shadow-xl">
              Start Free Trial
            </button>
            <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-red-500 transition-all">
              Schedule Demo
            </button>
          </div>
        </div>
      </section>

      {/* Phase 13: Footer is automatically included from layout */}
    </>
  );
}
