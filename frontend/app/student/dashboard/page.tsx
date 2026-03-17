"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useClerk } from "@clerk/nextjs";
import api from "@/lib/axios";
import PredictionHistoryChart from "@/components/PredictionHistoryChart";

type Prediction = {
  _id: string;
  probability: number;
  result: "Placed" | "Not Placed";
  createdAt: string;
};

export default function StudentDashboard() {
  const router = useRouter();
  const { isLoaded, userId, getToken } = useAuth();
  const { signOut } = useClerk();

  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    const loadDashboard = async () => {
      try {
        const token = await getToken({ template: "backend" });

        if (!token) {
          router.replace("/sign-in");
          return;
        }

        /* ============================
           1️⃣ VALIDATE ROLE & PROFILE
        ============================ */
        const profileRes = await api.get("/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const { role, profileCompleted } = profileRes.data;

        if (role !== "student") {
          router.replace("/unauthorized");
          return;
        }

        if (!profileCompleted) {
          router.replace("/student/profile");
          return;
        }

        /* ============================
           2️⃣ FETCH PREDICTIONS
        ============================ */
        const predRes = await api.get("/predict", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPredictions(predRes.data);
      } catch (error) {
        console.error("STUDENT DASHBOARD ERROR:", error);
        router.replace("/unauthorized");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [isLoaded, userId, getToken, router]);

  /* ============================
     LOADING STATE
  ============================ */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading your prediction history...
      </div>
    );
  }

  /* ============================
     EMPTY STATE
  ============================ */
  if (predictions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <div className="max-w-6xl mx-auto">

          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-semibold">
              Student Dashboard
            </h1>

            <button
              onClick={() => signOut(() => router.push("/sign-in"))}
              className="border border-slate-300 text-slate-700 px-5 py-2 rounded-lg hover:bg-slate-100 transition"
            >
              Logout
            </button>
          </div>

          <div className="bg-white rounded-xl shadow p-10 text-center">
            <p className="text-slate-500 mb-4">
              You haven’t made any predictions yet.
            </p>

            <button
              onClick={() => router.push("/student/predict")}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
            >
              Create First Prediction
            </button>
          </div>

        </div>
      </div>
    );
  }

  /* ============================
     CHART DATA
  ============================ */
  const chartData = [...predictions]
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map((p, index) => {
      const d = new Date(p.createdAt);

      return {
        index,
        date: d.toLocaleDateString(),
        time: d.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        probability: Math.round(p.probability * 100),
      };
    });

  /* ============================
     DASHBOARD UI
  ============================ */
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        {/* HEADER — replace existing header div */}
        {/* HEADER */}
        <div className="sticky top-0 z-50 bg-slate-50/95 backdrop-blur border-b mb-6">
          <div className="max-w-6xl mx-auto px-2 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

            <h1 className="text-lg sm:text-2xl font-semibold">
              Student Dashboard
            </h1>

            <div className="flex flex-wrap gap-2 justify-start sm:justify-end">

              <button
                onClick={() => router.push("/student/ats")}
                className="border border-indigo-300 text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg hover:bg-indigo-100 text-xs sm:text-sm"
              >
                ATS Score
              </button>

              <button
                onClick={() => router.push("/student/predict-resume")}
                className="border border-purple-300 text-purple-700 bg-purple-50 px-3 py-2 rounded-lg hover:bg-purple-100 text-xs sm:text-sm"
              >
                Resume Predict
              </button>

              <button
                onClick={() => router.push("/contactUs")}
                className="border border-slate-300 px-3 py-2 rounded-lg hover:bg-slate-100 text-xs sm:text-sm"
              >
                Contact
              </button>

              <button
                onClick={() => router.push("/student/predict")}
                className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 text-xs sm:text-sm"
              >
                New
              </button>

              <button
                onClick={() => signOut(() => router.push("/sign-in"))}
                className="border border-slate-300 px-3 py-2 rounded-lg hover:bg-slate-100 text-xs sm:text-sm"
              >
                Logout
              </button>

            </div>
          </div>
        </div>
        {/* CHART */}
        <div className="bg-white p-6 rounded-xl shadow mb-8">
          <h2 className="text-lg font-semibold mb-4">
            📈 Placement Probability Trend
          </h2>

          <PredictionHistoryChart data={chartData} />
        </div>

        {/* HISTORY */}
        <h2 className="text-xl font-semibold mb-5">
          Previous Predictions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {predictions.map((p) => {
            const percent = Math.round(p.probability * 100);

            return (
              <div
                key={p._id}
                className="border rounded-lg p-4 bg-white"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-500">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </span>

                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${p.result === "Placed"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                      }`}
                  >
                    {p.result}
                  </span>
                </div>

                <p className="text-sm font-medium mb-1">
                  Placement Probability
                </p>

                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${percent >= 60
                      ? "bg-green-500"
                      : "bg-red-500"
                      }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <p className="text-xs text-slate-500 mt-1">
                  {percent}%
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
