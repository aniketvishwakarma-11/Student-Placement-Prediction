"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useAppDispatch } from "@/redux/hooks";
import { setUser, setRole, setMentorName, setStatus, setProfileCompleted } from "@/redux/slices/authSlice";
import api from "@/lib/axios";

export default function PostAuth() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    // ⏳ Wait until auth is fully ready
    if (loading) return;

    // 🚫 Not signed in at all
    if (!isAuthenticated || !user) {
      router.replace("/sign-in");
      return;
    }

    const init = async () => {
      try {
        // 🔑 Get Firebase token
        let token = null;
        try {
          token = await user?.getIdToken();
        } catch (error) {
          console.error("[PostAuth] Could not get token:", error);
          router.replace("/sign-in");
          return;
        }

        if (!token) {
          console.error("[PostAuth] Token is null");
          router.replace("/sign-in");
          return;
        }

        const res = await api.get("/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const { role, profileCompleted, clerkUserId, mentorName, status } = res.data;
        console.log("[PostAuth] profile data:", { role, profileCompleted });
        await fetch("/api/auth/set-cookie", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, role }),
        });

        // 🔄 Update Redux with user profile data
        dispatch(setUser({
          clerkUserId,
          role,
          mentorName: mentorName || null,
          status: status || null,
          profileCompleted: profileCompleted || false,
        }));
        dispatch(setRole(role));

        if (!role) {
          router.replace("/select-role");
          return;
        }

        if (role === "tpo") {
          router.replace("/tpo/dashboard");
          return;
        }

        if (role === "mentor") {
          router.replace("/mentor/dashboard");
          return;
        }

        if (role === "admin") {
          router.replace("/admin/dashboard");
          return;
        }

        if (role === "student") {
          // ✅ If profile completed, go to dashboard. Otherwise, go to profile page
          if (profileCompleted) {
            router.replace("/student/dashboard");
          } else {
            router.replace("/student/profile");
          }
          return;
        }

        router.replace("/unauthorized");
      } catch (err: any) {
        console.error("[PostAuth] FATAL ERROR:", err);
        // 👇 Check if it's a 401 (token not ready) vs real error
        if (err.response?.status === 401 || err.response?.status === 403) {
          router.replace("/sign-in");
        } else {
          router.replace("/select-role"); // safer fallback than /unauthorized
        }
      }
    };

    init();
  }, [loading, isAuthenticated, user, router, dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-slate-600">Setting up your dashboard...</p>
      </div>
    </div>
  );
}
