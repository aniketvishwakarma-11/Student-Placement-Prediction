"use client";

import { useEffect, useState, KeyboardEvent } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import api from "@/lib/axios";
import {
  setUsers,
  addUser,
  updateUser,
  deleteUser,
  setLoading,
  setError,
  setPagination,
} from "@/redux/slices/adminSlice";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { SkeletonTable } from "@/components/Skeletons";

export default function AdminUsers() {
  const dispatch = useAppDispatch();
  const { getToken } = useFirebaseAuth();
  const { users, loading, pagination } = useAppSelector((state) => state.admin);
  const [error, setLocalError] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [emailQuery, setEmailQuery] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    clerkUserId: "",
    role: "student",
    tpoCode: "",
    mentorName: "",
  });

  const MENTOR_NAMES = [
    "Aniket Vishwakarma",
    "Rashi Tirpude",
    "Sanjana Kamble",
    "Nikhil Thange",
    "Bharat Gogurla",
  ];

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter, emailFilter, pagination.currentPage]);

  const fetchUsers = async () => {
    try {
      dispatch(setLoading(true));
      const token = await getToken();

      const params = new URLSearchParams({
        page: pagination.currentPage.toString(),
        limit: pagination.limit.toString(),
        ...(roleFilter && { role: roleFilter }),
        ...(statusFilter && { status: statusFilter }),
        ...(emailFilter && { search: emailFilter }),
      });

      const response = await api.get(`/admin/accounts?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.data) {
        dispatch(setUsers(response.data.data));
        setLocalError("");
        dispatch(setError(null));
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
      const errorMsg = err.response?.data?.message || "Failed to load users";
      setLocalError(errorMsg);
      dispatch(setError(errorMsg));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleCreateUser = async () => {
    try {
      if (!formData.clerkUserId || !formData.role) {
        alert("Please fill required fields");
        return;
      }

      if (formData.role === "mentor" && !formData.mentorName) {
        alert("Please select a mentor name");
        return;
      }

      const token = await getToken();

      const response = await api.post(
        "/admin/accounts",
        {
          clerkUserId: formData.clerkUserId,
          role: formData.role,
          ...(formData.role === "tpo" && { tpoCode: formData.tpoCode }),
          ...(formData.role === "mentor" && { mentorName: formData.mentorName }),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch(addUser(response.data.data));
      setShowCreateModal(false);
      setFormData({ clerkUserId: "", role: "student", tpoCode: "", mentorName: "" });
      alert("User created successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create user");
    }
  };

  const handleUpdateStatus = async (userId: string, newStatus: "active" | "inactive") => {
    try {
      const token = await getToken();

      const response = await api.put(
        `/admin/accounts/${userId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch(updateUser(response.data.data));
      alert(`User ${newStatus === "active" ? "activated" : "deactivated"} successfully!`);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure? This action cannot be undone.")) return;

    try {
      const token = await getToken();
      await api.delete(`/admin/accounts/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      dispatch(deleteUser(userId));
      alert("User deleted successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete user");
    }
  };

  const getIdentifier = (user: any) => {
    if (user.role === "student") {
      return user.collegeEmail || user.email || user.clerkUserId || "NA";
    }
    if (user.role === "mentor" || user.role === "tpo") {
      return user.email || user.clerkUserId || "NA";
    }
    return user.email || user.clerkUserId || "NA";
  };

  const applyEmailFilter = () => {
    setEmailFilter(emailQuery.trim());
    dispatch(
      setPagination({
        currentPage: 1,
        totalPages: pagination.totalPages,
        total: pagination.total,
      })
    );
  };

  const clearEmailFilter = () => {
    setEmailQuery("");
    setEmailFilter("");
    dispatch(
      setPagination({
        currentPage: 1,
        totalPages: pagination.totalPages,
        total: pagination.total,
      })
    );
  };

  const handleEmailKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      applyEmailFilter();
    }
  };


  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">User Management</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
        >
          + Create User
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-semibold mb-2">Filter by Role</label>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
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
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="mentor">Mentor</option>
            <option value="tpo">TPO</option>
            <option value="admin">Admin</option>
          </select>
        </div>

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
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Search by Email</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={emailQuery}
              onChange={(e) => setEmailQuery(e.target.value)}
              onKeyDown={handleEmailKeyDown}
              placeholder="name@college.edu"
              className="flex-1 p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              onClick={applyEmailFilter}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Search
            </button>
            {emailFilter && (
              <button
                onClick={clearEmailFilter}
                className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="p-6">
            <SkeletonTable rows={5} columns={5} animation="pulse" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-10 text-slate-600">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Identifier</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Created</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: any) => (
                  <tr key={user._id} className="border-b hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-mono">{getIdentifier(user)}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-sm font-semibold capitalize">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded text-sm font-semibold text-white ${
                          user.status === "active" ? "bg-green-600" : "bg-red-600"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 space-x-3">
                      <button
                        onClick={() => handleUpdateStatus(user._id, "active")}
                        className="text-green-600 hover:text-green-800 font-semibold text-sm"
                        disabled={user.status === "active"}
                      >
                        Activate
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(user._id, "inactive")}
                        className="text-orange-600 hover:text-orange-800 font-semibold text-sm"
                        disabled={user.status === "inactive"}
                      >
                        Deactivate
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user._id)}
                        className="text-red-600 hover:text-red-800 font-semibold text-sm"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="mt-6 flex justify-between items-center">
        <p className="text-sm text-slate-600">
          Showing page {pagination.currentPage} of {pagination.totalPages} (Total: {pagination.total} users)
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

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-6">Create New User</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Clerk User ID *</label>
                <input
                  type="text"
                  value={formData.clerkUserId}
                  onChange={(e) =>
                    setFormData({ ...formData, clerkUserId: e.target.value })
                  }
                  placeholder="user_xxx"
                  className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Role *</label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      role: e.target.value,
                      tpoCode: "",
                      mentorName: "",
                    })
                  }
                  className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="student">Student</option>
                  <option value="mentor">Mentor</option>
                  <option value="tpo">TPO</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {formData.role === "mentor" && (
                <div>
                  <label className="block text-sm font-semibold mb-2">Mentor Name *</label>
                  <select
                    value={formData.mentorName}
                    onChange={(e) => setFormData({ ...formData, mentorName: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="">Select Mentor</option>
                    {MENTOR_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formData.role === "tpo" && (
                <div>
                  <label className="block text-sm font-semibold mb-2">TPO Secret Code *</label>
                  <input
                    type="password"
                    value={formData.tpoCode}
                    onChange={(e) => setFormData({ ...formData, tpoCode: e.target.value })}
                    placeholder="TPO code"
                    className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              )}
            </div>

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setFormData({ clerkUserId: "", role: "student", tpoCode: "", mentorName: "" });
                }}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateUser}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Create User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
