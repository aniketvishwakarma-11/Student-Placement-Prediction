"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import api from "@/lib/axios";
import { setProfile, setLoading, setError } from "@/redux/slices/mentorSlice";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";

export default function MentorProfile() {
  const dispatch = useAppDispatch();
  const { getToken } = useFirebaseAuth();
  const { profile, loading } = useAppSelector((state) => state.mentor);
  const auth = useAppSelector((state) => state.auth);
  const [error, setLocalError] = useState("");

  type DisplayProfile = {
    clerkUserId?: string;
    mentorName?: string;
    role?: string | null;
    status?: string | null;
    profileCompleted?: boolean;
    email?: string;
    collegeEmail?: string;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        dispatch(setLoading(true));
        const token = await getToken();

        const response = await api.get("/mentor/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.data) {
          dispatch(setProfile(response.data.data));
        }
      } catch (err: any) {
        const errorMsg = err.response?.data?.message || "Failed to load profile";
        setLocalError(errorMsg);
        dispatch(setError(errorMsg));
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchProfile();
  }, [dispatch, getToken]);

  if (loading) {
    return <div className="text-center py-10">Loading profile...</div>;
  }

  const displayProfile: DisplayProfile = { ...auth.user, ...profile };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">My Profile</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="bg-white p-8 rounded-lg shadow-md">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white text-3xl mx-auto mb-4">
              👨‍🏫
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {displayProfile?.mentorName || "Mentor"}
            </h2>
            <p className="text-slate-600 mt-2">Training & Mentoring Officer</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 font-semibold">EMAIL</p>
              <p className="text-lg font-mono mt-2">
                {displayProfile?.email || displayProfile?.collegeEmail || "N/A"}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 font-semibold">ROLE</p>
              <p className="text-lg font-semibold mt-2 capitalize">
                {displayProfile?.role || "mentor"}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 font-semibold">STATUS</p>
              <p className="text-lg font-semibold mt-2">
                <span
                  className={`px-3 py-1 rounded-full text-white ${
                    displayProfile?.status === "active"
                      ? "bg-green-600"
                      : "bg-red-600"
                  }`}
                >
                  {displayProfile?.status || "active"}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h3 className="text-xl font-bold mb-6">About</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-600 mb-2">Welcome to your mentor portal!</p>
              <p className="text-sm text-slate-600">
                Here you can:
              </p>
              <ul className="list-disc list-inside text-sm text-slate-600 mt-2 space-y-1">
                <li>View all students assigned to you</li>
                <li>Track their placement predictions</li>
                <li>Add feedback and notes for students</li>
                <li>Monitor their progress and performance</li>
                <li>View system analytics and statistics</li>
              </ul>
            </div>

            <div className="mt-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
              <p className="text-sm font-semibold text-indigo-900">💡 Tip</p>
              <p className="text-sm text-indigo-800 mt-2">
                Regular communication and feedback with your students will help them improve their placement prospects.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="mt-8">
        <h3 className="text-xl font-bold mb-4">Quick Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/mentor/dashboard"
            className="p-6 bg-indigo-50 border border-indigo-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <p className="font-semibold text-indigo-900">📊 Dashboard</p>
            <p className="text-sm text-indigo-700 mt-2">View your statistics and overview</p>
          </a>
          <a
            href="/mentor/students"
            className="p-6 bg-blue-50 border border-blue-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <p className="font-semibold text-blue-900">👥 My Students</p>
            <p className="text-sm text-blue-700 mt-2">See all your assigned students</p>
          </a>
          <a
            href="/"
            className="p-6 bg-slate-50 border border-slate-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <p className="font-semibold text-slate-900">🏠 Home</p>
            <p className="text-sm text-slate-700 mt-2">Go back to home page</p>
          </a>
        </div>
      </div>
    </div>
  );
}
