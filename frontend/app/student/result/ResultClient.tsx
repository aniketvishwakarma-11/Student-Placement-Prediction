"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import jsPDF from "jspdf";
import api from "@/lib/axios";

export default function ResultClient() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id");
  const { getToken } = useAuth();

  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      const token = await getToken({ template: "backend" });
      const res = await api.get("/predict", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data.find((p: any) => p._id === id));
    };

    load();
  }, [id, getToken]);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading…
      </div>
    );
  }

  const confidence = Math.round(data.probability * 100);

  const reasons: string[] = [];
  if (data.internships === 0)
    reasons.push("Lack of internships reduces industry exposure");
  if (data.aptitudeScore < 50)
    reasons.push("Low aptitude score affects logical problem-solving");
  if (data.machineTestScore < 50)
    reasons.push("Machine test performance needs improvement");
  if (data.mockInterviewScore < 50)
    reasons.push("Mock interview performance needs improvement");

  const videos: any[] = [];

  if (data.aptitudeScore < 50) {
    videos.push({
      title: "Quantitative Aptitude for Placements",
      channel: "Placement Preparation",
      id: "rRABH8uiGDU",
      url: "https://www.youtube.com/watch?v=rRABH8uiGDU",
    });
  }

  if (data.machineTestScore < 50) {
    videos.push({
      title: "Machine Coding Round Preparation",
      channel: "CodeWithHarry",
      id: "qz0aGYrrlhU",
      url: "https://www.youtube.com/watch?v=qz0aGYrrlhU",
    });
  }

  if (data.mockInterviewScore < 50) {
    videos.push({
      title: "HR Interview Questions & Answers",
      channel: "Simplilearn",
      id: "1mHjMNZZvFo",
      url: "https://www.youtube.com/watch?v=1mHjMNZZvFo",
    });
  }

  const downloadPDF = () => {
    const pdf = new jsPDF();
    let y = 20;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("Placement Prediction Report", 105, y, { align: "center" });

    y += 12;
    pdf.line(10, y, 200, y);
    y += 10;

    pdf.setFontSize(12);
    pdf.setFont("helvetica", "normal");
    pdf.text(`Confidence Score: ${confidence}%`, 10, y);
    y += 10;

    pdf.setFont("helvetica", "bold");
    pdf.text("Why this prediction?", 10, y);
    y += 8;

    pdf.setFont("helvetica", "normal");
    reasons.forEach((r) => {
      pdf.text(`• ${r}`, 12, y);
      y += 7;
    });

    pdf.save("placement_prediction_report.pdf");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-xl shadow">
        <h1 className="text-xl font-semibold text-center">
          Placement Prediction Result
        </h1>

        <p className="text-center mt-2">
          Confidence: <b>{confidence}%</b>
        </p>

        <div className="mt-6 bg-slate-100 p-4 rounded">
          <h3 className="font-semibold mb-2">Why this prediction?</h3>
          <ul className="list-disc ml-5">
            {reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-4xl mx-auto mt-6 flex gap-4">
        <button
          onClick={downloadPDF}
          className="flex-1 border border-indigo-600 text-indigo-600 py-3 rounded-lg"
        >
          Download PDF Report
        </button>

        <button
          onClick={() => router.push("/student/dashboard")}
          className="flex-1 bg-indigo-600 text-white py-3 rounded-lg"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}