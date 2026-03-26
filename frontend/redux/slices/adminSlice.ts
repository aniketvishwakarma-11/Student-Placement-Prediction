import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface User {
  _id: string;
  clerkUserId: string;
  role: "student" | "mentor" | "tpo" | "admin";
  status: "active" | "inactive";
  mentorName?: string;
  displayName?: string;
  email?: string;
  collegeEmail?: string;
  profileCompleted?: boolean;
  createdAt?: string;
}

interface Assignment {
  _id: string;
  mentorId: {
    _id: string;
    clerkUserId: string;
    mentorName: string;
  };
  studentId: {
    _id: string;
    clerkUserId: string;
  };
  status: "pending" | "approved" | "rejected" | "active";
  assignedDate: string;
  approvalDate?: string;
}

interface Analytics {
  usersByRole: Array<{ _id: string; count: number }>;
  usersByStatus: Array<{ _id: string; count: number }>;
  assignmentStats: Array<{ _id: string; count: number }>;
  summary: {
    activeMentors: number;
    activeStudents: number;
    activeAssignments: number;
    totalUsers: number;
  };
}

interface AdminState {
  users: User[];
  assignments: Assignment[];
  analytics: Analytics | null;
  currentUser: User | null;
  loading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    limit: number;
    total: number;
  };
}

const initialState: AdminState = {
  users: [],
  assignments: [],
  analytics: null,
  currentUser: null,
  loading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 0,
    limit: 50,
    total: 0,
  },
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    setUsers: (state, action: PayloadAction<User[]>) => {
      state.users = action.payload;
    },
    addUser: (state, action: PayloadAction<User>) => {
      state.users.unshift(action.payload);
    },
    updateUser: (state, action: PayloadAction<User>) => {
      const index = state.users.findIndex((u) => u._id === action.payload._id);
      if (index !== -1) {
        state.users[index] = action.payload;
      }
    },
    deleteUser: (state, action: PayloadAction<string>) => {
      state.users = state.users.filter((u) => u._id !== action.payload);
    },
    setAssignments: (state, action: PayloadAction<Assignment[]>) => {
      state.assignments = action.payload;
    },
    addAssignment: (state, action: PayloadAction<Assignment>) => {
      state.assignments.unshift(action.payload);
    },
    updateAssignment: (state, action: PayloadAction<Assignment>) => {
      const index = state.assignments.findIndex((a) => a._id === action.payload._id);
      if (index !== -1) {
        state.assignments[index] = action.payload;
      }
    },
    deleteAssignment: (state, action: PayloadAction<string>) => {
      state.assignments = state.assignments.filter((a) => a._id !== action.payload);
    },
    setAnalytics: (state, action: PayloadAction<Analytics>) => {
      state.analytics = action.payload;
    },
    setCurrentUser: (state, action: PayloadAction<User | null>) => {
      state.currentUser = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setPagination: (
      state,
      action: PayloadAction<{ currentPage: number; totalPages: number; total: number }>
    ) => {
      state.pagination = {
        ...state.pagination,
        ...action.payload,
      };
    },
    reset: (state) => {
      state.users = [];
      state.assignments = [];
      state.analytics = null;
      state.currentUser = null;
      state.loading = false;
      state.error = null;
      state.pagination = initialState.pagination;
    },
  },
});

export const {
  setUsers,
  addUser,
  updateUser,
  deleteUser,
  setAssignments,
  addAssignment,
  updateAssignment,
  deleteAssignment,
  setAnalytics,
  setCurrentUser,
  setLoading,
  setError,
  setPagination,
  reset,
} = adminSlice.actions;

export default adminSlice.reducer;
