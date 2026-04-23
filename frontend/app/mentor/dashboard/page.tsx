"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import api from "@/lib/axios";
import { setStats, setLoading, setError } from "@/redux/slices/mentorSlice";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { SkeletonCard, SkeletonText } from "@/components/Skeletons";

export default function MentorDashboard() {
  const dispatch = useAppDispatch();
  const { getToken } = useFirebaseAuth();
  const { stats, loading } = useAppSelector((state) => state.mentor);
  const [error, setLocalError] = useState("");
  const [students, setStudents] = useState<Array<any>>([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        dispatch(setLoading(true));
        const token = await getToken();

        const response = await api.get("/mentor/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const payload = response.data.data;
        if (payload?.stats) {
          dispatch(setStats(payload.stats));
        }
        if (payload?.students) {
          setStudents(payload.students);
        }
      } catch (err: any) {
        const errorMsg = err.response?.data?.message || "Failed to load dashboard";
        setLocalError(errorMsg);
        dispatch(setError(errorMsg));
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchDashboard();
  }, [dispatch, getToken]);

  if (loading) {
    return (
      <div className="space-y-8">
        <SkeletonText lines={1} className="h-10 w-1/4" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-lg shadow-md space-y-3">
              <SkeletonText lines={1} className="h-4 w-1/2" />
              <SkeletonText lines={1} className="h-8 w-3/4" />
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <SkeletonText lines={1} className="h-6 w-1/4" />
          <SkeletonCard count={3} animation="pulse" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Students Card */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-indigo-600">
          <h3 className="text-slate-600 text-sm font-semibold mb-2">Total Students</h3>
          <p className="text-3xl font-bold text-indigo-600">
            {stats?.totalStudents ?? 0}
          </p>
        </div>

        {/* Likely to be Placed Card */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-600">
          <h3 className="text-slate-600 text-sm font-semibold mb-2">Likely to be Placed</h3>
          <p className="text-3xl font-bold text-green-600">
            {stats?.likelyToPlaced ?? 0}
          </p>
        </div>

        {/* Placement Rate Card */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-600">
          <h3 className="text-slate-600 text-sm font-semibold mb-2">Placement Rate</h3>
          <p className="text-3xl font-bold text-blue-600">
            {stats?.placementRate ? stats.placementRate.toFixed(1) : 0}%
          </p>
        </div>

        {/* Average Placement Probability */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-600">
          <h3 className="text-slate-600 text-sm font-semibold mb-2">Avg Placement Score</h3>
          <p className="text-3xl font-bold text-purple-600">
            {stats?.avgPlacementProbability ?? 0}%
          </p>
        </div>
      </div>

      {/* Students Overview */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Students Overview</h2>
        {students.length === 0 ? (
          <div className="bg-white p-6 rounded-lg shadow-md text-slate-600">No students assigned yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {students.map((s) => (
              <div
                key={s.clerkUserId}
                className="bg-white p-5 rounded-lg shadow-md border border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div>
                  <p className="text-lg font-semibold text-slate-900">{s.name}</p>
                  <p className="text-sm text-slate-500">{s.email}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {s.collegeEmail ? s.collegeEmail : `${s.email} (college email not provided)`}
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto">
                  <Metric label="Placement" value={s.probability} suffix="%" formatter={(v) => (v != null ? (v * 100).toFixed(1) : "N/A")} />
                  <Metric label="Aptitude" value={s.aptitudeScore} suffix="/30" />
                  <Metric label="Machine Test" value={s.machineTestScore} suffix="/10" />
                  <Metric label="Interview" value={s.mockInterviewScore} suffix="/100" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value, suffix, formatter }: { label: string; value: number | null | undefined; suffix?: string; formatter?: (v: number | null | undefined) => string }) {
  const display = formatter ? formatter(value) : value != null ? `${value}${suffix ?? ""}` : "N/A";
  return (
    <div className="bg-slate-50 rounded-lg p-3 text-center border border-slate-100">
      <p className="text-xs uppercase tracking-wide text-slate-500 font-semibold">{label}</p>
      <p className="text-base font-semibold text-slate-900 mt-1">{display}</p>
    </div>
  );
}
