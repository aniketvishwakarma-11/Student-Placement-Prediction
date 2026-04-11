"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/axios";
import PredictionHistoryChart from "@/components/PredictionHistoryChart";
import { useNotifications } from "@/hooks/useNotifications";
import {
  SkeletonCard,
  SkeletonChart,
  SkeletonText,
} from "@/components/Skeletons";

type Prediction = {
  _id: string;
  probability: number;
  result: "Placed" | "Not Placed";
  createdAt: string;
};

type Company = {
  _id: string;
  name: string;
  visitDate: string;
  salary: number | null;
};

export default function StudentDashboard() {
  const router = useRouter();
  const { isSignedIn, userId, getToken } = useFirebaseAuth();
  const { notifications } = useNotifications();

  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [opportunities, setOpportunities] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [opportunitiesLoading, setOpportunitiesLoading] = useState(false);
  const [showMockBanner, setShowMockBanner] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await fetch('/api/auth/logout', { method: 'POST' });
      localStorage.removeItem('firebaseToken');
      router.push('/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  useEffect(() => {
    if (!isSignedIn) {
      router.replace("/sign-in");
      return;
    }

    const loadDashboard = async () => {
      try {
        const token = await getToken();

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
        setChartLoading(true);
        const predRes = await api.get("/predict", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPredictions(predRes.data);
        setChartLoading(false);

        /* ============================
           3️⃣ FETCH ELIGIBLE OPPORTUNITIES
        ============================ */
        setOpportunitiesLoading(true);
        try {
          const oppRes = await api.get("/company/eligible/list", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          // Sort by visit date and take first 3
          const sorted = oppRes.data
            .sort(
              (a: any, b: any) =>
                new Date(a.visitDate).getTime() -
                new Date(b.visitDate).getTime()
            )
            .slice(0, 3);

          setOpportunities(sorted);
        } catch (error) {
          console.warn("Failed to fetch opportunities:", error);
          setOpportunities([]);
        } finally {
          setOpportunitiesLoading(false);
        }

        // Notifications already handled by useNotifications hook (initial load)
      } catch (error) {
        console.error("STUDENT DASHBOARD ERROR:", error);
        router.replace("/unauthorized");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [isSignedIn, userId, getToken, router]);

  // Only show mock notification banner once per batch/notification id
  useEffect(() => {
    const latestMockNotif = notifications.find((n) => n.type === "mock_result_published" && !n.read);
    if (!latestMockNotif) {
      setShowMockBanner(false);
      return;
    }

    const storageKey = `mock-banner-dismissed-${latestMockNotif._id || latestMockNotif.id || latestMockNotif.createdAt}`;
    const alreadyDismissed = typeof window !== "undefined" && localStorage.getItem(storageKey);
    setShowMockBanner(!alreadyDismissed);
  }, [notifications]);

  /* ============================
     LOADING STATE
  ============================ */
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <SkeletonText lines={1} className="h-10 w-1/3" />

          <div className="bg-white p-6 rounded-xl shadow">
            <SkeletonText lines={1} className="mb-4 h-5 w-1/4" />
            <SkeletonChart height="h-80" animation="shimmer" showLegend={false} />
          </div>

          <SkeletonCard count={3} animation="pulse" />
        </div>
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

          <h1 className="text-3xl font-semibold mb-8">
            Student Dashboard
          </h1>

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
        date: d.toLocaleDateString('en-GB'),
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

        {/* TITLE */}
        <h1 className="text-3xl font-semibold mb-8">Student Dashboard</h1>
        {/* CHART */}
        <div className="bg-white p-6 rounded-xl shadow mb-8">
          <h2 className="text-lg font-semibold mb-4">
            📈 Placement Probability Trend
          </h2>

          {chartLoading ? (
            <SkeletonChart animation="shimmer" showLegend={false} />
          ) : (
            <PredictionHistoryChart data={chartData} />
          )}
        </div>

        {/* ✨ OPPORTUNITIES BANNER */}
        {opportunitiesLoading ? (
          <div className="mb-8">
            <SkeletonCard count={1} animation="pulse" />
          </div>
        ) : (
          opportunities.length > 0 && (
            <div className="mb-8 bg-linear-to-r from-emerald-50 to-green-50 border-2 border-emerald-300 rounded-xl p-6 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-emerald-900 mb-2">
                    🎯 {opportunities.length} Upcoming Opportunit{opportunities.length !== 1 ? "ies" : "y"} Match Your Profile!
                  </h2>

                  <p className="text-sm text-emerald-800">
                    Check out companies that are visiting and looking for students like you.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {opportunities.map((opp) => (
                      <div
                        key={opp._id}
                        className="inline-flex items-center gap-1 bg-white px-3 py-1 rounded-full border border-emerald-200 text-xs text-emerald-700 font-medium"
                      >
                        <span>{opp.name}</span>
                        {opp.salary && <span className="text-emerald-600">• ₹{opp.salary}LPA</span>}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => router.push("/student/opportunities")}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition font-medium text-sm whitespace-nowrap"
                >
                  View All →
                </button>
              </div>
            </div>
          )
        )}

        {/* 🔔 Notifications banner (mock results) */}
        {showMockBanner && (
          <div className="mb-6 bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-xl p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm font-medium">New mock result available. Check your latest result.</div>
              <div className="flex gap-2">
                <button
                  onClick={() => router.push("/student/result/latest")}
                  className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-indigo-700"
                >
                  View Latest Result
                </button>
                <button
                  onClick={() => {
                    const latestMockNotif = notifications.find((n) => n.type === "mock_result_published" && !n.read);
                    if (latestMockNotif) {
                      const storageKey = `mock-banner-dismissed-${latestMockNotif._id || latestMockNotif.id || latestMockNotif.createdAt}`;
                      if (typeof window !== "undefined") localStorage.setItem(storageKey, "1");
                    }
                    setShowMockBanner(false);
                  }}
                  className="text-sm text-indigo-700 px-3 py-2 rounded-lg hover:bg-indigo-100"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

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
                    {new Date(p.createdAt).toLocaleDateString('en-GB')}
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
