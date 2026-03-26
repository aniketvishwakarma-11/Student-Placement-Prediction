import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Student {
  assignmentId: string;
  student: {
    _id: string;
    clerkUserId: string;
    age: number;
    gender: string;
    stream: string;
    hostel: boolean;
    profileCompleted: boolean;
    displayName?: string;
    email?: string;
    collegeEmail?: string;
  };
  latestPrediction: {
    _id: string;
    userId: string;
    predictionScore: number;
    placementProbability: number;
    createdAt: string;
  } | null;
  assignedDate: string;
}

interface StudentDetail {
  student: any;
  predictions: Array<any>;
  resumeProfile: any;
  assignmentInfo: {
    assignedDate: string;
    status: string;
    notes: string;
  };
}

interface MentorStats {
  totalStudents: number;
  likelyToPlaced: number;
  placementRate: number;
  avgPlacementProbability: number;
}

interface MentorState {
  students: Student[];
  selectedStudent: StudentDetail | null;
  stats: MentorStats | null;
  profile: {
    clerkUserId?: string;
    mentorName?: string;
    role?: string;
    status?: string;
    email?: string;
    collegeEmail?: string;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: MentorState = {
  students: [],
  selectedStudent: null,
  stats: null,
  profile: null,
  loading: false,
  error: null,
};

const mentorSlice = createSlice({
  name: "mentor",
  initialState,
  reducers: {
    setStudents: (state, action: PayloadAction<Student[]>) => {
      state.students = action.payload;
    },
    addStudent: (state, action: PayloadAction<Student>) => {
      state.students.push(action.payload);
    },
    removeStudent: (state, action: PayloadAction<string>) => {
      state.students = state.students.filter((s) => s.assignmentId !== action.payload);
    },
    setSelectedStudent: (state, action: PayloadAction<StudentDetail | null>) => {
      state.selectedStudent = action.payload;
    },
    updateStudentFeedback: (state, action: PayloadAction<{ studentId: string; notes: string }>) => {
      if (state.selectedStudent) {
        state.selectedStudent.assignmentInfo.notes = action.payload.notes;
      }
    },
    setStats: (state, action: PayloadAction<MentorStats>) => {
      state.stats = action.payload;
    },
    setProfile: (
      state,
      action: PayloadAction<{
        clerkUserId: string;
        mentorName: string;
        role: string;
        status: string;
        email?: string;
        collegeEmail?: string;
      }>
    ) => {
      state.profile = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    reset: (state) => {
      state.students = [];
      state.selectedStudent = null;
      state.stats = null;
      state.profile = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setStudents,
  addStudent,
  removeStudent,
  setSelectedStudent,
  updateStudentFeedback,
  setStats,
  setProfile,
  setLoading,
  setError,
  reset,
} = mentorSlice.actions;

export default mentorSlice.reducer;
