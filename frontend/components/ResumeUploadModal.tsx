"use client";

import { useState } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import api from "@/lib/axios";

type Props = {
  onSuccess: () => void;
  onClose: () => void;
};

export default function ResumeUploadModal({ onSuccess, onClose }: Props) {
  const { getToken } = useFirebaseAuth();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    try {
      setUploading(true);
      setError("");

      const token = await getToken({ template: "backend" });
      const formData = new FormData();
      formData.append("file", file);

      await api.post("/resume/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      onSuccess(); // trigger parent to re-fetch
    } catch (err: any) {
      setError(err.response?.data?.error || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    // Backdrop
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Update Resume</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <p className="text-sm text-slate-500 mb-6">
          Uploading a new resume will replace your existing one and re-analyze your profile.
        </p>

        {/* Drop zone style input */}
        <label className="block w-full border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-400 transition mb-4">
          <div className="text-3xl mb-2">📄</div>
          <p className="text-sm text-slate-600 font-medium">
            {file ? file.name : "Click to select a PDF"}
          </p>
          <p className="text-xs text-slate-400 mt-1">PDF only, max 10MB</p>
          <input
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={(e) => {
              setError("");
              setFile(e.target.files?.[0] || null);
            }}
          />
        </label>

        {error && (
          <p className="text-red-500 text-sm mb-4">{error}</p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-slate-300 text-slate-600 py-2.5 rounded-lg hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                Analyzing...
              </span>
            ) : (
              "Upload & Analyze"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}