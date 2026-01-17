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

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-xl">
        <h1 className="text-2xl font-semibold mb-2">
          Complete Your Profile
        </h1>
        <p className="text-slate-500 mb-6">
          This information is required for accurate prediction.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Age</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full border rounded-md p-2"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full border rounded-md p-2"
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1">Stream</label>
            <input
              type="text"
              value={stream}
              onChange={(e) => setStream(e.target.value)}
              className="w-full border rounded-md p-2"
              placeholder="CSE, IT, ENTC..."
            />
          </div>

          <div className="flex items-center gap-2 mt-6">
            <input
              type="checkbox"
              checked={hostel}
              onChange={(e) => setHostel(e.target.checked)}
            />
            <label>Hostel Student</label>
          </div>
        </div>

        {error && <p className="text-red-500 mt-4">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="w-full mt-6 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & Continue"}
        </button>
      </div>
    </div>
  );
}
