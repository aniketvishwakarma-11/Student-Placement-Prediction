"use client";

import Link from "next/link";

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
        <p className="font-semibold">Analytics are temporarily disabled.</p>
        <p className="text-sm mt-1">
          We paused the admin analytics widgets while we focus on other priorities. Core admin
          actions remain available below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          href="/admin/users"
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-6 rounded-lg transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-lg font-semibold">👥 Manage Users</p>
            <p className="text-sm text-indigo-100 mt-1">Create, view, and manage system accounts</p>
          </div>
          <span className="text-3xl">→</span>
        </Link>

        <Link
          href="/admin/mentors"
          className="bg-green-600 hover:bg-green-700 text-white p-6 rounded-lg transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-lg font-semibold">👨‍🏫 Mentor Assignments</p>
            <p className="text-sm text-green-100 mt-1">Assign and manage mentor-student pairs</p>
          </div>
          <span className="text-3xl">→</span>
        </Link>
      </div>
    </div>
  );
}
