"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import api from "@/lib/axios";
import {
  setAssignments,
  addAssignment,
  updateAssignment,
  deleteAssignment,
  setLoading,
  setError,
  setPagination,
} from "@/redux/slices/adminSlice";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { SkeletonCard } from "@/components/Skeletons";

export default function AdminMentors() {
  const dispatch = useAppDispatch();
  const { getToken } = useFirebaseAuth();
  const { assignments, loading, pagination } = useAppSelector((state) => state.admin);
  const [error, setLocalError] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [mentorFilter, setMentorFilter] = useState<string>("");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [availableMentors, setAvailableMentors] = useState<any[]>([]);
  const [availableStudents, setAvailableStudents] = useState<any[]>([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(false);
  const [formData, setFormData] = useState({
    mentorId: "",
    studentId: "",
  });

  useEffect(() => {
    fetchAssignments();
  }, [statusFilter, mentorFilter, pagination.currentPage]);

  const fetchAssignments = async () => {
    try {
      dispatch(setLoading(true));
      const token = await getToken();

      const params = new URLSearchParams({
        page: pagination.currentPage.toString(),
        limit: pagination.limit.toString(),
        ...(statusFilter && { status: statusFilter }),
        ...(mentorFilter && { mentorId: mentorFilter }),
      });

      const response = await api.get(`/admin/mentors/assignments?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.data) {
        dispatch(setAssignments(response.data.data));
        if (response.data.pagination) {
          dispatch(
            setPagination({
              currentPage: response.data.pagination.page,
              totalPages: response.data.pagination.pages,
              total: response.data.pagination.total,
            })
          );
        }
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to load assignments";
      setLocalError(errorMsg);
      dispatch(setError(errorMsg));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const fetchDropdownData = async () => {
    try {
      setLoadingDropdowns(true);
      const token = await getToken();

      // Fetch mentors
      const mentorRes = await api.get("/admin/accounts?role=mentor&status=active", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAvailableMentors(mentorRes.data.data || []);

      // Fetch students
      const studentRes = await api.get("/admin/accounts?role=student&status=active", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAvailableStudents(studentRes.data.data || []);
    } catch (err: any) {
      alert("Failed to load mentors/students");
    } finally {
      setLoadingDropdowns(false);
    }
  };

  const handleAssignMentor = async () => {
    try {
      if (!formData.mentorId || !formData.studentId) {
        alert("Please select both mentor and student");
        return;
      }

      const token = await getToken();

      const response = await api.post(
        "/admin/mentors/assign",
        {
          mentorId: formData.mentorId,
          studentId: formData.studentId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch(addAssignment(response.data.data));
      setShowAssignModal(false);
      setFormData({ mentorId: "", studentId: "" });
      alert("Mentor assigned successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to assign mentor");
    }
  };

  const handleUpdateAssignmentStatus = async (
    assignmentId: string,
    newStatus: "pending" | "approved" | "rejected" | "active"
  ) => {
    try {
      const token = await getToken();

      const response = await api.put(
        `/admin/mentors/assignments/${assignmentId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch(updateAssignment(response.data.data));
      alert(`Assignment ${newStatus} successfully!`);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update assignment");
    }
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    if (!confirm("Are you sure? This action cannot be undone.")) return;

    try {
      const token = await getToken();
      await api.delete(`/admin/mentors/assignments/${assignmentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      dispatch(deleteAssignment(assignmentId));
      alert("Assignment deleted successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete assignment");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-blue-100 text-blue-800";
      case "active":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Mentor-Student Assignments</h1>
        <button
          onClick={() => {
            setShowAssignModal(true);
            fetchDropdownData();
          }}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
        >
          + New Assignment
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-semibold mb-2">Filter by Status</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              dispatch(
                setPagination({
                  currentPage: 1,
                  totalPages: pagination.totalPages,
                  total: pagination.total,
                })
              );
            }}
            className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="active">Active</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">Filter by Mentor</label>
          <select
            value={mentorFilter}
            onChange={(e) => {
              setMentorFilter(e.target.value);
              dispatch(
                setPagination({
                  currentPage: 1,
                  totalPages: pagination.totalPages,
                  total: pagination.total,
                })
              );
            }}
            className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">All Mentors</option>
            {Array.from(
              new Map(
                assignments.map((a: any) => [a.mentorId._id, a.mentorId])
              ).values()
            ).map((mentor: any) => (
              <option key={mentor._id} value={mentor._id}>
                {mentor.mentorName || mentor.displayName || mentor.email || mentor.clerkUserId}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mentor Boxes */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            <SkeletonCard count={5} animation="pulse" />
          </div>
        ) : assignments.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg shadow text-slate-600">No assignments found</div>
        ) : (
          Array.from(
            assignments.reduce((map: Map<string, any>, assignment: any) => {
              const key = assignment.mentorId._id;
              if (!map.has(key)) {
                map.set(key, {
                  mentor: assignment.mentorId,
                  students: [],
                });
              }
              map.get(key).students.push(assignment);
              return map;
            }, new Map())
          ).map(([mentorId, group]) => (
            <div key={mentorId} className="bg-white rounded-lg shadow p-5 border border-slate-100">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
                <div>
                  <p className="text-lg font-bold text-slate-900">{group.mentor.mentorName || group.mentor.displayName || "Mentor"}</p>
                  <p className="text-sm text-slate-600">{group.mentor.email || group.mentor.collegeEmail || group.mentor.clerkUserId}</p>
                </div>
                <span className="text-xs text-slate-500">{group.students.length} student(s)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.students.map((assignment: any) => (
                  <div key={assignment._id} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                    <p className="font-semibold text-slate-900">
                      {assignment.studentId.displayName || assignment.studentId.email || assignment.studentId.collegeEmail || assignment.studentId.clerkUserId}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {assignment.studentId.collegeEmail || assignment.studentId.email || assignment.studentId.clerkUserId}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(assignment.status)}`}>
                        {assignment.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(assignment.assignedDate).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="mt-3 space-x-2">
                      {assignment.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleUpdateAssignmentStatus(assignment._id, "approved")}
                            className="text-green-600 hover:text-green-800 font-semibold text-xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdateAssignmentStatus(assignment._id, "rejected")}
                            className="text-red-600 hover:text-red-800 font-semibold text-xs"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {assignment.status === "approved" && (
                        <button
                          onClick={() => handleUpdateAssignmentStatus(assignment._id, "active")}
                          className="text-blue-600 hover:text-blue-800 font-semibold text-xs"
                        >
                          Activate
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteAssignment(assignment._id)}
                        className="text-red-600 hover:text-red-800 font-semibold text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="mt-6 flex justify-between items-center">
        <p className="text-sm text-slate-600">
          Showing page {pagination.currentPage} of {pagination.totalPages} (Total:{" "}
          {pagination.total} assignments)
        </p>
        <div className="space-x-2">
          <button
            disabled={pagination.currentPage === 1}
            onClick={() =>
              dispatch(
                setPagination({
                  currentPage: pagination.currentPage - 1,
                  totalPages: pagination.totalPages,
                  total: pagination.total,
                })
              )
            }
            className="px-4 py-2 bg-slate-300 disabled:opacity-50 rounded-lg"
          >
            Previous
          </button>
          <button
            disabled={pagination.currentPage === pagination.totalPages}
            onClick={() =>
              dispatch(
                setPagination({
                  currentPage: pagination.currentPage + 1,
                  totalPages: pagination.totalPages,
                  total: pagination.total,
                })
              )
            }
            className="px-4 py-2 bg-slate-300 disabled:opacity-50 rounded-lg"
          >
            Next
          </button>
        </div>
      </div>

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-6">Create Assignment</h2>

            {loadingDropdowns ? (
              <p className="text-center">Loading mentors and students...</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Select Mentor *</label>
                  <select
                    value={formData.mentorId}
                    onChange={(e) => setFormData({ ...formData, mentorId: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="">-- Choose Mentor --</option>
                    {availableMentors.map((mentor) => (
                      <option key={mentor._id} value={mentor._id}>
                        {mentor.mentorName} ({mentor.clerkUserId})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Select Student *</label>
                  <select
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="">-- Choose Student --</option>
                    {availableStudents.map((student) => (
                      <option key={student._id} value={student._id}>
                        {student.clerkUserId}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setFormData({ mentorId: "", studentId: "" });
                }}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignMentor}
                disabled={loadingDropdowns}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
