"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/axios";

export default function SelectRole() {
  const router = useRouter();
  const { getToken } = useAuth();
  const [role, setRole] = useState<"student" | "tpo" | null>(null);
  const [tpoCode, setTpoCode] = useState("");
  const [error, setError] = useState("");

  const submitRole = async () => {
    try {
   const token = await getToken({ template: "backend" });


      await api.post(
        "/profile/role",
        { role, tpoCode },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      router.replace("/post-auth");
    } catch (err: any) {
      setError("Invalid role or TPO code");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="bg-white p-8 rounded-xl shadow-md w-[400px]">
        <h1 className="text-xl font-semibold mb-6 text-center">
          Select Your Role
        </h1>

        <button
          onClick={() => setRole("student")}
          className={`w-full p-3 mb-3 rounded-lg border ${
            role === "student"
              ? "border-indigo-600 bg-indigo-50"
              : "border-slate-200"
          }`}
        >
          🎓 Student
        </button>

        <button
          onClick={() => setRole("tpo")}
          className={`w-full p-3 mb-3 rounded-lg border ${
            role === "tpo"
              ? "border-indigo-600 bg-indigo-50"
              : "border-slate-200"
          }`}
        >
          🧑‍💼 TPO
        </button>

        {role === "tpo" && (
          <input
            type="password"
            placeholder="Enter TPO Secret Code"
            value={tpoCode}
            onChange={(e) => setTpoCode(e.target.value)}
            className="w-full mt-3 p-2 border rounded-md"
          />
        )}

        {error && <p className="text-red-500 mt-2">{error}</p>}

        <button
          onClick={submitRole}
          disabled={!role}
          className="w-full mt-6 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
