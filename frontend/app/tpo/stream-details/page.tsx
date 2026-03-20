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
  Cell,
} from "recharts";

const VALID_STREAMS = ["CS", "IT", "MECHATRONICS", "AIML", "ECS"];
const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function StreamDetails() {
  const router = useRouter();
  const { isLoaded, userId, getToken } = useAuth();
  const { signOut } = useClerk();

  const [selectedStream, setSelectedStream] = useState<string>(VALID_STREAMS[0]);
  const [streamData, setStreamData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"count" | "percentage">("percentage");

  // Load stream details
  const loadStreamDetails = async (stream: string) => {
    try {
      setSelectedStream(stream);
      const token = await getToken({ template: "backend" });

      const res = await api.get(`/bi/stream-details/${stream}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setStreamData(res.data);
    } catch (error) {
      console.error("STREAM DETAILS ERROR:", error);
    }
  };

  useEffect(() => {
    if (!isLoaded) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    const checkRole = async () => {
      try {
        const token = await getToken({ template: "backend" });

        const profileRes = await api.get("/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (profileRes.data.role !== "tpo") {
          router.replace("/unauthorized");
          return;
        }

        setRole("tpo");
        await loadStreamDetails(VALID_STREAMS[0]);
      } catch (error) {
        console.error("ROLE CHECK ERROR:", error);
        router.replace("/unauthorized");
      } finally {
        setLoading(false);
      }
    };

    checkRole();
  }, [isLoaded, userId, getToken, router]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading stream details...
      </div>
    );
  }

  // Extra safety
  if (role !== "tpo" || !streamData) return null;

  const {
    streamMetrics,
    interviewPerformance,
    topPerformers,
    riskAnalysis,
    academicDistribution,
    attendanceDistribution,
    backlogsImpact,
  } = streamData;

  // Helper to format data based on view mode
  const getFieldValue = (data: any, countField: string, rateField: string) => {
    return viewMode === "count" ? data[countField] : data[rateField];
  };

  const getChartData = (data: any[], countField: string, rateField: string) => {
    if (!data) return [];
    return data.map((item) => ({
      ...item,
      displayValue: viewMode === "count" ? item[countField] : item[rateField],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Stream Details
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Deep-dive analytics & performance insights
            </p>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={() => router.back()}
              className="flex-1 md:flex-none bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition text-sm md:text-base"
            >
              ← Back to Dashboard
            </button>

            <button
              onClick={() => signOut(() => router.push("/sign-in"))}
              className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm md:text-base"
            >
              Logout
            </button>
          </div>
        </div>

        {/* STREAM SELECTOR */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Select Stream
          </h2>
          <div className="flex flex-wrap gap-2">
            {VALID_STREAMS.map((stream) => (
              <button
                key={stream}
                onClick={() => loadStreamDetails(stream)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition ${
                  selectedStream === stream
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                {stream}
              </button>
            ))}
          </div>
        </div>

        {/* VIEW TOGGLE */}
        <div className="bg-white rounded-xl shadow p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-700">Chart View Mode</p>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("count")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  viewMode === "count"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                Absolute Count
              </button>
              <button
                onClick={() => setViewMode("percentage")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  viewMode === "percentage"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                Percentage (%)
              </button>
            </div>
          </div>
        </div>

        {/* METRICS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
          <Card title="Total Students" value={streamMetrics.total} />
          <Card title="Placed Students" value={streamMetrics.placed} />
          <Card
            title="Placement Rate"
            value={`${streamMetrics.placementRate}%`}
          />
          <Card title="Average CGPA" value={streamMetrics.avgCgpa} />
        </div>

        {/* INTERVIEW PERFORMANCE SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <MetricCard
            title="Avg Aptitude Score"
            value={interviewPerformance.avgAptitude}
            unit="/ 30"
            icon="📝"
            count={interviewPerformance.countAptitude}
          />
          <MetricCard
            title="Avg Machine Test"
            value={interviewPerformance.avgMachineTest}
            unit="/ 20"
            icon="💻"
            count={interviewPerformance.countMachineTest}
          />
          <MetricCard
            title="Avg Mock Interview"
            value={interviewPerformance.avgMockInterview}
            unit="/ 100"
            icon="🎤"
            count={interviewPerformance.countMockInterview}
          />
        </div>

        {/* RISK ANALYSIS */}
        <Section title="Risk Analysis">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
              <p className="text-sm text-red-600 font-medium mb-2">
                At-Risk Students
              </p>
              <p className="text-3xl font-bold text-red-700 mb-1">
                {riskAnalysis.atRiskCount}
              </p>
              <p className="text-xs text-red-600">
                out of {riskAnalysis.totalStudents} students
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-sm text-green-600 font-medium mb-2">
                At-Risk Placed
              </p>
              <p className="text-3xl font-bold text-green-700 mb-1">
                {riskAnalysis.atRiskPlaced}
              </p>
              <p className="text-xs text-green-600">
                {riskAnalysis.atRiskPlacementRate}% placement rate
              </p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-blue-600 font-medium mb-2">
                Risk Indicators:
              </p>
              <ul className="text-xs text-blue-700 space-y-1">
                <li>• Attendance &lt;75%</li>
                <li>• History of backlogs</li>
                <li>• Interview scores &lt;50</li>
              </ul>
            </div>
          </div>
        </Section>

        {/* CHARTS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Academic Distribution */}
          <Section title={`Academic Distribution (CGPA Ranges) - ${viewMode === "count" ? "Count" : "Placement Rate %"}`}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getChartData(academicDistribution, "total", "placementRate")}>
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip 
                  formatter={(value: any) => [
                    viewMode === "count" ? value : `${value}%`,
                    viewMode === "count" ? "Students" : "Placement Rate"
                  ]}
                />
                <Bar dataKey="displayValue" fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
          </Section>

          {/* Attendance Distribution */}
          <Section title={`Attendance Impact - ${viewMode === "count" ? "Count" : "Placement Rate %"}`}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getChartData(attendanceDistribution, "total", "placementRate")}>
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip 
                  formatter={(value: any) => [
                    viewMode === "count" ? value : `${value}%`,
                    viewMode === "count" ? "Students" : "Placement Rate"
                  ]}
                />
                <Bar dataKey="displayValue" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </Section>
        </div>

        {/* BACKLOGS IMPACT */}
        <Section title={`Backlogs Impact - ${viewMode === "count" ? "Count" : "Placement Rate %"}`}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getChartData(backlogsImpact, "total", "placementRate")}>
              <XAxis dataKey="status" />
              <YAxis />
              <Tooltip 
                formatter={(value: any) => [
                  viewMode === "count" ? value : `${value}%`,
                  viewMode === "count" ? "Students" : "Placement Rate"
                ]}
              />
              <Bar dataKey="displayValue" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        {/* TOP PERFORMERS TABLE */}
        <Section title="Top 10 Performers (by Composite Score)">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 border-b border-slate-300">
                <tr>
                  <th className="text-left px-4 py-2 font-semibold">
                    Student Name
                  </th>
                  <th className="text-right px-4 py-2 font-semibold">CGPA</th>
                  <th className="text-right px-4 py-2 font-semibold">
                    Aptitude
                  </th>
                  <th className="text-right px-4 py-2 font-semibold">
                    Machine Test
                  </th>
                  <th className="text-right px-4 py-2 font-semibold">
                    Mock Interview
                  </th>
                  <th className="text-center px-4 py-2 font-semibold">
                    Attendance
                  </th>
                  <th className="text-right px-4 py-2 font-semibold">
                    Composite Score
                  </th>
                  <th className="text-center px-4 py-2 font-semibold">
                    Prediction
                  </th>
                </tr>
              </thead>
              <tbody>
                {topPerformers && topPerformers.length > 0 ? (
                  topPerformers.map((student: any, idx: number) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-200 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 text-slate-700 font-medium">
                        {student.studentName}
                      </td>
                      <td className="text-right px-4 py-3 text-slate-700 font-semibold">
                        {student.cgpa?.toFixed(2) || "N/A"}
                      </td>
                      <td className="text-right px-4 py-3 text-slate-700">
                        {student.aptitudeScore?.toFixed(1) || "—"}
                      </td>
                      <td className="text-right px-4 py-3 text-slate-700">
                        {student.machineTestScore?.toFixed(1) || "—"}
                      </td>
                      <td className="text-right px-4 py-3 text-slate-700">
                        {student.mockInterviewScore?.toFixed(1) || "—"}
                      </td>
                      <td className="text-center px-4 py-3 text-slate-700">
                        {student.attendance?.toFixed(0)}%
                      </td>
                      <td className="text-right px-4 py-3 font-semibold text-indigo-600">
                        {student.compositeScore?.toFixed(2)}
                      </td>
                      <td className="text-center px-4 py-3">
                        <div className="flex flex-col items-center gap-1">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              student.placementChances === "High Chances"
                                ? "bg-green-100 text-green-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {student.placementChances}
                          </span>
                          <span className="text-xs text-slate-500">
                            {student.probability}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="px-4 py-6 text-center text-slate-500">
                      No performance data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Composite Score = (CGPA × 0.6) + (Average Interview Scores × 0.4)
          </p>
        </Section>
      </div>
    </div>
  );
}

// ===============================
// REUSABLE COMPONENTS
// ===============================

function Card({ title, value }: any) {
  return (
    <div className="bg-white rounded-xl shadow p-6 hover:shadow-md transition">
      <p className="text-sm font-medium text-slate-600">{title}</p>
      <p className="text-3xl font-semibold text-slate-900 mt-2">{value}</p>
    </div>
  );
}

function MetricCard({ title, value, unit, icon, count }: any) {
  return (
    <div className="bg-white rounded-xl shadow p-6 hover:shadow-md transition border-l-4 border-indigo-600">
      <div className="flex items-start justify-between mb-2">
        <p className="text-sm font-medium text-slate-600">{title}</p>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-slate-900">
        {value || 0}
        <span className="text-sm text-slate-500 ml-1">{unit}</span>
      </p>
      <p className="text-xs text-slate-500 mt-2">
        Based on {count} students
      </p>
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
