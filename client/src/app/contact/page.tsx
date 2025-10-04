import { HiMail, HiPhone, HiLocationMarker } from "react-icons/hi";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            <span className="gradient-text-primary">Get In Touch</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Have questions? We'd love to hear from you. Send us a message and
            we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="glass-dark p-8 rounded-2xl border border-gray-700">
            <h2 className="text-2xl font-bold text-white mb-6">
              Send us a message
            </h2>
            <form className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="How can we help?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Message
                </label>
                <textarea
                  rows={6}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="Your message..."
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 gradient-bg-primary text-white font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all"
              >
                Send Message
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <div className="glass-dark p-6 rounded-xl border border-gray-700">
              <div className="w-12 h-12 rounded-lg gradient-bg-primary flex items-center justify-center mb-4">
                <HiMail className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Email</h3>
              <p className="text-gray-400">contact@expenseflow.com</p>
              <p className="text-gray-400">support@expenseflow.com</p>
            </div>

            <div className="glass-dark p-6 rounded-xl border border-gray-700">
              <div className="w-12 h-12 rounded-lg gradient-bg-primary flex items-center justify-center mb-4">
                <HiPhone className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Phone</h3>
              <p className="text-gray-400">+1 (555) 123-4567</p>
              <p className="text-gray-400">Mon-Fri, 9am-6pm EST</p>
            </div>

            <div className="glass-dark p-6 rounded-xl border border-gray-700">
              <div className="w-12 h-12 rounded-lg gradient-bg-primary flex items-center justify-center mb-4">
                <HiLocationMarker className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Office</h3>
              <p className="text-gray-400">123 Business Street</p>
              <p className="text-gray-400">San Francisco, CA 94102</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
