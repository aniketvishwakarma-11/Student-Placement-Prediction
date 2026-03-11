"use client";

import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* ================= NAVBAR ================= */}
      <header className="fixed top-0 left-0 w-full bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">

          {/* Title */}
          <h1 className="text-lg sm:text-xl font-bold text-indigo-600 leading-tight max-w-[55%]">
            Student Placement <br className="sm:hidden" />
            Prediction
          </h1>

          {/* Buttons */}
          <div className="flex items-center gap-3 whitespace-nowrap">
            <button
              onClick={() => router.push("/contactUs")}
              className="border border-slate-300 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition text-sm sm:text-base"
            >
              Contact Us
            </button>

            <button
              onClick={() => router.push("/sign-in")}
              className="text-slate-600 hover:text-indigo-600 font-medium text-sm sm:text-base"
            >
              Login
            </button>

            <button
              onClick={() => router.push("/sign-up")}
              className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 transition text-sm sm:text-base"
            >
              Get Started
            </button>
          </div>

        </div>
      </header>
      {/* ================= HERO SECTION ================= */}
      <section className=" mt-24 max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-4xl font-bold text-slate-800 leading-tight mb-6">
            Predict Your Placement <br />
            <span className="text-indigo-600">Before It Happens</span>
          </h2>

          {/* <p className="text-slate-600 text-lg mb-8">
            A smart web platform that uses <b>Machine Learning</b> to analyze
            student performance and predict placement probability based on
            academic scores, aptitude, coding skills, and interview readiness.
          </p> */}
          <p className="text-slate-600 text-lg mb-8">
            This <b>Placement Prediction Vppoce</b> system is designed
            specifically for VPPOCE students to evaluate their placement readiness
            using machine learning models.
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

      {/* ================= ABOUT DEVELOPER ================= */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">
            About the Developer
          </h2>

          <div className="bg-white rounded-2xl shadow-lg p-10">
            <h3 className="text-2xl font-semibold text-indigo-600 mb-4">
              Hi, I'm Aniket 👋
            </h3>

            <p className="text-slate-600 text-lg leading-relaxed mb-6">
              I am a passionate <b>Information Technology student</b> with a strong interest
              in <b>problem solving, data structures, full-stack development</b>, and
              <b> machine learning</b>. This project was built as part of my learning
              journey to combine real-world web development with intelligent
              data-driven decision making.
            </p>

            {/* SKILLS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div className="border rounded-xl p-5 hover:shadow-md transition">
                <h4 className="font-semibold text-indigo-600 mb-2">
                  💻 Development Skills
                </h4>
                <p className="text-slate-600 text-sm">
                  MERN Stack, Next.js, REST APIs, Authentication, Database Design
                </p>
              </div>

              <div className="border rounded-xl p-5 hover:shadow-md transition">
                <h4 className="font-semibold text-indigo-600 mb-2">
                  🧠 Problem Solving
                </h4>
                <p className="text-slate-600 text-sm">
                  Data Structures & Algorithms, Logical Thinking, Competitive Coding
                </p>
              </div>

              <div className="border rounded-xl p-5 hover:shadow-md transition">
                <h4 className="font-semibold text-indigo-600 mb-2">
                  🤖 Machine Learning
                </h4>
                <p className="text-slate-600 text-sm">
                  Model Training, Feature Engineering, Prediction Systems, Python
                </p>
              </div>
            </div>

            {/* SOCIAL LINKS */}
            <div className="flex flex-col sm:flex-row gap-4 mt-10">
              <a
                href="https://github.com/aniketvishwakarma-11"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-slate-300 px-6 py-3 rounded-lg text-slate-700 font-medium hover:bg-slate-100 transition text-center"
              >
                🔗 GitHub
              </a>

              <a
                href="https://www.linkedin.com/in/aniket-vishwakarma-bb1b922b5"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-indigo-600 px-6 py-3 rounded-lg text-indigo-600 font-medium hover:bg-indigo-50 transition text-center"
              >
                💼 LinkedIn
              </a>
            </div>

            <p className="text-slate-500 text-sm mt-8">
              This project reflects my ability to design, build, and integrate a
              complete system — from user interface to backend logic and machine
              learning prediction.
            </p>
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
