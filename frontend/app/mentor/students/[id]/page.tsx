"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import api from "@/lib/axios";
import { setSelectedStudent, setLoading, setError, updateStudentFeedback } from "@/redux/slices/mentorSlice";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";

export default function StudentDetail() {
  const params = useParams();
  const studentId = params.id as string;
  const dispatch = useAppDispatch();
  const { getToken } = useFirebaseAuth();
  const { selectedStudent, loading } = useAppSelector((state) => state.mentor);
  const [error, setLocalError] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        dispatch(setLoading(true));
        const token = await getToken();

        const response = await api.get(`/mentor/students/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.data) {
          dispatch(setSelectedStudent(response.data.data));
          setNotes(response.data.data.assignmentInfo?.notes || "");
        }
      } catch (err: any) {
        const errorMsg = err.response?.data?.message || "Failed to load student details";
        setLocalError(errorMsg);
        dispatch(setError(errorMsg));
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchStudent();
  }, [studentId, dispatch, getToken]);

  const handleSaveNotes = async () => {
    try {
      setSaving(true);
      const token = await getToken({ template: "backend" });

      await api.post(
        `/mentor/students/${studentId}/feedback`,
        { notes },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch(updateStudentFeedback({ studentId, notes }));
      alert("Feedback saved successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to save feedback");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-10">Loading student details...</div>;
  }

  if (!selectedStudent) {
    return <div className="text-center py-10 text-red-600">Student not found</div>;
  }

  const { student, predictions, resumeProfile, assignmentInfo } = selectedStudent;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Student Details</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Profile Card */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">📋 Basic Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500 font-semibold">NAME / EMAIL</p>
                <p className="text-lg font-semibold mt-1">
                  {student.displayName || student.collegeEmail || student.email || student.clerkUserId}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">GENDER</p>
                <p className="text-lg font-semibold mt-1">{student.gender}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">STREAM</p>
                <p className="text-lg font-semibold mt-1">{student.stream}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">HOSTEL</p>
                <p className="text-lg font-semibold mt-1">{student.hostel ? "Yes" : "No"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">AGE</p>
                <p className="text-lg font-semibold mt-1">{student.age || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">PROFILE</p>
                <p className="text-lg font-semibold mt-1">
                  {student.profileCompleted ? "✅ Complete" : "❌ Incomplete"}
                </p>
              </div>
            </div>
          </div>

          {/* Prediction History */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">📊 Prediction History</h2>
            {predictions && predictions.length > 0 ? (
              <div className="space-y-3">
                {predictions.map((pred: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-900">
                          Score: {pred.predictionScore ?? "N/A"}
                        </p>
                          <p className="text-sm text-slate-600 mt-1">
                            Placement Probability: {pred.placementProbability !== undefined && pred.placementProbability !== null
                              ? (pred.placementProbability * 100).toFixed(1) + "%"
                              : "N/A"}
                          </p>
                          <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-slate-600">
                            <div className="bg-white rounded-md px-2 py-1 border border-slate-200">
                              <p className="font-semibold text-slate-800">Aptitude</p>
                              <p>{pred.aptitudeScore !== undefined && pred.aptitudeScore !== null ? `${pred.aptitudeScore}/30` : "N/A"}</p>
                            </div>
                            <div className="bg-white rounded-md px-2 py-1 border border-slate-200">
                              <p className="font-semibold text-slate-800">Machine Test</p>
                              <p>{pred.machineTestScore !== undefined && pred.machineTestScore !== null ? `${pred.machineTestScore}/10` : "N/A"}</p>
                            </div>
                            <div className="bg-white rounded-md px-2 py-1 border border-slate-200">
                              <p className="font-semibold text-slate-800">Interview</p>
                              <p>{pred.mockInterviewScore !== undefined && pred.mockInterviewScore !== null ? `${pred.mockInterviewScore}/100` : "N/A"}</p>
                            </div>
                          </div>
                      </div>
                      <p className="text-xs text-slate-500">
                        {new Date(pred.createdAt).toLocaleDateString('en-GB', {
                          weekday: 'short',
                          day: '2-digit',
                          month: '2-digit',
                          year: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-600">No predictions yet</p>
            )}
          </div>

          {/* Resume Profile */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">📄 Resume Profile</h2>
            {resumeProfile ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 font-semibold">ATS SCORE</p>
                  <p className="text-3xl font-bold text-indigo-600 mt-2">
                    {resumeProfile.score !== undefined && resumeProfile.score !== null
                      ? `${resumeProfile.score}%`
                      : "Not available"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-600">No resume profile available yet.</div>
            )}
          </div>
        </div>

        {/* Sidebar - Feedback & Notes */}
        <div className="lg:col-span-1 space-y-6">
          {/* Assignment Info */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-bold mb-4">📌 Assignment Info</h3>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-semibold">Status:</span>{" "}
                <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded">
                  {assignmentInfo.status}
                </span>
              </p>
              <p>
                <span className="font-semibold">Assigned:</span>{" "}
                {new Date(assignmentInfo.assignedDate).toLocaleDateString('en-GB', {
                  weekday: 'short',
                  day: '2-digit',
                  month: '2-digit',
                  year: '2-digit',
                })}
              </p>
            </div>
          </div>

          {/* Feedback/Notes */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-bold mb-4">💬 Feedback & Notes</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add your feedback or notes about this student..."
              className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={6}
            />
            <button
              onClick={handleSaveNotes}
              disabled={saving}
              className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700 disable:opacity-50 text-white py-2 rounded-lg transition-colors"
            >
              {saving ? "Saving..." : "Save Feedback"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
