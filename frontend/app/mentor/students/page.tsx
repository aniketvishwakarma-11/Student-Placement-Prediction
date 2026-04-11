"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import api from "@/lib/axios";
import { setStudents, setLoading, setError } from "@/redux/slices/mentorSlice";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import Link from "next/link";
import { SkeletonCard, SkeletonText } from "@/components/Skeletons";

export default function MentorStudents() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { getToken, isLoaded, isSignedIn } = useFirebaseAuth();
  const { students, loading } = useAppSelector((state) => state.mentor);
  const [error, setLocalError] = useState("");
  const [filterTerm, setFilterTerm] = useState("");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const fetchStudents = async () => {
      try {
        dispatch(setLoading(true));
        const token = await getToken();

        const response = await api.get("/mentor/students", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.data) {
          dispatch(setStudents(response.data.data));
        }
      } catch (err: any) {
        const errorMsg = err.response?.data?.message || "Failed to load students";
        setLocalError(errorMsg);
        dispatch(setError(errorMsg));
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchStudents();
    // Only rerun when auth state is ready to avoid request storms
  }, [dispatch, getToken, isLoaded, isSignedIn]);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonText lines={1} className="h-10 w-1/4" />
        <SkeletonText lines={1} className="h-10 w-full sm:w-96" />
        <div className="space-y-4">
          <SkeletonCard count={5} animation="pulse" />
        </div>
      </div>
    );
  }

  const filteredStudents = students.filter((item) => {
    const term = filterTerm.trim().toLowerCase();
    if (!term) return true;
    const name = (item.student.displayName || "").toLowerCase();
    const collegeEmail = (item.student.collegeEmail || "").toLowerCase();
    const email = (item.student.email || "").toLowerCase();
    return name.includes(term) || collegeEmail.includes(term) || email.includes(term);
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Students</h1>

      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:gap-4">
        <input
          type="text"
          value={filterTerm}
          onChange={(e) => setFilterTerm(e.target.value)}
          placeholder="Search by name or email"
          className="w-full sm:w-96 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {filterTerm && (
          <button
            onClick={() => setFilterTerm("")}
            className="mt-3 sm:mt-0 text-sm text-indigo-600 hover:text-indigo-700"
          >
            Clear
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {filteredStudents.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 p-8 rounded-lg text-center text-slate-600">
          <p className="text-lg">No students found</p>
          <p className="text-sm mt-2">Try a different search or clear the filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredStudents.map((item) => (
            <div
              key={item.assignmentId}
              className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {item.student.displayName || item.student.collegeEmail || item.student.email || item.student.clerkUserId}
                  </h3>
                  {item.student.collegeEmail || item.student.email ? (
                    <p className="text-sm text-slate-500">
                      College Email: {item.student.collegeEmail || item.student.email}
                    </p>
                  ) : null}
                  <p className="text-sm text-slate-500 mt-1">
                    Stream: {item.student.stream} | Gender: {item.student.gender}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Assigned: {new Date(item.assignedDate).toLocaleDateString()}
                  </p>
                </div>
                <Link
                  href={`/mentor/students/${item.student._id}`}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  View Details
                </Link>
              </div>

              {/* Prediction Info */}
              {item.latestPrediction ? (
                <div className="mt-4 p-3 bg-indigo-50 rounded-lg">
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold">Latest Prediction:</span> Score{" "}
                    <span className="text-indigo-600 font-bold">
                      {item.latestPrediction.predictionScore ?? "N/A"}
                    </span>{" "}
                    | Placement Probability:{" "}
                    <span
                      className={`font-bold ${
                        (item.latestPrediction.placementProbability ?? 0) >= 0.5
                          ? "text-green-600"
                          : "text-orange-600"
                      }`}
                    >
                      {item.latestPrediction.placementProbability !== undefined
                        ? (item.latestPrediction.placementProbability * 100).toFixed(1) + "%"
                        : "N/A"}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(item.latestPrediction.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ) : (
                <div className="mt-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
                  No prediction data yet
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
