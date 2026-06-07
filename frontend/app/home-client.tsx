"use client";

import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-white">
      {/* ================= NAVBAR ================= */}
      <header className="fixed top-0 left-0 w-full bg-white/95 backdrop-blur-md shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">🎯</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Student Placement</h1>
              <p className="text-xs text-slate-500">Prediction System</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-slate-600 hover:text-indigo-600 font-medium transition">Features</a>
            <a href="#how-it-works" className="text-slate-600 hover:text-indigo-600 font-medium transition">How It Works</a>
            <a href="#benefits" className="text-slate-600 hover:text-indigo-600 font-medium transition">Benefits</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/contactUs")}
              className="text-slate-600 hover:text-indigo-600 font-medium transition hidden sm:block"
            >
              Contact Us
            </button>
            <button
              onClick={() => router.push("/sign-in")}
              className="text-slate-600 hover:text-indigo-600 font-medium transition hidden sm:block"
            >
              Login
            </button>
            <button
              onClick={() => router.push("/sign-up")}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* ================= HERO SECTION ================= */}
      <section className="mt-20 pt-16 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-block">
                  <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
                    🚀 AI-Powered Intelligence
                  </span>
                </div>
                <h2 className="text-5xl lg:text-6xl font-bold text-slate-900 leading-tight">
                  Know Your <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Placement Chances</span> Instantly
                </h2>
                <p className="text-xl text-slate-600 leading-relaxed">
                  Get AI-powered insights into your placement readiness. Our advanced ML models analyze your profile and predict your success with actionable roadmaps.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => router.push("/sign-up")}
                  className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-8 py-4 rounded-lg font-semibold hover:shadow-lg transition transform hover:scale-105"
                >
                  Start Free Prediction
                </button>
                <button
                  onClick={() => router.push("/sign-in")}
                  className="border-2 border-indigo-600 text-indigo-600 px-8 py-4 rounded-lg font-semibold hover:bg-indigo-50 transition"
                >
                  View Dashboard
                </button>
              </div>

              {/* Key Capabilities */}
              <div className="space-y-4 pt-8">
                <div className="flex items-start gap-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200 hover:border-indigo-400 transition">
                  <span className="text-2xl flex-shrink-0">🎯</span>
                  <div>
                    <p className="font-semibold text-slate-900">Predictive Analytics</p>
                    <p className="text-sm text-slate-600">Advanced ML algorithms to forecast your placement success</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-violet-50 rounded-lg border border-violet-200 hover:border-violet-400 transition">
                  <span className="text-2xl flex-shrink-0">📈</span>
                  <div>
                    <p className="font-semibold text-slate-900">Growth Tracking</p>
                    <p className="text-sm text-slate-600">Monitor your improvements and progress over time</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200 hover:border-indigo-400 transition">
                  <span className="text-2xl flex-shrink-0">💡</span>
                  <div>
                    <p className="font-semibold text-slate-900">Smart Recommendations</p>
                    <p className="text-sm text-slate-600">Personalized strategies to boost your placement chances</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right - Hero Card */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl blur-3xl opacity-20"></div>
              <div className="relative bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
                <h3 className="text-2xl font-bold text-slate-900 mb-6">
                  📊 Your Placement Score Breakdown
                </h3>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-700 font-medium">Academic Performance</span>
                      <span className="text-indigo-600 font-bold">7.8/10</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 h-2 rounded-full" style={{width: '78%'}}></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-700 font-medium">Technical Skills</span>
                      <span className="text-indigo-600 font-bold">8.2/10</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 h-2 rounded-full" style={{width: '82%'}}></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-700 font-medium">Interview Readiness</span>
                      <span className="text-indigo-600 font-bold">7.1/10</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 h-2 rounded-full" style={{width: '71%'}}></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-700 font-medium">Overall Score</span>
                      <span className="text-indigo-600 font-bold text-xl">76%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-3">
                      <div className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full" style={{width: '76%'}}></div>
                    </div>
                  </div>
                </div>

                <button className="w-full mt-6 bg-indigo-50 text-indigo-600 py-3 rounded-lg font-semibold hover:bg-indigo-100 transition">
                  View Detailed Analysis
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURES SECTION ================= */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Powerful Features
            </h2>
            <p className="text-xl text-slate-600">
              Everything you need to understand and improve your placement readiness
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: "🎯",
                title: "ML-Powered Prediction",
                description: "Advanced algorithms analyze your profile and predict placement probability with 87% accuracy"
              },
              {
                icon: "📊",
                title: "Interactive Analytics",
                description: "Visual dashboards showing your strengths, weaknesses, and progress over time"
              },
              {
                icon: "🤖",
                title: "AI Insights",
                description: "Get AI-generated analysis of your results with personalized improvement tips"
              },
              {
                icon: "📈",
                title: "Prediction History",
                description: "Track your improvement journey with detailed historical records and trends"
              },
              {
                icon: "📄",
                title: "PDF Reports",
                description: "Download comprehensive reports for your portfolio or college records"
              },
              {
                icon: "💬",
                title: "AI Counselor",
                description: "Chat with our AI to get personalized career guidance and interview prep tips"
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-lg transition">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-slate-600">
              Three simple steps to get your placement prediction
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Create Profile",
                description: "Sign up and enter your academic scores, skills, and experience"
              },
              {
                step: "02",
                title: "AI Analysis",
                description: "Our ML models analyze your data and generate predictions"
              },
              {
                step: "03",
                title: "Get Insights",
                description: "Receive personalized recommendations and improvement roadmap"
              }
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <div className="bg-gradient-to-br from-indigo-50 to-violet-50 p-8 rounded-xl border border-indigo-200">
                  <div className="text-5xl font-bold text-indigo-200 mb-4">{item.step}</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600">{item.description}</p>
                </div>
                {idx < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 text-3xl text-indigo-400">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= BENEFITS SECTION ================= */}
      <section id="benefits" className="py-20 bg-slate-50 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl font-bold text-slate-900">
                Why Choose PlacePro?
              </h2>

              {[
                "AI-powered with 87% accuracy rate",
                "Personalized improvement roadmap",
                "Real-time progress tracking",
                "AI counselor available 24/7",
                "Beautiful visual analytics",
                "No payment required to start"
              ].map((benefit, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-lg">✓</span>
                  </div>
                  <p className="text-lg text-slate-700 font-medium">{benefit}</p>
                </div>
              ))}
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl blur-2xl opacity-20"></div>
              <div className="relative bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="text-6xl">🎓</div>
                    <div>
                      <p className="text-xl font-bold text-slate-900">For Students</p>
                      <p className="text-slate-600">Get clear insights into your readiness</p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200"></div>

                  <div className="flex items-center gap-4">
                    <div className="text-6xl">👨‍🏫</div>
                    <div>
                      <p className="text-xl font-bold text-slate-900">For Faculty</p>
                      <p className="text-slate-600">Track student performance trends</p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200"></div>

                  <div className="flex items-center gap-4">
                    <div className="text-6xl">🏢</div>
                    <div>
                      <p className="text-xl font-bold text-slate-900">For TPO</p>
                      <p className="text-slate-600">Improve placement statistics</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA SECTION ================= */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Predict Your Future?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join 500+ students who are using AI to optimize their placement chances
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => router.push("/sign-up")}
              className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-bold hover:bg-slate-100 transition"
            >
              Get Started Free
            </button>
            <button
              onClick={() => router.push("/contactUs")}
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white/10 transition"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>

      {/* ================= ABOUT DEVELOPER ================= */}
      <section className="py-20 bg-slate-50 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Built with Passion 💡
            </h2>
            <p className="text-lg text-slate-600">
              By Aniket Vishwakarma - An IT Student & Problem Solver
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-10 border border-slate-200">
            <p className="text-slate-700 text-lg leading-relaxed mb-8">
              Student Placement Prediction System is built by a passionate IT student who believes in using technology to solve real problems. This system combines full-stack web development with machine learning to help students understand and improve their placement readiness.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: "💻",
                  title: "Full-Stack Development",
                  skills: "MERN, Next.js, APIs, Databases"
                },
                {
                  icon: "🤖",
                  title: "Machine Learning",
                  skills: "ML Models, Data Analysis, Python"
                },
                {
                  icon: "🧠",
                  title: "Problem Solving",
                  skills: "DSA, Competitive Coding, Logic"
                }
              ].map((skill, idx) => (
                <div key={idx} className="p-6 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-xl border border-indigo-200">
                  <p className="text-4xl mb-3">{skill.icon}</p>
                  <h4 className="font-bold text-slate-900 mb-2">{skill.title}</h4>
                  <p className="text-sm text-slate-600">{skill.skills}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <a
                href="https://github.com/aniketvishwakarma-11"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 border-2 border-indigo-600 text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition text-center"
              >
                🔗 GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/aniket-vishwakarma-bb1b922b5"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition text-center"
              >
                💼 LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-slate-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">🎯</span>
                </div>
                <span className="font-bold text-lg">Student Placement</span>
              </div>
              <p className="text-slate-400 text-sm">AI-Powered Placement Prediction System</p>
            </div>

            <div>
              <h4 className="font-bold mb-3">Quick Links</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition">How It Works</a></li>
                <li><a href="#benefits" className="hover:text-white transition">Benefits</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-3">Account</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a onClick={() => router.push("/sign-in")} className="hover:text-white transition cursor-pointer">Login</a></li>
                <li><a onClick={() => router.push("/sign-up")} className="hover:text-white transition cursor-pointer">Sign Up</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-3">Connect</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="https://github.com/aniketvishwakarma-11" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">GitHub</a></li>
                <li><a href="https://www.linkedin.com/in/aniket-vishwakarma-bb1b922b5" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">LinkedIn</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 text-center text-slate-400 text-sm">
            <p>© {new Date().getFullYear()} Student Placement Prediction System. All rights reserved. Built with ❤️ for students</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
