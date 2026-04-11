"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { SkeletonTable, SkeletonText } from "@/components/Skeletons";

interface MockResultRow {
  _id: string;
  collegeId: string;
  collegeEmail?: string;
  name?: string;
  branch?: string;
  aptitudeScore?: number;
  machineTestScore?: number;
  mockInterviewScore?: number;
  totalScore?: number;
  status: string;
  probability?: number;
  result?: string;
  errorMessage?: string;
  clerkUserId?: string;
}

interface MockBatchResponse {
  success: boolean;
  batch?: {
    _id: string;
    mockDate: string;
    sourceFileName?: string;
    matchedCount?: number;
    unmatchedCount?: number;
    failedCount?: number;
    totalRows?: number;
    status?: string;
    createdAt?: string;
  };
  data?: MockResultRow[];
  summary?: {
    totalRows: number;
    matchedCount: number;
    unmatchedCount: number;
    failedCount: number;
  };
}

const statusColor: Record<string, string> = {
  completed: "text-emerald-700 bg-emerald-50 border-emerald-200",
  matched: "text-blue-700 bg-blue-50 border-blue-200",
  unmatched: "text-orange-700 bg-orange-50 border-orange-200",
  needs_profile: "text-amber-700 bg-amber-50 border-amber-200",
  prediction_failed: "text-red-700 bg-red-50 border-red-200",
};

export default function TPOMockResultsPage() {
  const router = useRouter();
  const { isSignedIn, userId, getToken } = useFirebaseAuth();

  const [role, setRole] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [latest, setLatest] = useState<MockBatchResponse | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mockDate, setMockDate] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const fetchLatest = async () => {
    setLoading(true);
    setError("");
    try {
      const token = await getToken({ template: "backend" });
      const profile = await api.get("/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (profile.data.role !== "tpo") {
        router.replace("/unauthorized");
        return;
      }
      setRole("tpo");

      const res = await api.get<MockBatchResponse>("/mock-results/latest", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLatest(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load mock results");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isSignedIn) return;
    if (!userId) {
      router.replace("/sign-in");
      return;
    }
    fetchLatest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn, userId]);

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV file");
      return;
    }
    setUploading(true);
    setError("");
    setSuccess("");
    try {
      const token = await getToken({ template: "backend" });
      const formData = new FormData();
      formData.append("file", file);
      if (mockDate) formData.append("mockDate", mockDate);

      const res = await api.post<MockBatchResponse>(
        "/mock-results/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess("Upload processed. Fetching latest batch...");
      setFile(null);
      setMockDate("");
      await fetchLatest();
      if (res.data.summary) {
        setSuccess(
          `Processed ${res.data.summary.totalRows} rows: ${res.data.summary.matchedCount} matched, ${res.data.summary.unmatchedCount} unmatched, ${res.data.summary.failedCount} failed`
        );
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const sortedRows = useMemo(() => {
    return (latest?.data || []).slice().sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
  }, [latest]);

  if (!isSignedIn) return null;
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <SkeletonText lines={2} className="h-8 w-1/2" />
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <SkeletonText lines={1} className="h-10 w-full" />
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <SkeletonTable rows={10} columns={6} animation="pulse" />
          </div>
        </div>
      </div>
    );
  }
  if (role !== "tpo") return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Mock Results Upload
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Upload monthly mock CSV and view the latest processed batch.
            </p>
          </div>
          <button
            onClick={() => router.push("/tpo/dashboard")}
            className="bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition text-sm"
          >
            ← Back to Dashboard
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">CSV File</label>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-2 block w-full text-sm text-slate-700"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Mock Date (optional)</label>
              <input
                type="date"
                value={mockDate}
                onChange={(e) => setMockDate(e.target.value)}
                className="mt-2 w-full border border-slate-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 text-sm"
              >
                {uploading ? "Uploading..." : "Upload & Process"}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-md text-sm">
              {success}
            </div>
          )}

          {latest?.batch && (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm text-slate-700">
              <InfoPill label="Mock Date" value={new Date(latest.batch.mockDate).toDateString()} />
              <InfoPill label="Source" value={latest.batch.sourceFileName || "-"} />
              <InfoPill label="Status" value={latest.batch.status || "-"} />
              <InfoPill label="Matched" value={latest.batch.matchedCount?.toString() || "0"} />
              <InfoPill label="Unmatched" value={latest.batch.unmatchedCount?.toString() || "0"} />
              <InfoPill label="Failed" value={latest.batch.failedCount?.toString() || "0"} />
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold text-slate-900">Latest Batch Rows</h2>
            <span className="text-sm text-slate-600">{sortedRows.length} rows</span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-600 border-b">
                  <th className="py-2 pr-4">College ID</th>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Branch</th>
                  <th className="py-2 pr-4">Apt</th>
                  <th className="py-2 pr-4">Machine</th>
                  <th className="py-2 pr-4">Interview</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2 pr-4">Prediction</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedRows.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-6 text-center text-slate-500">
                      No rows found. Upload a CSV to get started.
                    </td>
                  </tr>
                )}
                {sortedRows.map((row) => (
                  <tr key={row._id} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-medium text-slate-900">{row.collegeId}</td>
                    <td className="py-2 pr-4 text-slate-700">{row.name || "-"}</td>
                    <td className="py-2 pr-4 text-slate-700">{row.branch || "-"}</td>
                    <td className="py-2 pr-4 text-slate-700">{row.aptitudeScore ?? "-"}</td>
                    <td className="py-2 pr-4 text-slate-700">{row.machineTestScore ?? "-"}</td>
                    <td className="py-2 pr-4 text-slate-700">{row.mockInterviewScore ?? "-"}</td>
                    <td className="py-2 pr-4 text-slate-900 font-semibold">{row.totalScore ?? "-"}</td>
                    <td className="py-2 pr-4 text-slate-700">{row.probability ? `${Math.round((row.probability || 0) * 100)}% (${row.result || "-"})` : row.result || "-"}</td>
                    <td className="py-2 pr-4">
                      <span
                        className={`inline-block px-2 py-1 rounded border text-xs font-semibold ${statusColor[row.status] || "bg-slate-50 border-slate-200 text-slate-700"}`}
                      >
                        {row.status.replace(/_/g, " ")}
                      </span>
                      {row.errorMessage && (
                        <div className="text-xs text-red-600 mt-1">{row.errorMessage}</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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
