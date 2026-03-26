import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  isAuthenticated: boolean;
  user: {
    clerkUserId?: string;
    role?: "student" | "mentor" | "tpo" | "admin" | null;
    mentorName?: string | null;
    status?: "active" | "inactive" | null;
    profileCompleted?: boolean;
  };
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: {
    clerkUserId: undefined,
    role: null,
    mentorName: null,
    status: null,
    profileCompleted: false,
  },
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<any>) => {
      state.user = { ...state.user, ...action.payload };
      state.isAuthenticated = !!action.payload.clerkUserId;
    },
    setRole: (state, action: PayloadAction<"student" | "mentor" | "tpo" | "admin">) => {
      state.user.role = action.payload;
    },
    setMentorName: (state, action: PayloadAction<string | null>) => {
      state.user.mentorName = action.payload;
    },
    setStatus: (state, action: PayloadAction<"active" | "inactive">) => {
      state.user.status = action.payload;
    },
    setProfileCompleted: (state, action: PayloadAction<boolean>) => {
      state.user.profileCompleted = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = initialState.user;
      state.error = null;
    },
  },
});

export const {
  setUser,
  setRole,
  setMentorName,
  setStatus,
  setProfileCompleted,
  setLoading,
  setError,
  logout,
} = authSlice.actions;

export default authSlice.reducer;
