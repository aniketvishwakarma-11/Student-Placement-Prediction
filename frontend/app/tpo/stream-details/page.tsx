"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/axios";
import jsPDF from "jspdf";
import Papa from "papaparse";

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

function ChartTooltip({
  active,
  payload,
  label,
  viewMode,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  viewMode: "count" | "percentage";
}) {
  if (!active || !payload?.length) return null;

  const data = payload[0]?.payload;
  if (!data) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-lg">
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      {viewMode === "count" ? (
        <p className="mt-2 text-sm text-slate-700">Students: {data.total}</p>
      ) : (
        <p className="mt-2 text-sm text-slate-700">
          Placement Rate: {data.placementRate}%
        </p>
      )}
    </div>
  );
}

function formatOptionalScore(value: number | null | undefined, digits = 1) {
  if (value === null || value === undefined || value <= 0) return "N.A";
  return value.toFixed(digits);
}

export default function StreamDetails() {
  const router = useRouter();
  const { isSignedIn, userId, getToken } = useFirebaseAuth();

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

  const [selectedStream, setSelectedStream] = useState<string>(VALID_STREAMS[0]);
  const [streamData, setStreamData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"count" | "percentage">("percentage");
  const [exporting, setExporting] = useState(false);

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
    if (!isSignedIn) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    const checkRole = async () => {
      try {
        const token = await getToken();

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
  }, [isSignedIn, userId, getToken, router]);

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

  // ===================== EXPORT FUNCTIONS =====================
  const exportToCSV = () => {
    try {
      setExporting(true);
      const csvData = [
        // Metrics
        ["Stream Details Report", selectedStream],
        ["Generated on", new Date().toLocaleDateString('en-GB')],
        [],
        ["STREAM METRICS"],
        ["Total Students", streamMetrics.totalStudents],
        ["Total Predictions", streamMetrics.totalPredictions],
        ["Predicted Placed", streamMetrics.placedPredictions],
        ["Placement Rate (%)", streamMetrics.placementRate],
        ["Average CGPA", streamMetrics.avgCgpa],
        [],
        ["INTERVIEW PERFORMANCE"],
        ["Avg Aptitude Score", interviewPerformance.avgAptitude, "/ 30"],
        ["Avg Machine Test", interviewPerformance.avgMachineTest, "/ 20"],
        ["Avg Mock Interview", interviewPerformance.avgMockInterview, "/ 100"],
        [],
        ["ACADEMIC DISTRIBUTION"],
        ["CGPA Range", "Total", "Placed", "Placement Rate (%)"],
        ...academicDistribution.map((item: any) => [
          item.range,
          item.total,
          item.placed,
          item.placementRate,
        ]),
        [],
        ["ATTENDANCE DISTRIBUTION"],
        ["Attendance Range", "Total", "Placed", "Placement Rate (%)"],
        ...attendanceDistribution.map((item: any) => [
          item.range,
          item.total,
          item.placed,
          item.placementRate,
        ]),
        [],
        ["BACKLOGS IMPACT"],
        ["Status", "Total", "Placed", "Placement Rate (%)"],
        ...backlogsImpact.map((item: any) => [
          item.status,
          item.total,
          item.placed,
          item.placementRate,
        ]),
        [],
        ["RISK ANALYSIS"],
        ["At-Risk Predictions", riskAnalysis.atRiskCount],
        ["At-Risk Placed", riskAnalysis.atRiskPlaced],
        ["At-Risk Placement Rate (%)", riskAnalysis.atRiskPlacementRate],
        [],
        ["TOP 10 PERFORMERS"],
        ["Student", "CGPA", "Aptitude", "Machine Test", "Mock Interview", "Attendance (%)", "Composite Score", "Placement Chance", "Probability (%)"],
        ...topPerformers.map((student: any) => [
          student.studentName,
          student.cgpa?.toFixed(2) || "N/A",
          student.aptitudeScore?.toFixed(1) || "—",
          student.machineTestScore?.toFixed(1) || "—",
          student.mockInterviewScore?.toFixed(1) || "—",
          student.attendance?.toFixed(0) || "—",
          student.compositeScore?.toFixed(2),
          student.placementChances,
          student.probability,
        ]),
      ];

      const csv = Papa.unparse(csvData);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `stream-details-${selectedStream}-${new Date().getTime()}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("CSV export error:", error);
      alert("Failed to export CSV");
    } finally {
      setExporting(false);
    }
  };

  const exportToPDF = async () => {
    try {
      setExporting(true);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      let yPosition = 20;
      const pageHeight = 297;
      const margin = 15;
      const maxWidth = 180;
      const lineHeight = 7;

      // Helper function to add text with word wrap
      const addWrappedText = (text: string, fontSize: number, fontStyle: string = "normal") => {
        pdf.setFontSize(fontSize);
        if (fontStyle === "bold") {
          pdf.setFont(undefined, "bold");
        } else {
          pdf.setFont(undefined, "normal");
        }
        
        const lines = pdf.splitTextToSize(text, maxWidth);
        lines.forEach((line: string) => {
          if (yPosition > pageHeight - margin) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(line, margin, yPosition);
          yPosition += lineHeight;
        });
      };

      // Title Page
      addWrappedText(`Stream Details Report - ${selectedStream}`, 18, "bold");
      yPosition += 5;
      addWrappedText(`Generated on: ${new Date().toLocaleString()}`, 11);
      yPosition += 10;

      // Stream Metrics
      addWrappedText("STREAM METRICS", 14, "bold");
      yPosition += 3;
      addWrappedText(`Total Students: ${streamMetrics.totalStudents}`, 10);
      addWrappedText(`Total Predictions: ${streamMetrics.totalPredictions}`, 10);
      addWrappedText(`Predicted Placed: ${streamMetrics.placedPredictions}`, 10);
      addWrappedText(`Placement Rate: ${streamMetrics.placementRate}%`, 10);
      addWrappedText(`Average CGPA: ${streamMetrics.avgCgpa}`, 10);
      yPosition += 5;

      // Interview Performance
      addWrappedText("INTERVIEW PERFORMANCE", 14, "bold");
      yPosition += 3;
      addWrappedText(`Avg Aptitude Score: ${interviewPerformance.avgAptitude} / 30`, 10);
      addWrappedText(`Avg Machine Test: ${interviewPerformance.avgMachineTest} / 20`, 10);
      addWrappedText(`Avg Mock Interview: ${interviewPerformance.avgMockInterview} / 100`, 10);
      yPosition += 5;

      // Academic Distribution
      addWrappedText("ACADEMIC DISTRIBUTION (CGPA Ranges)", 14, "bold");
      yPosition += 3;
      academicDistribution.forEach((item: any) => {
        addWrappedText(
          `${item.range}: ${item.total} students, ${item.placed} placed (${item.placementRate}%)`,
          10
        );
      });
      yPosition += 5;

      // Attendance Distribution
      addWrappedText("ATTENDANCE IMPACT", 14, "bold");
      yPosition += 3;
      attendanceDistribution.forEach((item: any) => {
        addWrappedText(
          `${item.range}: ${item.total} students, ${item.placed} placed (${item.placementRate}%)`,
          10
        );
      });
      yPosition += 5;

      // Backlogs Impact
      addWrappedText("BACKLOGS IMPACT", 14, "bold");
      yPosition += 3;
      backlogsImpact.forEach((item: any) => {
        addWrappedText(
          `${item.status}: ${item.total} students, ${item.placed} placed (${item.placementRate}%)`,
          10
        );
      });
      yPosition += 5;

      // Risk Analysis
      addWrappedText("RISK ANALYSIS", 14, "bold");
      yPosition += 3;
      addWrappedText(`At-Risk Predictions: ${riskAnalysis.atRiskCount}`, 10);
      addWrappedText(`At-Risk Placed: ${riskAnalysis.atRiskPlaced}`, 10);
      addWrappedText(`At-Risk Placement Rate: ${riskAnalysis.atRiskPlacementRate}%`, 10);
      yPosition += 5;

      // Top Performers
      addWrappedText("TOP 10 PERFORMERS", 14, "bold");
      yPosition += 3;
      topPerformers.forEach((student: any, idx: number) => {
        addWrappedText(
          `${idx + 1}. ${student.studentName} - CGPA: ${student.cgpa?.toFixed(2)}, Composite: ${student.compositeScore?.toFixed(2)}, Prediction: ${student.placementChances}`,
          9
        );
      });

      pdf.save(`stream-details-${selectedStream}-${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error("PDF export error:", error);
      alert("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-slate-900">
              Stream Details
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              Deep-dive analytics & performance insights
            </p>
          </div>

          <div className="flex gap-3 w-full md:w-auto flex-wrap">
            <button
              onClick={exportToCSV}
              disabled={exporting}
              className="flex-1 md:flex-none bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition text-sm md:text-base"
            >
              {exporting ? "⏳ Exporting..." : "📥 Export CSV"}
            </button>

            <button
              onClick={exportToPDF}
              disabled={exporting}
              className="flex-1 md:flex-none bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-400 transition text-sm md:text-base"
            >
              {exporting ? "⏳ Exporting..." : "📄 Export PDF"}
            </button>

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
        <div className="bg-white rounded-lg shadow p-6 md:p-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Select Stream
          </h2>
          <div className="flex flex-wrap gap-3">
            {VALID_STREAMS.map((stream) => (
              <button
                key={stream}
                onClick={() => loadStreamDetails(stream)}
                className={`px-4 md:px-6 py-2 md:py-3 rounded-lg whitespace-nowrap text-sm transition ${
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
        <div className="bg-white rounded-lg shadow p-6 md:p-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm md:text-base font-medium text-slate-700">Chart View Mode</p>
            <div className="flex gap-3">
              <button
                onClick={() => setViewMode("count")}
                className={`px-4 md:px-6 py-2 md:py-3 rounded-lg text-xs md:text-sm font-medium transition ${
                  viewMode === "count"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                Absolute Count
              </button>
              <button
                onClick={() => setViewMode("percentage")}
                className={`px-4 md:px-6 py-2 md:py-3 rounded-lg text-xs md:text-sm font-medium transition ${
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

        {/* EXPORTED CONTENT - PDF/CSV */}
        <div className="space-y-6 md:space-y-8">

        {/* METRICS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5 lg:gap-6">
          <Card title="Total Students" value={streamMetrics.totalStudents} />
          <Card title="Total Predictions" value={streamMetrics.totalPredictions} />
          <Card title="Predicted Placed" value={streamMetrics.placedPredictions} />
          <Card
            title="Placement Rate"
            value={`${streamMetrics.placementRate}%`}
          />
          <Card title="Average CGPA" value={streamMetrics.avgCgpa} />
        </div>

        {/* INTERVIEW PERFORMANCE SECTION */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
          <MetricCard
            title="Avg Aptitude Score"
            value={interviewPerformance.avgAptitude}
            unit="/ 30"
            icon="📝"
            count={interviewPerformance.countAptitude}
            subtitle="(from predictions)"
          />
          <MetricCard
            title="Avg Machine Test"
            value={interviewPerformance.avgMachineTest}
            unit="/ 20"
            icon="💻"
            count={interviewPerformance.countMachineTest}
            subtitle="(from predictions)"
          />
          <MetricCard
            title="Avg Mock Interview"
            value={interviewPerformance.avgMockInterview}
            unit="/ 100"
            icon="🎤"
            count={interviewPerformance.countMockInterview}
            subtitle="(from predictions)"
          />
        </div>

        {/* RISK ANALYSIS */}
        <Section title="Risk Analysis">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
            <div className="bg-red-50 rounded-lg p-5 md:p-6 border border-red-200 min-h-28">
              <p className="text-sm md:text-base text-red-600 font-medium mb-3">
                At-Risk Predictions
              </p>
              <p className="text-3xl md:text-4xl font-bold text-red-700 mb-2">
                {riskAnalysis.atRiskCount}
              </p>
              <p className="text-xs md:text-sm text-red-600">
                out of {riskAnalysis.totalPredictions} predictions
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-5 md:p-6 border border-green-200 min-h-28">
              <p className="text-sm md:text-base text-green-600 font-medium mb-3">
                At-Risk Predicted Placed
              </p>
              <p className="text-3xl md:text-4xl font-bold text-green-700 mb-2">
                {riskAnalysis.atRiskPlaced}
              </p>
              <p className="text-xs md:text-sm text-green-600">
                {riskAnalysis.atRiskPlacementRate}% prediction rate
              </p>
            </div>
            <div className="bg-blue-50 rounded-lg p-5 md:p-6 border border-blue-200 min-h-28 flex flex-col justify-center">
              <p className="text-sm md:text-base text-blue-600 font-medium mb-3">
                Risk Indicators:
              </p>
              <ul className="text-xs md:text-sm text-blue-700 space-y-2">
                <li>• Attendance &lt;75%</li>
                <li>• History of backlogs</li>
                <li>• Interview scores &lt;50</li>
              </ul>
            </div>
          </div>
        </Section>

        {/* CHARTS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5 lg:gap-6">
          {/* Academic Distribution */}
          <Section title={`Academic Distribution (CGPA Ranges) - ${viewMode === "count" ? "Count" : "Placement Rate %"}`}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getChartData(academicDistribution, "total", "placementRate")}>
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip content={<ChartTooltip viewMode={viewMode} />} />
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
                <Tooltip content={<ChartTooltip viewMode={viewMode} />} />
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
              <Tooltip content={<ChartTooltip viewMode={viewMode} />} />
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
                        {formatOptionalScore(student.aptitudeScore)}
                      </td>
                      <td className="text-right px-4 py-3 text-slate-700">
                        {formatOptionalScore(student.machineTestScore)}
                      </td>
                      <td className="text-right px-4 py-3 text-slate-700">
                        {formatOptionalScore(student.mockInterviewScore)}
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
            Composite Score = (Normalized CGPA % x 0.6) + (Average Normalized Interview Score % x 0.4)
          </p>
        </Section>
        </div>
        {/* END OF EXPORTED CONTENT */}
      </div>
    </div>
  );
}

// ===============================
// REUSABLE COMPONENTS
// ===============================

function Card({ title, value }: any) {
  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition border-l-4 border-indigo-600 px-4 py-5 md:px-5 md:py-5 min-h-[128px] flex flex-col justify-between">
      <p className="text-sm md:text-base font-medium text-slate-600">{title}</p>
      <p className="text-3xl md:text-[2rem] font-bold text-slate-900 mt-3">{value}</p>
    </div>
  );
}

function MetricCard({ title, value, unit, icon, count, subtitle }: any) {
  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition border-l-4 border-indigo-600 px-4 py-4 md:px-5 md:py-5 min-h-[148px] flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-3">
        <p className="text-sm md:text-base font-medium text-slate-600 flex-1">{title}</p>
        <span className="text-xl shrink-0">{icon}</span>
      </div>
      <p className="text-2xl md:text-[2rem] font-bold text-slate-900">
        {value || 0}
        <span className="text-sm text-slate-500 ml-2">{unit}</span>
      </p>
      <p className="text-sm text-slate-500 mt-3">
        Based on {count} predictions
      </p>
      {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="bg-white rounded-lg shadow p-6 md:p-8">
      <h2 className="text-lg md:text-xl font-semibold text-slate-900 mb-6">{title}</h2>
      {children}
    </div>
  );
}
