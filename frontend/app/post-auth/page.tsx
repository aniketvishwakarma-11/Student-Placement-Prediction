"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/axios";

export default function PostAuth() {
  const router = useRouter();
  const { getToken } = useAuth();

  useEffect(() => {
    const init = async () => {
      try {
        const token = await getToken({ template: "backend" });

        const res = await api.get("/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const { role, profileCompleted } = res.data;

        console.log("[PostAuth] profile data:", { role, profileCompleted });

        // ❌ No role assigned yet
        if (!role) {
          router.replace("/select-role");
          return;
        }

        // 🧑‍💼 TPO FLOW
        if (role === "tpo") {
          router.replace("/tpo/dashboard");
          return;
        }

        // 🎓 STUDENT FLOW
        if (role === "student") {
          // Step 1: Profile must be explicitly true
          if (!profileCompleted) {
            console.log("[PostAuth] profile not completed → /student/profile");
            router.replace("/student/profile");
            return;
          }

          // Step 2: Resume must exist and have real content
          try {
            const resumeRes = await api.get("/resume/me", {
              headers: { Authorization: `Bearer ${token}` },
            });

            const resume = resumeRes.data;
            console.log("[PostAuth] resume data:", resume);

            // Check resume has meaningful fields, not just _id/clerkUserId
            const IGNORED_KEYS = new Set(["_id", "clerkUserId", "__v", "createdAt", "updatedAt"]);
            const meaningfulKeys = Object.keys(resume).filter(
              (k) => !IGNORED_KEYS.has(k) && resume[k] !== null && resume[k] !== ""
            );

            console.log("[PostAuth] meaningful resume keys:", meaningfulKeys);

            if (meaningfulKeys.length > 0) {
              router.replace("/student/dashboard");
            } else {
              console.log("[PostAuth] resume empty → /student/profile");
              router.replace("/student/profile");
            }
          } catch (err: any) {
            console.log("[PostAuth] resume error:", err.response?.status, err.message);
            if (err.response?.status === 404) {
              router.replace("/student/profile");
              return;
            }
            router.replace("/unauthorized");
          }

          return;
        }

        // 🚫 Unknown role
        router.replace("/unauthorized");
      } catch (err) {
        console.error("[PostAuth] FATAL ERROR:", err);
        router.replace("/unauthorized");
      }
    };

    init();
  }, [getToken, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-slate-600">Setting up your dashboard...</p>
      </div>
    </div>
  );
}