"use client";

import Link from "next/link";

export default function AdminAnalytics() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold mb-4">Analytics Disabled</h1>
      <p className="text-slate-700 mb-6">
        The admin analytics experience is turned off for now while we focus on other priorities.
        You can continue managing users and mentor assignments using the links below.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/admin/dashboard"
          className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-lg shadow transition-colors flex items-center justify-between"
        >
          <span className="font-semibold">Return to Admin Dashboard</span>
          <span className="text-2xl">→</span>
        </Link>

        <Link
          href="/admin/users"
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-lg shadow transition-colors flex items-center justify-between"
        >
          <span className="font-semibold">Manage Users</span>
          <span className="text-2xl">→</span>
        </Link>

        <Link
          href="/admin/mentors"
          className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-lg shadow transition-colors flex items-center justify-between"
        >
          <span className="font-semibold">Mentor Assignments</span>
          <span className="text-2xl">→</span>
        </Link>
      </div>
    </div>
  );
}
