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
  const [isDiplomaStudent, setIsDiplomaStudent] = useState(false)

  const [sscError, setSscError] = useState("");
  const [hscError, setHscError] = useState("");
  const [diplomaError, setDiplomaError] = useState("");
  // 🔁 Check role & profile status
  useEffect(() => {
    const init = async () => {
      try {
        const token = await getToken({ template: "backend" });

        const res = await api.get("/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.data.role !== "student") {
          router.replace("/unauthorized");
          return;
        }

        if (res.data.profileCompleted) {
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

  const handleSubmit = async () => {
    try {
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
          headers: {
            Authorization: `Bearer ${token}`,
          },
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

  // return (
  //   <div className="min-h-screen flex items-center justify-center bg-slate-50">
  //     <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-xl">
  //       <h1 className="text-2xl font-semibold mb-2">
  //         Complete Your Profile
  //       </h1>
  //       <p className="text-slate-500 mb-6">
  //         This information is required for accurate prediction.
  //       </p>

  //       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  //         <div>
  //           <label className="block text-sm mb-1">Age</label>
  //           <select
  //             value={age}
  //             onChange={(e) => setAge(e.target.value)}
  //             className="w-full border rounded-md p-2"
  //           >
  //             <option value="">Select Age</option>
  //             {Array.from({ length: 28 }, (_, i) => 18 + i).map((a) => (
  //               <option key={a} value={a}>
  //                 {a}
  //               </option>
  //             ))}
  //           </select>
  //         </div>

  //         <div>
  //           <label className="block text-sm mb-1">Gender</label>
  //           <select
  //             value={gender}
  //             onChange={(e) => setGender(e.target.value)}
  //             className="w-full border rounded-md p-2"
  //           >
  //             <option value="">Select</option>
  //             <option value="Male">Male</option>
  //             <option value="Female">Female</option>
  //           </select>
  //         </div>

  //         <div>
  //           <label className="block text-sm mb-1">Stream</label>
  //           <select
  //             value={stream}
  //             onChange={(e) => setStream(e.target.value)}
  //             className="w-full border rounded-md p-2"
  //           >
  //             <option value="">Select Stream</option>
  //             <option value="CS">CS</option>
  //             <option value="IT">IT</option>
  //             <option value="MECHATRONICS">MECHATRONICS</option>
  //             <option value="AIML">AIML</option>
  //             <option value="ECS">ECS</option>
  //           </select>
  //         </div>

  //         <div className="flex items-center gap-2 mt-6">
  //           <input
  //             type="checkbox"
  //             checked={hostel}
  //             onChange={(e) => setHostel(e.target.checked)}
  //           />
  //           <label>Hostel Student</label>
  //         </div>
  //         <div className="flex items-center gap-2 mt-2">
  //           <input
  //             type="checkbox"
  //             checked={isDiplomaStudent}
  //             onChange={(e) => setIsDiplomaStudent(e.target.checked)}
  //           />
  //           <label>Diploma Student</label>
  //         </div>
  //       </div>

  //       <div>
  //         <label className="block text-sm mb-1">SSC Percentage</label>
  //         <input
  //           type="number"
  //           value={sscMarks}
  //           onChange={(e) => setSscMarks(e.target.value)}
  //           className="w-full border rounded-md p-2"
  //           placeholder="Enter SSC %"
  //         />
  //       </div>

  //       {isDiplomaStudent ? (
  //         <div>
  //           <label className="block text-sm mb-1">Diploma Percentage</label>
  //           <input
  //             type="number"
  //             value={diplomaMarks}
  //             onChange={(e) => setDiplomaMarks(e.target.value)}
  //             className="w-full border rounded-md p-2"
  //             placeholder="Enter Diploma %"
  //           />
  //         </div>
  //       ) : (
  //         <div>
  //           <label className="block text-sm mb-1">HSC Percentage</label>
  //           <input
  //             type="number"
  //             value={hscMarks}
  //             onChange={(e) => setHscMarks(e.target.value)}
  //             className="w-full border rounded-md p-2"
  //             placeholder="Enter HSC %"
  //           />
  //         </div>
  //       )}

  //       {error && <p className="text-red-500 mt-4">{error}</p>}

  //       <button
  //         onClick={handleSubmit}
  //         disabled={saving}
  //         className="w-full mt-6 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
  //       >
  //         {saving ? "Saving..." : "Save & Continue"}
  //       </button>
  //     </div>
  //   </div>
  // );

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-w-2xl">
        <h1 className="text-2xl font-semibold mb-2">Complete Your Profile</h1>

        <p className="text-slate-500 mb-8">
          This information is required for accurate prediction.
        </p>

        {/* Personal Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Age
            </label>
            <select
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Age</option>
              {Array.from({ length: 28 }, (_, i) => 18 + i).map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Stream
            </label>
            <select
              value={stream}
              onChange={(e) => setStream(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Stream</option>
              <option value="CS">CS</option>
              <option value="IT">IT</option>
              <option value="MECHATRONICS">MECHATRONICS</option>
              <option value="AIML">AIML</option>
              <option value="ECS">ECS</option>
            </select>
          </div>

          <div className="flex items-center gap-3 mt-7">
            <input
              type="checkbox"
              checked={hostel}
              onChange={(e) => setHostel(e.target.checked)}
              className="h-4 w-4"
            />
            <label className="text-sm text-slate-700">Hostel Student</label>
          </div>
        </div>

        {/* Diploma Checkbox */}
        <div className="flex items-center gap-3 mt-6">
          <input
            type="checkbox"
            checked={isDiplomaStudent}
            onChange={(e) => setIsDiplomaStudent(e.target.checked)}
            className="h-4 w-4"
          />
          <label className="text-sm text-slate-700">Diploma Student</label>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-200 my-8"></div>

        {/* Academic Details */}
        <h2 className="text-lg font-semibold text-slate-800 mb-4">
          Academic Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          {/* SSC */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              SSC Percentage
            </label>

            <input
              type="number"
              min="35"
              max="100"
              value={sscMarks}
              onChange={(e) => {
                const value = e.target.value;
                setSscMarks(value);
                const num = Number(value);
                if (num < 35 || num > 100) {
                  setSscError("Marks should be between 35 and 100");
                } else {
                  setSscError("");
                }
              }}
              className={`w-full border rounded-lg p-2.5 focus:ring-2 ${sscError
                  ? "border-red-500 focus:ring-red-400"
                  : "border-slate-300 focus:ring-indigo-500"
                }`}
              placeholder="Enter SSC %"
            />

            {sscError && (
              <p className="text-red-500 text-sm mt-1">{sscError}</p>
            )}
          </div>

          {/* HSC or Diploma */}
          {isDiplomaStudent ? (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Diploma Percentage
              </label>

              <input
                type="number"
                min="35"
                max="100"
                value={diplomaMarks}
                onChange={(e) => {
                  const value = e.target.value;
                  setDiplomaMarks(value);
                  const num = Number(value);
                  if (num < 35 || num > 100) {
                    setDiplomaError("Marks should be between 35 and 100");
                  } else {
                    setDiplomaError("");
                  }
                }}
                className={`w-full border rounded-lg p-2.5 focus:ring-2 ${diplomaError
                    ? "border-red-500 focus:ring-red-400"
                    : "border-slate-300 focus:ring-indigo-500"
                  }`}
                placeholder="Enter Diploma %"
              />

              {diplomaError && (
                <p className="text-red-500 text-sm mt-1">
                  {diplomaError}
                </p>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                HSC Percentage
              </label>

              <input
                type="number"
                min="35"
                max="100"
                value={hscMarks}
                onChange={(e) => {
                  const value = e.target.value;
                  setHscMarks(value);
                  const num = Number(value);
                  if (num < 35 || num > 100) {
                    setHscError("Marks should be between 35 and 100");
                  } else {
                    setHscError("");
                  }
                }}
                className={`w-full border rounded-lg p-2.5 focus:ring-2 ${hscError
                    ? "border-red-500 focus:ring-red-400"
                    : "border-slate-300 focus:ring-indigo-500"
                  }`}
                placeholder="Enter HSC %"
              />

              {hscError && (
                <p className="text-red-500 text-sm mt-1">{hscError}</p>
              )}
            </div>
          )}
        </div>

        {error && <p className="text-red-500 mt-5">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={saving || !!sscError || !!hscError || !!diplomaError}
          className="w-full mt-8 bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & Continue"}
        </button>
      </div>
    </div>
  );
}
