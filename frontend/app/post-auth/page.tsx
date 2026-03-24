"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/axios";

export default function PostAuth() {
  const router = useRouter();
  const { getToken, isLoaded, isSignedIn } = useAuth(); // 👈 add isLoaded & isSignedIn

  useEffect(() => {
    // ⏳ Wait until Clerk is fully ready
    if (!isLoaded) return;

    // 🚫 Not signed in at all
    if (!isSignedIn) {
      router.replace("/sign-in");
      return;
    }

    const init = async () => {
      try {
        // 🔑 Retry token fetch — sometimes takes a moment after fresh sign-up
        let token = null;
        for (let i = 0; i < 5; i++) {
          token = await getToken({ template: "backend" });
          if (token) break;
          console.log(`[PostAuth] token not ready, retry ${i + 1}...`);
          await new Promise((res) => setTimeout(res, 1000)); // wait 1s
        }

        if (!token) {
          console.error("[PostAuth] Could not get token after retries");
          router.replace("/sign-in");
          return;
        }

        const res = await api.get("/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const { role, profileCompleted } = res.data;
        console.log("[PostAuth] profile data:", { role, profileCompleted });

        if (!role) {
          router.replace("/select-role");
          return;
        }

        if (role === "tpo") {
          router.replace("/tpo/dashboard");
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
  }, [isLoaded, isSignedIn, getToken, router]); // 👈 proper dependencies

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-slate-600">Setting up your dashboard...</p>
      </div>
    </div>
  );
}