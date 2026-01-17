"use client";

import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* ================= NAVBAR ================= */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-indigo-600">
            Student Placement Prediction
          </h1>

          <div className="space-x-3">
            <button
              onClick={() => router.push("/sign-in")}
              className="text-slate-600 hover:text-indigo-600 font-medium"
            >
              Login
            </button>
            <button
              onClick={() => router.push("/sign-up")}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* ================= HERO SECTION ================= */}
      <section className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-4xl font-bold text-slate-800 leading-tight mb-6">
            Predict Your Placement <br />
            <span className="text-indigo-600">Before It Happens</span>
          </h2>

          <p className="text-slate-600 text-lg mb-8">
            A smart web platform that uses <b>Machine Learning</b> to analyze
            student performance and predict placement probability based on
            academic scores, aptitude, coding skills, and interview readiness.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => router.push("/sign-up")}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Start Prediction
            </button>

            <button
              onClick={() => router.push("/sign-in")}
              className="border border-indigo-600 text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition"
            >
              View Dashboard
            </button>
          </div>
        </div>

        {/* Hero Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">
            What This System Does
          </h3>

          <ul className="space-y-3 text-slate-600">
            <li>✅ Predicts placement probability (%)</li>
            <li>✅ Explains why a prediction was made</li>
            <li>✅ Shows personalized improvement tips</li>
            <li>✅ Tracks prediction history visually</li>
            <li>✅ Generates downloadable PDF reports</li>
          </ul>
        </div>
      </section>

      {/* ================= FEATURES SECTION ================= */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">
            Key Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-xl border hover:shadow-md transition">
              <h3 className="text-lg font-semibold mb-2 text-indigo-600">
                ML-Based Prediction
              </h3>
              <p className="text-slate-600">
                Uses trained machine learning models to accurately estimate a
                student’s placement probability.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-xl border hover:shadow-md transition">
              <h3 className="text-lg font-semibold mb-2 text-indigo-600">
                Visual Analytics
              </h3>
              <p className="text-slate-600">
                Interactive graphs showing placement probability trends over
                time for better insights.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-xl border hover:shadow-md transition">
              <h3 className="text-lg font-semibold mb-2 text-indigo-600">
                Personalized Guidance
              </h3>
              <p className="text-slate-600">
                Identifies weak areas like aptitude, coding, or interview and
                provides targeted recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= TECH STACK ================= */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">
            Technology Stack
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            <div className="bg-white p-4 rounded-lg shadow-sm">Next.js</div>
            <div className="bg-white p-4 rounded-lg shadow-sm">Node.js</div>
            <div className="bg-white p-4 rounded-lg shadow-sm">MongoDB</div>
            <div className="bg-white p-4 rounded-lg shadow-sm">Python (ML)</div>
            <div className="bg-white p-4 rounded-lg shadow-sm">Clerk Auth</div>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="bg-indigo-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Know Your Placement Chances?
          </h2>
          <p className="text-indigo-100 mb-6">
            Start predicting, analyzing, and improving your placement readiness
            today.
          </p>
          <button
            onClick={() => router.push("/sign-up")}
            className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition"
          >
            Get Started Now
          </button>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-white py-6">
        <div className="max-w-7xl mx-auto px-6 text-center text-slate-500 text-sm">
          © {new Date().getFullYear()} Student Placement Prediction System |
          Built with ❤️ for learning & growth
        </div>
      </footer>
    </div>
  );
}
