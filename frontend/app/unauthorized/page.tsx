"use client";

import { useRouter } from "next/navigation";

export default function UnauthorizedPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        
        {/* SVG Illustration (Inline – always works) */}
        <div className="flex justify-center mb-6">
          <svg
            width="160"
            height="160"
            viewBox="0 0 24 24"
            fill="none"
            className="text-indigo-600"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2C9.24 2 7 4.24 7 7V10H6C4.9 10 4 10.9 4 12V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V12C20 10.9 19.1 10 18 10H17V7C17 4.24 14.76 2 12 2ZM9 7C9 5.35 10.35 4 12 4C13.65 4 15 5.35 15 7V10H9V7ZM18 20H6V12H18V20Z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-semibold text-slate-800 mb-2">
          Unauthorized Access
        </h1>

        {/* Description */}
        <p className="text-slate-600 mb-6">
          You don’t have permission to view this page.
          <br />
          Please log in with the correct role.
        </p>

        {/* Button */}
        <button
          onClick={() => router.push("/")}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition"
        >
          Back to Home
        </button>

        <p className="text-xs text-slate-400 mt-4">
          If you believe this is a mistake, contact the administrator.
        </p>
      </div>
    </div>
  );
}