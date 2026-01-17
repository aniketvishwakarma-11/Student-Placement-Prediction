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

        console.log("TOKEN:", token);

        const res = await api.get("/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("PROFILE RES:", res.data);

        const { role, profileCompleted } = res.data;

        if (!role) {
          router.replace("/select-role");
        } else if (role === "student") {
          router.replace(
            profileCompleted
              ? "/student/dashboard"
              : "/student/profile"
          );
        } else if (role === "tpo") {
          router.replace("/tpo/dashboard");
        }
      } catch (err) {
        console.error("POST-AUTH ERROR:", err);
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
