"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useClerk } from "@clerk/nextjs";
import api from "@/lib/axios";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function TPODashboard() {
  const router = useRouter();
  const { isLoaded, userId, getToken } = useAuth();
  const { signOut } = useClerk();

  const [overview, setOverview] = useState<any>(null);
  const [streamData, setStreamData] = useState<any[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    const loadDashboard = async () => {
      try {
        const token = await getToken({ template: "backend" });

        /* ============================
           1️⃣ CHECK ROLE
        ============================ */
        const profileRes = await api.get("/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (profileRes.data.role !== "tpo") {
          router.replace("/unauthorized");
          return;
        }

        setRole("tpo");

        /* ============================
           2️⃣ LOAD BI DATA
        ============================ */
        const [o, s, t, d] = await Promise.all([
          api.get("/bi/overview", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          api.get("/bi/stream-wise", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          api.get("/bi/timeline", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          api.get("/bi/probability-distribution", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setOverview(o.data);
        setStreamData(s.data);
        setTimeline(t.data);
        setDistribution(d.data);
      } catch (error) {
        console.error("TPO DASHBOARD ERROR:", error);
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
        Loading TPO analytics...
      </div>
    );
  }

  /* ============================
     EXTRA SAFETY
  ============================ */
  if (role !== "tpo") return null;

  /* ============================
     DASHBOARD UI
  ============================ */
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold">
            TPO Analytics Dashboard
          </h1>

          <button
            onClick={() => signOut(() => router.push("/sign-in"))}
            className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Logout
          </button>
        </div>

        {/* OVERVIEW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="Total Predictions" value={overview.totalPredictions} />
          <Card title="Placed Students" value={overview.placed} />
          <Card
            title="Placement Rate"
            value={`${overview.placementRate}%`}
          />
        </div>

        {/* STREAM-WISE */}
        <Section title="Stream-wise Placements">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={streamData}>
              <XAxis dataKey="stream" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="placed" fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        {/* TIMELINE */}
        <Section title="Placements Over Time">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeline}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="placed"
                stroke="#16a34a"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </Section>

        {/* DISTRIBUTION */}
        <Section title="Prediction Confidence Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={distribution}>
              <XAxis dataKey="range" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </Section>

      </div>
    </div>
  );
}

/* ============================
   REUSABLE COMPONENTS
============================ */

function Card({ title, value }: { title: string; value: any }) {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <p className="text-slate-500 text-sm">{title}</p>
      <p className="text-2xl font-bold mt-2">{value}</p>
    </div>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );
}
