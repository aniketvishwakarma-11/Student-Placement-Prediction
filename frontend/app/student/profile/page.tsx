"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import api from "@/lib/axios";
import { SkeletonCard, SkeletonText } from "@/components/Skeletons";

interface Mentor {
  clerkUserId: string;
  mentorName?: string;
  email?: string;
}

export default function StudentProfile() {
  const router = useRouter();
  const { getToken } = useFirebaseAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // 👨‍🏫 Mentor selection
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [selectedMentor, setSelectedMentor] = useState("");
  const [mentorsLoading, setMentorsLoading] = useState(false);
  const [currentMentor, setCurrentMentor] = useState<Mentor | null>(null);

  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [stream, setStream] = useState("");
  const [hostel, setHostel] = useState(false);
  const [collegeEmail, setCollegeEmail] = useState("");

  const [error, setError] = useState("");
  const [collegeEmailError, setCollegeEmailError] = useState("");

  const [sscMarks, setSscMarks] = useState("");
  const [hscMarks, setHscMarks] = useState("");
  const [diplomaMarks, setDiplomaMarks] = useState("");
  const [isDiplomaStudent, setIsDiplomaStudent] = useState(false);

  const [sscError, setSscError] = useState("");
  const [hscError, setHscError] = useState("");
  const [diplomaError, setDiplomaError] = useState("");

  // 🎓 New profile data fields
  const [cgpa, setCgpa] = useState("");
  const [attendance, setAttendance] = useState("");
  const [internships, setInternships] = useState("");
  const [historyOfBacklogs, setHistoryOfBacklogs] = useState("");

  const [cgpaError, setCgpaError] = useState("");
  const [attendanceError, setAttendanceError] = useState("");
  const [internshipsError, setInternshipsError] = useState("");
  const [backlogsError, setBacklogsError] = useState("");

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  // ✅ Track what steps are done
  const [profileSaved, setProfileSaved] = useState(false);

  const visibleMentors = mentors.filter(
    (mentor) => typeof mentor.mentorName === "string" && mentor.mentorName.trim().length > 0
  );
  const [resumeUploaded, setResumeUploaded] = useState(false);

  // ✅ FIX: Track initialization to prevent multiple calls
  const [initialized, setInitialized] = useState(false);

  // Fetch mentors
  const fetchMentors = async (token: string) => {
    try {
      setMentorsLoading(true);
      const res = await api.get("/profile/mentors/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.data) {
        setMentors(res.data.data);
      }
    } catch (err) {
      console.error("[Profile] Failed to fetch mentors:", err);
    } finally {
      setMentorsLoading(false);
    }
  };

  // Fetch current mentor
  const fetchCurrentMentor = async (token: string) => {
    try {
      const res = await api.get("/profile/mentor/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.data) {
        setCurrentMentor(res.data.data);
        setSelectedMentor(res.data.data.clerkUserId);
      }
    } catch (err) {
      console.error("[Profile] Failed to fetch current mentor:", err);
    }
  };

  // Handle mentor selection
  const handleMentorSelect = async (mentorId: string) => {
    try {
      setSelectedMentor(mentorId);
      const token = await getToken();
      await api.post(
        "/profile/mentor/select",
        { mentorId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      // Refresh current mentor
      await fetchCurrentMentor(token);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to select mentor");
      setSelectedMentor(currentMentor?.clerkUserId || "");
    }
  };

  useEffect(() => {
    // ✅ FIXED: Prevent multiple concurrent initializations
    if (initialized) return;

    const init = async () => {
      try {
        const token = await getToken();

        const res = await api.get("/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.role !== "student") {
          router.replace("/unauthorized");
          return;
        }

        // Fetch mentors and current mentor
        await fetchMentors(token);
        await fetchCurrentMentor(token);

        // ✅ FIXED: Pre-populate existing data - properly handle 0 values
        // Use !== undefined check instead of falsy check so 0 is treated as valid
        if (res.data.age) setAge(String(res.data.age));
        if (res.data.gender) setGender(res.data.gender);
        if (res.data.stream) setStream(res.data.stream);
        if (res.data.hostel !== undefined) setHostel(res.data.hostel);
        if (res.data.collegeEmail) setCollegeEmail(res.data.collegeEmail);
        if (res.data.isDiplomaStudent !== undefined) setIsDiplomaStudent(res.data.isDiplomaStudent);
        if (res.data.sscMarks) setSscMarks(String(res.data.sscMarks));
        if (res.data.hscMarks) setHscMarks(String(res.data.hscMarks));
        if (res.data.diplomaMarks) setDiplomaMarks(String(res.data.diplomaMarks));
        // ✅ FIXED: Handle numeric fields that can be 0
        if (res.data.cgpa !== undefined && res.data.cgpa !== null) setCgpa(String(res.data.cgpa));
        if (res.data.attendance !== undefined && res.data.attendance !== null) setAttendance(String(res.data.attendance));
        if (res.data.internships !== undefined && res.data.internships !== null) setInternships(String(res.data.internships));
        if (res.data.historyOfBacklogs !== undefined && res.data.historyOfBacklogs !== null) setHistoryOfBacklogs(String(res.data.historyOfBacklogs));

        setLoading(false);
        setInitialized(true); // ✅ Mark as initialized
      } catch (err) {
        console.error("[Profile] Load error:", err);
        router.replace("/unauthorized");
      }
    };

    init();
  }, []); // ✅ FIXED: Empty dependency array - runs only once on mount

  const handleResumeUpload = async () => {
    try {
      if (!resumeFile) {
        setError("Please select a resume file");
        return;
      }

      setUploadingResume(true);
      setError("");

      const token = await getToken();

      const formData = new FormData();
      formData.append("file", resumeFile);  // ✅ fixed: was "resume", backend expects "file"

      await api.post("/resume/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setResumeUploaded(true);
      setError("");
      alert("Resume uploaded & analyzed successfully! Click Save & Continue.");
    } catch (err) {
      console.error(err);
      setError("Resume upload failed. Please try again.");
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmit = async () => {
    try {
      // ✅ Validate all fields before saving
      if (!age || !gender || !stream) {
        setError("Please fill in all required fields.");
        return;
      }

      if (!collegeEmail) {
        setError("Please enter your college email.");
        return;
      }

      if (collegeEmailError) {
        setError("Please enter a valid college email ending with @pvppcoe.ac.in");
        return;
      }

      if (!sscMarks || (isDiplomaStudent ? !diplomaMarks : !hscMarks)) {
        setError("Please enter all academic marks.");
        return;
      }

      // ✅ FIXED: Properly validate numeric fields - 0 is a valid value
      // Use !== "" check instead of falsy check
      if (cgpa === "" || attendance === "" || internships === "" || historyOfBacklogs === "") {
        setError("Please fill in all profile data fields (CGPA, Attendance, Internships, Backlogs).");
        return;
      }

      if (sscError || hscError || diplomaError || cgpaError || attendanceError || internshipsError || backlogsError) {
        setError("Please fix validation errors before saving.");
        return;
      }

      // ✅ REMOVED: resume upload requirement

      setSaving(true);
      setError("");

      const token = await getToken();

      const profileData = {
        age: Number(age),
        gender,
        stream,
        hostel,
        collegeEmail,
        sscMarks: Number(sscMarks),
        hscMarks: isDiplomaStudent ? undefined : Number(hscMarks),
        diplomaMarks: isDiplomaStudent ? Number(diplomaMarks) : undefined,
        isDiplomaStudent,
        cgpa: Number(cgpa),
        attendance: Number(attendance),
        internships: Number(internships),
        historyOfBacklogs: Number(historyOfBacklogs),
      };

      // ✅ Try POST first (creation), fallback to PUT if already exists
      let response;
      try {
        response = await api.post("/profile", profileData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (postErr: any) {
        // If profile already exists, POST might fail - try PUT instead
        if (postErr.response?.status === 400 || postErr.response?.status === 422) {
          console.log("[Profile] POST failed, attempting PUT...");
          response = await api.put("/profile", profileData, {
            headers: { Authorization: `Bearer ${token}` },
          });
        } else {
          throw postErr;
        }
      }

      // ✅ Verify what was actually saved by re-fetching
      const verifyRes = await api.get("/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("[Profile] Saved data verified:", {
        internships: verifyRes.data.internships,
        cgpa: verifyRes.data.cgpa,
        attendance: verifyRes.data.attendance,
        historyOfBacklogs: verifyRes.data.historyOfBacklogs,
      });

      // ✅ Update UI to reflect saved state
      if (verifyRes.data.cgpa !== undefined && verifyRes.data.cgpa !== null) {
        setCgpa(String(verifyRes.data.cgpa));
      }
      if (verifyRes.data.attendance !== undefined && verifyRes.data.attendance !== null) {
        setAttendance(String(verifyRes.data.attendance));
      }
      if (verifyRes.data.internships !== undefined && verifyRes.data.internships !== null) {
        setInternships(String(verifyRes.data.internships));
      }
      if (verifyRes.data.historyOfBacklogs !== undefined && verifyRes.data.historyOfBacklogs !== null) {
        setHistoryOfBacklogs(String(verifyRes.data.historyOfBacklogs));
      }

      router.replace("/student/dashboard");
    } catch (err: any) {
      console.error("[Profile] Save error:", err);
      // ✅ IMPROVED: Display backend validation errors
      const errorMsg = err.response?.data?.errors
        ? Object.entries(err.response.data.errors)
            .map(([field, msg]) => `${field}: ${msg}`)
            .join(", ")
        : err.response?.data?.message || "Failed to save profile. Please try again.";
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-w-2xl space-y-6">
          <SkeletonText lines={2} className="h-8 w-1/2 mb-8" />
          <SkeletonCard count={1} animation="pulse" />
          <SkeletonText lines={1} className="h-12 w-full" />
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonText key={i} lines={1} className="h-10 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-w-2xl">
        <h1 className="text-2xl font-semibold mb-2">Complete Your Profile</h1>
        <p className="text-slate-500 mb-8">
          This information is required for accurate prediction.
        </p>

        {/* ✅ Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          <div className={`flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full ${profileSaved ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
            {profileSaved ? "✓" : "1"} Profile Details
          </div>
          <div className="h-px w-6 bg-slate-300" />
          <div className={`flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full ${resumeUploaded ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
            {resumeUploaded ? "✓" : "2"} Resume Upload
          </div>
        </div>

        {/* 👨‍🏫 Mentor Selection */}
        <div className="mb-8 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Select Your Mentor</label>
          {mentorsLoading ? (
            <p className="text-sm text-slate-600">Loading mentors...</p>
          ) : visibleMentors.length === 0 ? (
            <p className="text-sm text-slate-600">No mentors available</p>
          ) : (
            <select
              value={selectedMentor}
              onChange={(e) => handleMentorSelect(e.target.value)}
              className="w-full border border-indigo-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="">-- Choose a mentor --</option>
              {visibleMentors.map((mentor) => (
                <option key={mentor.clerkUserId} value={mentor.clerkUserId}>
                  {mentor.mentorName}
                </option>
              ))}
            </select>
          )}
          {currentMentor && (
            <p className="text-sm text-green-600 mt-2">✓ Selected: {currentMentor.mentorName}</p>
          )}
        </div>

        {/* Personal Details — hide if profile already saved */}
        {!profileSaved && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                <select value={age} onChange={(e) => setAge(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select Age</option>
                  {Array.from({ length: 28 }, (_, i) => 18 + i).map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stream</label>
                <select value={stream} onChange={(e) => setStream(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select Stream</option>
                  <option value="CS">CS</option>
                  <option value="IT">IT</option>
                  <option value="MECHATRONICS">MECHATRONICS</option>
                  <option value="AIML">AIML</option>
                  <option value="ECS">ECS</option>
                </select>
              </div>

              <div className="flex items-center gap-3 mt-7">
                <input type="checkbox" checked={hostel} onChange={(e) => setHostel(e.target.checked)} className="h-4 w-4" />
                <label className="text-sm text-slate-700">Hostel Student</label>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-slate-700 mb-1">College Email</label>
              <input
                type="email"
                value={collegeEmail}
                onChange={(e) => {
                  setCollegeEmail(e.target.value);
                  const email = e.target.value;
                  if (email && !email.endsWith("@pvppcoe.ac.in")) {
                    setCollegeEmailError("Email must end with @pvppcoe.ac.in");
                  } else if (!email) {
                    setCollegeEmailError("");
                  } else {
                    setCollegeEmailError("");
                  }
                }}
                className={`w-full border rounded-lg p-2.5 focus:ring-2 ${collegeEmailError ? "border-red-500 focus:ring-red-400" : "border-slate-300 focus:ring-indigo-500"}`}
                placeholder="your.name@pvppcoe.ac.in"
              />
              {collegeEmailError && <p className="text-red-500 text-sm mt-1">{collegeEmailError}</p>}
            </div>

            <div className="flex items-center gap-3 mt-6">
              <input type="checkbox" checked={isDiplomaStudent} onChange={(e) => setIsDiplomaStudent(e.target.checked)} className="h-4 w-4" />
              <label className="text-sm text-slate-700">Diploma Student</label>
            </div>

            <div className="border-t border-slate-200 my-8" />
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Academic Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">SSC Percentage</label>
                <input
                  type="number" min="35" max="100" value={sscMarks}
                  onChange={(e) => { setSscMarks(e.target.value); const n = Number(e.target.value); setSscError(n < 35 || n > 100 ? "Marks should be between 35 and 100" : ""); }}
                  className={`w-full border rounded-lg p-2.5 focus:ring-2 ${sscError ? "border-red-500 focus:ring-red-400" : "border-slate-300 focus:ring-indigo-500"}`}
                  placeholder="Enter SSC %"
                />
                {sscError && <p className="text-red-500 text-sm mt-1">{sscError}</p>}
              </div>

              {isDiplomaStudent ? (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Diploma Percentage</label>
                  <input
                    type="number" min="35" max="100" value={diplomaMarks}
                    onChange={(e) => { setDiplomaMarks(e.target.value); const n = Number(e.target.value); setDiplomaError(n < 35 || n > 100 ? "Marks should be between 35 and 100" : ""); }}
                    className={`w-full border rounded-lg p-2.5 focus:ring-2 ${diplomaError ? "border-red-500 focus:ring-red-400" : "border-slate-300 focus:ring-indigo-500"}`}
                    placeholder="Enter Diploma %"
                  />
                  {diplomaError && <p className="text-red-500 text-sm mt-1">{diplomaError}</p>}
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">HSC Percentage</label>
                  <input
                    type="number" min="35" max="100" value={hscMarks}
                    onChange={(e) => { setHscMarks(e.target.value); const n = Number(e.target.value); setHscError(n < 35 || n > 100 ? "Marks should be between 35 and 100" : ""); }}
                    className={`w-full border rounded-lg p-2.5 focus:ring-2 ${hscError ? "border-red-500 focus:ring-red-400" : "border-slate-300 focus:ring-indigo-500"}`}
                    placeholder="Enter HSC %"
                  />
                  {hscError && <p className="text-red-500 text-sm mt-1">{hscError}</p>}
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 my-8" />
            <h2 className="text-lg font-semibold text-slate-800 mb-4">📚 Current Academic Progress</h2>
            <p className="text-sm text-slate-600 mb-4">Your current semester/college performance</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">CGPA (0–10)</label>
                <input
                  type="number" min="0" max="10" step="0.01" value={cgpa}
                  onChange={(e) => { setCgpa(e.target.value); const n = Number(e.target.value); setCgpaError(n < 0 || n > 10 ? "CGPA should be between 0 and 10" : ""); }}
                  className={`w-full border rounded-lg p-2.5 focus:ring-2 ${cgpaError ? "border-red-500 focus:ring-red-400" : "border-slate-300 focus:ring-indigo-500"}`}
                  placeholder="e.g., 3.5"
                />
                {cgpaError && <p className="text-red-500 text-sm mt-1">{cgpaError}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Attendance (%)</label>
                <input
                  type="number" min="0" max="100" step="0.1" value={attendance}
                  onChange={(e) => { setAttendance(e.target.value); const n = Number(e.target.value); setAttendanceError(n < 0 || n > 100 ? "Attendance should be between 0 and 100" : ""); }}
                  className={`w-full border rounded-lg p-2.5 focus:ring-2 ${attendanceError ? "border-red-500 focus:ring-red-400" : "border-slate-300 focus:ring-indigo-500"}`}
                  placeholder="e.g., 85"
                />
                {attendanceError && <p className="text-red-500 text-sm mt-1">{attendanceError}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Internships Completed</label>
                <input
                  type="number" min="0" max="10" step="1" value={internships}
                  onChange={(e) => { setInternships(e.target.value); const n = Number(e.target.value); setInternshipsError(n < 0 || n > 10 ? "Should be between 0 and 10" : ""); }}
                  className={`w-full border rounded-lg p-2.5 focus:ring-2 ${internshipsError ? "border-red-500 focus:ring-red-400" : "border-slate-300 focus:ring-indigo-500"}`}
                  placeholder="e.g., 2"
                />
                {internshipsError && <p className="text-red-500 text-sm mt-1">{internshipsError}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">History of Backlogs</label>
                <input
                  type="number" min="0" max="20" step="1" value={historyOfBacklogs}
                  onChange={(e) => { setHistoryOfBacklogs(e.target.value); const n = Number(e.target.value); setBacklogsError(n < 0 || n > 20 ? "Should be between 0 and 20" : ""); }}
                  className={`w-full border rounded-lg p-2.5 focus:ring-2 ${backlogsError ? "border-red-500 focus:ring-red-400" : "border-slate-300 focus:ring-indigo-500"}`}
                  placeholder="e.g., 0"
                />
                {backlogsError && <p className="text-red-500 text-sm mt-1">{backlogsError}</p>}
              </div>
            </div>
          </>
        )}

        {/* Resume Upload — always visible, highlighted if profile is saved */}
        <div className={`border-t border-slate-200 mt-10 pt-6 ${profileSaved ? "ring-2 ring-indigo-400 rounded-xl p-5 bg-indigo-50" : ""}`}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-slate-800">Resume Upload</h2>
            <span className="text-xs font-medium px-2.5 py-1 bg-amber-100 text-amber-700 rounded-full">Optional</span>
          </div>
          
          {profileSaved && !resumeUploaded && (
            <p className="text-indigo-600 text-sm font-medium mb-3">⬆ Profile saved! Now you can upload your resume to enhance predictions.</p>
          )}
          
          <p className="text-sm text-slate-600 mb-4">
            📄 Share your resume (PDF) and we'll analyze it to boost your profile predictions with AI insights.
          </p>

          {resumeUploaded ? (
            <div className="flex items-center gap-3 bg-linear-to-r from-green-50 to-emerald-50 border border-green-200 p-4 rounded-xl">
              <div className="text-2xl">✓</div>
              <div>
                <p className="text-sm font-medium text-green-700">Resume uploaded successfully!</p>
                {resumeFile && <p className="text-xs text-green-600 mt-0.5">{resumeFile.name}</p>}
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <label className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-indigo-300 rounded-xl cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition duration-200 bg-slate-50">
                  <div className="text-center">
                    <div className="text-3xl mb-2">📎</div>
                    <p className="text-sm font-medium text-slate-700">Click to select your PDF resume</p>
                    <p className="text-xs text-slate-500 mt-1">or drag and drop</p>
                  </div>
                  <input 
                    type="file" 
                    accept=".pdf" 
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)} 
                    className="hidden" 
                  />
                </label>
                
                {resumeFile && (
                  <div className="mt-3 flex items-center justify-between bg-blue-50 border border-blue-200 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📄</span>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{resumeFile.name}</p>
                        <p className="text-xs text-slate-500">{(resumeFile.size / 1024).toFixed(2)} KB</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setResumeFile(null)}
                      className="text-xs text-slate-500 hover:text-red-600 font-medium"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleResumeUpload}
                disabled={!resumeFile || uploadingResume}
                className="w-full bg-linear-to-r from-indigo-600 to-indigo-700 text-white py-3 rounded-xl font-medium hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 flex items-center justify-center gap-2"
              >
                <span>{uploadingResume ? "⏳ Uploading..." : "🚀 Upload & Analyze Resume"}</span>
              </button>
            </>
          )}

          {/* Creative Optional Note */}
          <div className="mt-4 p-3 bg-linear-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
            <p className="text-xs text-slate-700">
              <span className="font-semibold text-purple-700">💡 Pro Tip:</span> While resume upload is optional, including it helps our AI model understand your professional background and can significantly improve prediction accuracy!
            </p>
          </div>
        </div>

        {error && <p className="text-red-500 mt-5 text-sm">{error}</p>}

        {/* Save button — enabled when all validation passes */}
        <button
          onClick={handleSubmit}
          disabled={saving || !!sscError || !!hscError || !!diplomaError || !!cgpaError || !!attendanceError || !!internshipsError || !!backlogsError || !!collegeEmailError}
          className="w-full mt-8 bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & Continue"}
        </button>

        <p className="text-center text-slate-400 text-xs mt-3">You can upload your resume anytime from your dashboard</p>
      </div>
    </div>
  );
}
