"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import api from "@/lib/axios";

export default function LatestResultPage() {
  const router = useRouter();
  const { getToken, isSignedIn } = useFirebaseAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSignedIn) {
      router.replace("/sign-in");
      return;
    }

    const loadLatest = async () => {
      try {
        const token = await getToken({ template: "backend" });
        const res = await api.get("/predict", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const predictions = Array.isArray(res.data) ? res.data : [];
        if (predictions.length === 0) {
          setError("No predictions found. Create one to see your latest result.");
          setLoading(false);
          return;
        }

        const sorted = [...predictions].sort(
          (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        const latest = sorted[0];
        router.replace(`/student/result?id=${latest._id}`);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load latest result.");
        setLoading(false);
      }
    };

    loadLatest();
  }, [isSignedIn, getToken, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading latest result...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center text-slate-600">
      {error || "Redirecting to your latest result..."}
    </div>
  );
}
