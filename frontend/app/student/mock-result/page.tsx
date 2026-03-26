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

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">Mock Results History</h1>
            <p className="text-sm text-slate-600">All your uploaded mock scores and placement predictions.</p>
          </div>
          <button
            onClick={() => router.push("/student/dashboard")}
            className="bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition text-sm"
          >
            ← Back to Dashboard
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md text-sm">{error}</div>
        )}

        {rows.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-6 text-slate-600">
            No mock result found. Please contact TPO if you recently took a mock.
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3 text-sm text-slate-700">
              <InfoPill label="Most Recent Mock" value={mostRecentDate} />
              <InfoPill label="Records" value={rows.length.toString()} />
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-[1100px] w-full table-auto text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2 text-left whitespace-nowrap">#</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Date</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">College ID</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Name</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Branch</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Aptitude</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Machine</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Interview</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Total</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Prediction</th>
                    <th className="px-3 py-2 text-left whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr key={`${row.collegeId}-${idx}`} className="border-t border-slate-200">
                      <td className="px-3 py-2 text-slate-700 align-top">{idx + 1}</td>
                      <td className="px-3 py-2 text-slate-700 align-top whitespace-nowrap">{formatDate(row.mockDate)}</td>
                      <td className="px-3 py-2 font-medium text-slate-900 break-words align-top max-w-[140px]">{row.collegeId}</td>
                      <td className="px-3 py-2 text-slate-700 break-words whitespace-normal align-top max-w-[180px]">{row.name || "-"}</td>
                      <td className="px-3 py-2 text-slate-700 break-words align-top max-w-[120px]">{row.branch || "-"}</td>
                      <td className="px-3 py-2 text-slate-700 align-top">{row.aptitudeScore ?? "-"}</td>
                      <td className="px-3 py-2 text-slate-700 align-top">{row.machineTestScore ?? "-"}</td>
                      <td className="px-3 py-2 text-slate-700 align-top">{row.mockInterviewScore ?? "-"}</td>
                      <td className="px-3 py-2 text-slate-900 font-semibold align-top">{row.totalScore ?? "-"}</td>
                      <td className="px-3 py-2 text-slate-700 break-words whitespace-normal align-top max-w-[170px]">{row.probability ? `${Math.round((row.probability || 0) * 100)}% (${row.result || "-"})` : row.result || "-"}</td>
                      <td className="px-3 py-2 align-top min-w-[120px]">
                        <span className="inline-flex max-w-full rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700 whitespace-nowrap">
                          {row.status || "-"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.some((r) => r.errorMessage) && (
              <div className="text-sm text-red-600">Some rows have issues. Please verify entries marked with errors.</div>
            )}
          </div>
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
