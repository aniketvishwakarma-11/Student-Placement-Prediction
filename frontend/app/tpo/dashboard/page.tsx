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
  PieChart,
  Pie,
  Cell,
} from "recharts";

const VALID_STREAMS = ["CS", "IT", "MECHATRONICS", "AIML", "ECS"];
const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function TPODashboard() {
  const router = useRouter();
  const { isLoaded, userId, getToken } = useAuth();
  const { signOut } = useClerk();

  // State for all BI data
  const [overview, setOverview] = useState<any>(null);
  const [streamData, setStreamData] = useState<any[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<any[]>([]);
  const [genderData, setGenderData] = useState<any[]>([]);
  const [hostelData, setHostelData] = useState<any[]>([]);
  const [academicData, setAcademicData] = useState<any[]>([]);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [backlogsData, setBacklogsData] = useState<any[]>([]);
  const [interviewData, setInterviewData] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Load dashboard data
  const loadDashboard = async (showRefreshLoading = false) => {
    try {
      if (showRefreshLoading) setIsRefreshing(true);
      const token = await getToken({ template: "backend" });

      /* Check role */
      const profileRes = await api.get("/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (profileRes.data.role !== "tpo") {
        router.replace("/unauthorized");
        return;
      }

      setRole("tpo");

      /* Load all 10 BI endpoints in parallel */
      const [o, s, t, d, g, h, ac, at, b, i] = await Promise.all([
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
        api.get("/bi/demographics-gender", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        api.get("/bi/demographics-hostel", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        api.get("/bi/academic-distribution", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        api.get("/bi/attendance-impact", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        api.get("/bi/backlogs-impact", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        api.get("/bi/interview-scores-distribution", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setOverview(o.data);
      
      // Filter and sort stream data
      const filteredStreams = s.data
        .filter((item: any) => VALID_STREAMS.includes(item.stream))
        .sort(
          (a: any, b: any) =>
            VALID_STREAMS.indexOf(a.stream) - VALID_STREAMS.indexOf(b.stream)
        );
      setStreamData(filteredStreams);
      
      setTimeline(t.data);
      setDistribution(d.data);
      setGenderData(g.data);
      setHostelData(h.data);
      setAcademicData(ac.data);
      setAttendanceData(at.data);
      setBacklogsData(b.data);
      setInterviewData(i.data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("TPO DASHBOARD ERROR:", error);
      router.replace("/unauthorized");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isLoaded) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    loadDashboard();
  }, [isLoaded, userId, getToken, router]);

  // Format last updated time
  const formatLastUpdated = () => {
    if (!lastUpdated) return "Never";
    const now = new Date();
    const diff = Math.floor((now.getTime() - lastUpdated.getTime()) / 1000);

    if (diff < 60) return `${diff} secs ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`;
    return `${Math.floor(diff / 3600)} hours ago`;
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading TPO analytics...
      </div>
    );
  }

  // Extra safety
  if (role !== "tpo" || !overview) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
              TPO Analytics Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Last Updated: {formatLastUpdated()}
            </p>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={() => loadDashboard(true)}
              disabled={isRefreshing}
              className="flex-1 md:flex-none bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition disabled:opacity-50 text-sm md:text-base"
            >
              {isRefreshing ? "🔄 Refreshing..." : "🔄 Refresh"}
            </button>

            <button
              onClick={() => router.push("/tpo/companies/list")}
              className="flex-1 md:flex-none bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition text-sm md:text-base"
            >
              🏢 Companies
            </button>

            <button
              onClick={() => signOut(() => router.push("/sign-in"))}
              className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm md:text-base"
            >
              Logout
            </button>
          </div>
        </div>

        {/* OVERVIEW CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <Card title="Total Predictions" value={overview.totalPredictions} />
          <Card title="Placed Students" value={overview.placed} />
          <Card title="Placement Rate" value={`${overview.placementRate}%`} />
        </div>

        {/* CHART 1: STREAM-WISE PLACEMENTS */}
        <Section title="Stream-wise Placements">
          <div className="space-y-4">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={streamData}>
                <XAxis dataKey="stream" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="placed" fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
            <button
              onClick={() => router.push("/tpo/stream-details")}
              className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
            >
              View Stream Details →
            </button>
          </div>
        </Section>

        {/* CHART 2: GENDER DISTRIBUTION (PIE) & CHART 3: TIMELINE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Section title="Gender Distribution">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genderData}
                  dataKey="total"
                  nameKey="gender"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Section>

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
        </div>

        {/* CHART 4: HOSTEL VS NON-HOSTEL & CHART 5: ACADEMIC DISTRIBUTION (CGPA) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Section title="Hostel vs Non-Hostel Placement">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hostelData}>
                <XAxis dataKey="hostel" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="placed" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </Section>

          <Section title="Placement by CGPA Range">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={academicData}>
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip 
                  formatter={(value: any, name: string) => {
                    if (name === "total") return [value, "Total Students"];
                    if (name === "placed") return [value, "Placed"];
                    return [value, name];
                  }}
                />
                <Bar dataKey="total" fill="#f59e0b" name="total" />
              </BarChart>
            </ResponsiveContainer>
          </Section>
        </div>

        {/* CHART 6: ATTENDANCE IMPACT & CHART 7: BACKLOGS IMPACT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Section title="Placement by Attendance">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={attendanceData}>
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="placed" fill="#06b6d4" />
              </BarChart>
            </ResponsiveContainer>
          </Section>

          <Section title="Placement by Backlogs">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={backlogsData}>
                <XAxis dataKey="backlogStatus" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="placed" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </Section>
        </div>

        {/* CHART 8: PROBABILITY DISTRIBUTION */}
        <Section title="Prediction Confidence Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={distribution}>
              <XAxis dataKey="range" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        {/* CHART 9: INTERVIEW SCORES */}
        <Section title="Interview Scores Statistics">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {interviewData.map((score: any) => (
              <div
                key={score.component}
                className="bg-slate-100 rounded-lg p-4"
              >
                <h3 className="font-semibold text-slate-900 mb-3">
                  {score.label}
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-slate-600">Avg Score:</span>
                    <span className="float-right font-semibold">
                      {score.avgScore}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-600">Range:</span>
                    <span className="float-right font-semibold">
                      {score.minScore} - {score.maxScore}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-600">Count:</span>
                    <span className="float-right font-semibold">
                      {score.count}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

/* ============================
   REUSABLE COMPONENTS
============================ */
function Card({ title, value }: any) {
  return (
    <div className="bg-white rounded-xl shadow p-6 hover:shadow-md transition">
      <p className="text-sm font-medium text-slate-600">{title}</p>
      <p className="text-3xl font-semibold text-slate-900 mt-2">{value}</p>
    </div>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">{title}</h2>
      {children}
    </div>
  );
}
