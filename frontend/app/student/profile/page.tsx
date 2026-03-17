"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/axios";

export default function StudentProfile() {
  const router = useRouter();
  const { getToken } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [stream, setStream] = useState("");
  const [hostel, setHostel] = useState(false);

  const [error, setError] = useState("");

  const [sscMarks, setSscMarks] = useState("");
  const [hscMarks, setHscMarks] = useState("");
  const [diplomaMarks, setDiplomaMarks] = useState("");
  const [isDiplomaStudent, setIsDiplomaStudent] = useState(false);

  const [sscError, setSscError] = useState("");
  const [hscError, setHscError] = useState("");
  const [diplomaError, setDiplomaError] = useState("");

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  // ✅ Track what steps are done
  const [profileSaved, setProfileSaved] = useState(false);
  const [resumeUploaded, setResumeUploaded] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const token = await getToken({ template: "backend" });

        const res = await api.get("/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.role !== "student") {
          router.replace("/unauthorized");
          return;
        }

        const isProfileCompleted = res.data.profileCompleted === true;

        // ✅ Check resume status too before deciding to redirect
        // if (isProfileCompleted) {
        //   try {
        //     const resumeRes = await api.get("/resume/me", {
        //       headers: { Authorization: `Bearer ${token}` },
        //     });

        //     const resume = resumeRes.data;
        //     const IGNORED_KEYS = new Set(["_id", "clerkUserId", "__v", "createdAt", "updatedAt"]);
        //     const meaningfulKeys = Object.keys(resume).filter(
        //       (k) => !IGNORED_KEYS.has(k) && resume[k] !== null && resume[k] !== ""
        //     );

        //     if (meaningfulKeys.length > 0) {
        //       // ✅ Both done — go to dashboard
        //       router.replace("/student/dashboard");
        //       return;
        //     } else {
        //       // Profile done but resume empty — stay on page, mark profile as saved
        //       setProfileSaved(true);
        //     }
        //   } catch (err: any) {
        //     if (err.response?.status === 404) {
        //       // Profile done but no resume — stay on page, mark profile as saved
        //       setProfileSaved(true);
        //     } else {
        //       router.replace("/unauthorized");
        //       return;
        //     }
        //   }
        // }

        if (isProfileCompleted) {
          // Resume is optional — profile done = go to dashboard
          router.replace("/student/dashboard");
          return;
        }

        setLoading(false);
      } catch (err) {
        router.replace("/unauthorized");
      }
    };

    init();
  }, [getToken, router]);

  const handleResumeUpload = async () => {
    try {
      if (!resumeFile) {
        setError("Please select a resume file");
        return;
      }

      setUploadingResume(true);
      setError("");

      const token = await getToken({ template: "backend" });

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

      if (!sscMarks || (isDiplomaStudent ? !diplomaMarks : !hscMarks)) {
        setError("Please enter all academic marks.");
        return;
      }

      if (sscError || hscError || diplomaError) {
        setError("Please fix validation errors before saving.");
        return;
      }

      // ✅ REMOVED: resume upload requirement

      setSaving(true);
      setError("");

      const token = await getToken({ template: "backend" });

      await api.post(
        "/profile",
        {
          age: Number(age),
          gender,
          stream,
          hostel,
          sscMarks: Number(sscMarks),
          hscMarks: isDiplomaStudent ? undefined : Number(hscMarks),
          diplomaMarks: isDiplomaStudent ? Number(diplomaMarks) : undefined,
          isDiplomaStudent,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      router.replace("/student/dashboard");
    } catch (err) {
      setError("Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Loading profile...</p>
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
          </>
        )}

        {/* Resume Upload — always visible, highlighted if profile is saved */}
        <div className={`border-t border-slate-200 mt-10 pt-6 ${profileSaved ? "ring-2 ring-indigo-400 rounded-xl p-5" : ""}`}>
          <h2 className="text-lg font-semibold text-slate-800 mb-1">Resume Upload</h2>
          {profileSaved && !resumeUploaded && (
            <p className="text-indigo-600 text-sm font-medium mb-3">⬆ Profile saved! Now upload your resume to continue.</p>
          )}
          <p className="text-sm text-slate-500 mb-4">Upload your resume to automatically analyze your profile.</p>

          {resumeUploaded ? (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 p-3 rounded-lg">
              <span>✓</span>
              <span className="text-sm font-medium">Resume uploaded successfully!</span>
            </div>
          ) : (
            <>
              <input type="file" accept=".pdf" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} className="w-full mb-4" />
              <button
                onClick={handleResumeUpload}
                disabled={!resumeFile || uploadingResume}
                className="w-full bg-green-600 text-white py-2.5 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {uploadingResume ? "Uploading..." : "Upload & Analyze Resume"}
              </button>
            </>
          )}
        </div>

        {error && <p className="text-red-500 mt-5 text-sm">{error}</p>}

        {/* Save button — disabled until resume is uploaded */}
        <button
          onClick={handleSubmit}
          disabled={saving || !!sscError || !!hscError || !!diplomaError}
          className="w-full mt-8 bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & Continue"}
        </button>

        {/* ✅ Remove the "upload resume to enable saving" helper text entirely */}

        {!resumeUploaded && !profileSaved && (
          <p className="text-center text-slate-400 text-xs mt-2">Upload your resume to enable saving</p>
        )}
      </div>
    </div>
  );
}