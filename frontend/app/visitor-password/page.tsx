"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock, ShieldAlert } from "lucide-react";

export default function VisitorPasswordPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/verify-visitor-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Incorrect password. Please try again.");
      }

      // Refresh entire document context to clear any routing states and redirect home
      window.location.href = "/";
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 relative overflow-hidden">
      {/* Background radial glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/20 rounded-full filter blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-900/20 rounded-full filter blur-[120px] pointer-events-none"></div>
      <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-purple-900/10 rounded-full filter blur-[150px] pointer-events-none"></div>

      <div className="relative w-full max-w-lg">
        {/* Main Card */}
        <div className="w-full bg-slate-900/40 backdrop-blur-2xl border border-white/10 p-8 md:p-10 rounded-3xl shadow-[0_0_80px_-15px_rgba(99,102,241,0.25)] hover:border-white/15 transition-all duration-500">
          
          {/* Developer Spotlight Section */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="relative mb-4 group">
              {/* Outer pulsing ring */}
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-full filter blur-md opacity-75 group-hover:opacity-100 group-hover:scale-105 transition duration-500 animate-pulse"></div>
              {/* Inner Avatar */}
              <div className="relative w-24 h-24 bg-slate-950 rounded-full flex items-center justify-center text-white border-2 border-indigo-400/50 shadow-inner">
                <span className="font-black text-3xl tracking-wider bg-gradient-to-br from-indigo-300 via-white to-violet-400 bg-clip-text text-transparent">AV</span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-slate-200 bg-clip-text text-transparent">
              Aniket Vishwakarma
            </h1>
            <p className="text-sm font-semibold text-indigo-400 tracking-wider uppercase mt-1.5">
              Creator & Developer
            </p>

            {/* Dev details badge */}
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/5 text-xs text-slate-300">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span>
              <span>IT Student & Problem Solver</span>
            </div>

            {/* Developer Connections */}
            <div className="flex items-center gap-3 mt-4">
              <a 
                href="https://github.com/aniketvishwakarma-11" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 text-slate-300 hover:text-white transition-all transform hover:scale-105"
                title="GitHub Profile"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
              </a>
              <a 
                href="https://www.linkedin.com/in/aniket-vishwakarma-bb1b922b5" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 text-slate-300 hover:text-white transition-all transform hover:scale-105"
                title="LinkedIn Profile"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex py-2 items-center mb-8">
            <div className="flex-grow border-t border-white/5"></div>
            <span className="flex-shrink mx-4 text-[10px] text-slate-500 font-bold uppercase tracking-widest">Access Gateway</span>
            <div className="flex-grow border-t border-white/5"></div>
          </div>

          {/* Project Details */}
          <div className="text-center mb-6">
            <h2 className="text-lg font-bold text-slate-200">
              Student Placement Prediction System
            </h2>
            <p className="text-xs text-indigo-300/80 font-semibold tracking-wide mt-1 uppercase">
              VPPCOE IT Department
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 flex items-start gap-3 bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-2xl text-sm animate-bounce">
              <ShieldAlert className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Password Check
                </label>
                <span className="text-[10px] text-slate-500">Requires session key</span>
              </div>
              
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password to enter website"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-slate-950/60 text-white placeholder-slate-600 pl-10 pr-11 py-3.5 rounded-2xl border border-white/10 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all duration-300 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-white transition-colors duration-200"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white py-3.5 px-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center cursor-pointer text-sm"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Verifying Gateway...
                </span>
              ) : (
                "Verify & Enter Site"
              )}
            </button>
          </form>
        </div>

        {/* Outer Footer */}
        <div className="mt-8 text-center text-[10px] text-slate-500/80 tracking-wide">
          <p>© {new Date().getFullYear()} Student Placement Prediction System VPPCOE. All Rights Reserved.</p>
          <p className="mt-1">Secure Session Gate Protected</p>
        </div>
      </div>
    </div>
  );
}
