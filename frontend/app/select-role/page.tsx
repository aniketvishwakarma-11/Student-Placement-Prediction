"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import api from "@/lib/axios";

export default function SelectRole() {
  const router = useRouter();
  const { getToken } = useFirebaseAuth();
  const [role, setRole] = useState<"student" | "tpo" | "mentor" | "admin" | null>(null);
  const [mentorCode, setMentorCode] = useState("");
  const [tpoCode, setTpoCode] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitRole = async () => {
    try {
      setLoading(true);
      const token = await getToken();

      // Validate mentor code if mentor role
      if (role === "mentor" && !mentorCode) {
        setError("Please enter the mentor code");
        setLoading(false);
        return;
      }

      // Validate TPO code if TPO role
      if (role === "tpo" && !tpoCode) {
        setError("Please enter the TPO code");
        setLoading(false);
        return;
      }

      // Validate admin code if admin role
      if (role === "admin" && !adminCode) {
        setError("Please enter the admin code");
        setLoading(false);
        return;
      }

      await api.post(
        "/profile/role",
        {
          role,
          ...(role === "tpo" && { tpoCode }),
          ...(role === "mentor" && { mentorCode }),
          ...(role === "admin" && { adminCode }),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      router.replace("/post-auth");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid role selection");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="bg-white p-8 rounded-xl shadow-md w-[400px]">
        <h1 className="text-xl font-semibold mb-6 text-center">
          Select Your Role
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Student Role */}
        <button
          onClick={() => {
            setRole("student");
            setMentorCode("");
            setTpoCode("");
            setAdminCode("");
            setError("");
          }}
          className={`w-full p-3 mb-3 rounded-lg border transition-all ${
            role === "student"
              ? "border-indigo-600 bg-indigo-50"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          🎓 Student
        </button>

        {/* Mentor Role */}
        <button
          onClick={() => {
            setRole("mentor");
            setTpoCode("");
            setAdminCode("");
            setError("");
          }}
          className={`w-full p-3 mb-3 rounded-lg border transition-all ${
            role === "mentor"
              ? "border-indigo-600 bg-indigo-50"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          👨‍🏫 Mentor
        </button>

        {/* Mentor Code Input */}
        {role === "mentor" && (
          <input
            type="password"
            placeholder="Enter Mentor Code"
            value={mentorCode}
            onChange={(e) => setMentorCode(e.target.value)}
            className="w-full mt-3 mb-3 p-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        )}

        {/* TPO Role */}
        <button
          onClick={() => {
            setRole("tpo");
            setMentorCode("");
            setAdminCode("");
            setError("");
          }}
          className={`w-full p-3 mb-3 rounded-lg border transition-all ${
            role === "tpo"
              ? "border-indigo-600 bg-indigo-50"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          🧑‍💼 TPO (Training Placement Officer)
        </button>

        {/* TPO Code Input */}
        {role === "tpo" && (
          <input
            type="password"
            placeholder="Enter TPO Secret Code"
            value={tpoCode}
            onChange={(e) => setTpoCode(e.target.value)}
            className="w-full mt-3 mb-3 p-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        )}

        {/* Admin Role */}
        <button
          onClick={() => {
            setRole("admin");
            setMentorCode("");
            setTpoCode("");
            setError("");
          }}
          className={`w-full p-3 rounded-lg border transition-all ${
            role === "admin"
              ? "border-indigo-600 bg-indigo-50"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          🔐 Admin
        </button>

        {/* Admin Code Input */}
        {role === "admin" && (
          <input
            type="password"
            placeholder="Enter Admin Code"
            value={adminCode}
            onChange={(e) => setAdminCode(e.target.value)}
            className="w-full mt-3 mb-3 p-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        )}

        {/* Submit Button */}
        <button
          onClick={submitRole}
          disabled={!role || loading}
          className="w-full mt-6 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-all"
        >
          {loading ? "Processing..." : "Continue"}
        </button>
      </div>
    </div>
  );
}
