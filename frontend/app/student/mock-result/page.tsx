"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";

interface MockResultRow {
  collegeId: string;
  name?: string;
  branch?: string;
  aptitudeScore?: number;
  machineTestScore?: number;
  mockInterviewScore?: number;
  totalScore?: number;
  probability?: number;
  result?: string;
  status?: string;
  errorMessage?: string;
  mockDate?: string;
}

interface MockHistoryResponse {
  success: boolean;
  data?: MockResultRow[];
}

export default function StudentMockResultPage() {
  const router = useRouter();
  const { isSignedIn, userId, getToken } = useFirebaseAuth();

  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [history, setHistory] = useState<MockResultRow[]>([]);
  const [error, setError] = useState<string>("");

  const rows = useMemo(() =>
    history
      .slice()
      .sort((a, b) => {
        const aDate = a.mockDate ? new Date(a.mockDate).getTime() : 0;
        const bDate = b.mockDate ? new Date(b.mockDate).getTime() : 0;
        return bDate - aDate;
      }),
    [history]
  );

  const formatDate = (value?: string) => {
    if (!value) return "-";
    const d = new Date(value);
    return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" }).format(d);
  };

  useEffect(() => {
    if (!isSignedIn) return;
    if (!userId) {
      router.replace("/sign-in");
      return;
    }
    const load = async () => {
      try {
        const token = await getToken({ template: "backend" });
        const profile = await api.get("/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (profile.data.role !== "student") {
          router.replace("/unauthorized");
          return;
        }
        setRole("student");

        const res = await api.get<MockHistoryResponse>("/mock-results/history", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setHistory(res.data.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load mock result");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isSignedIn, userId, getToken, router]);

  if (!isSignedIn) return null;
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading latest mock result...
      </div>
    );
  }
  if (role !== "student") return null;

  const mostRecentDate = formatDate(rows[0]?.mockDate);
  const firstRow = rows[0];
  const totalRecords = rows.length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header with Gradient Background */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur-xl opacity-10"></div>
          <div className="relative bg-white rounded-3xl shadow-lg p-8 md:p-12 border border-slate-100">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="inline-block mb-3 px-4 py-1 bg-indigo-50 rounded-full border border-indigo-200">
                  <p className="text-xs font-semibold text-indigo-700">📊 Assessment History</p>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">Mock Results</h1>
                <p className="text-slate-500">Complete performance history across all your mock assessments</p>
              </div>
              <button
                onClick={() => router.push("/student/dashboard")}
                className="bg-slate-600 hover:bg-slate-700 text-white px-5 py-2.5 rounded-lg transition font-medium text-sm whitespace-nowrap shadow-md"
              >
                ← Back
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        {rows.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm hover:shadow-md transition">
            <div className="text-5xl mb-3">📋</div>
            <p className="text-slate-700 font-semibold text-lg mb-2">No Mock Results Found</p>
            <p className="text-slate-500">Please contact your TPO if you recently took a mock assessment.</p>
          </div>
        ) : (
          <>
            {/* Student Info Card */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-8 hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-6">
                <div className="text-2xl">👤</div>
                <h2 className="text-lg font-bold text-slate-900">Student Profile</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-2xl p-5">
                  <div className="text-xs font-semibold text-indigo-700 uppercase tracking-wide mb-2">College ID</div>
                  <div className="text-2xl font-bold text-indigo-900">{firstRow?.collegeId || "-"}</div>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-2xl p-5">
                  <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-2">Name</div>
                  <div className="text-2xl font-bold text-emerald-900">{firstRow?.name || "-"}</div>
                </div>
                <div className="bg-gradient-to-br from-violet-50 to-violet-100 border border-violet-200 rounded-2xl p-5">
                  <div className="text-xs font-semibold text-violet-700 uppercase tracking-wide mb-2">Branch</div>
                  <div className="text-2xl font-bold text-violet-900">{firstRow?.branch || "-"}</div>
                </div>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 hover:shadow-md transition">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-600 uppercase tracking-wide">Latest Mock Date</span>
                  <span className="text-2xl">📅</span>
                </div>
                <p className="text-3xl font-bold text-slate-900">{mostRecentDate}</p>
                <p className="text-xs text-slate-500 mt-2">Most recent assessment completed</p>
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 hover:shadow-md transition">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-600 uppercase tracking-wide">Total Assessments</span>
                  <span className="text-2xl">📈</span>
                </div>
                <p className="text-3xl font-bold text-slate-900">{totalRecords}</p>
                <p className="text-xs text-slate-500 mt-2">Completed mock assessments</p>
              </div>
            </div>

            {/* Results Table */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition">
              <div className="p-6 border-b border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span>📊</span> Assessment Results
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full w-full">
                  <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">#</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Aptitude</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Machine Test</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Interview</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Total Score</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Prediction</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {rows.map((row, idx) => (
                      <tr key={`${row.collegeId}-${idx}`} className="hover:bg-gradient-to-r hover:from-indigo-50 hover:to-transparent transition group">
                        <td className="px-6 py-4 text-sm font-medium text-slate-700 bg-slate-50 group-hover:bg-indigo-100">{idx + 1}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{formatDate(row.mockDate)}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-blue-700 bg-blue-50">{row.aptitudeScore ?? "-"}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-green-700 bg-green-50">{row.machineTestScore ?? "-"}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-purple-700 bg-purple-50">{row.mockInterviewScore ?? "-"}</td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-900 bg-amber-50">{row.totalScore ?? "-"}</td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {row.probability ? `${Math.round((row.probability || 0) * 100)}%` : "-"} <span className="text-xs text-slate-500">({row.result || "-"})</span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                            row.status === 'completed' ? 'bg-emerald-100 text-emerald-700 border border-emerald-300' :
                            row.status === 'matched' ? 'bg-blue-100 text-blue-700 border border-blue-300' :
                            row.status === 'unmatched' ? 'bg-orange-100 text-orange-700 border border-orange-300' :
                            row.status === 'needs_profile' ? 'bg-amber-100 text-amber-700 border border-amber-300' :
                            'bg-red-100 text-red-700 border border-red-300'
                          }`}>
                            {row.status === 'completed' && '✓'} {row.status || "-"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.some((r) => r.errorMessage) && (
                <div className="m-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                  ⚠️ Some rows have issues. Please verify entries marked with errors.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-sm font-medium text-slate-900">{value}</div>
    </div>
  );
}
