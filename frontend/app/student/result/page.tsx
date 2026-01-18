"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import jsPDF from "jspdf";
import api from "@/lib/axios";

export default function PredictionResult() {
    const router = useRouter();
    const params = useSearchParams();
    const id = params.get("id");
    const { getToken } = useAuth();

    const [data, setData] = useState<any>(null);

    useEffect(() => {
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

    /* ================= REASONS ================= */

    const reasons: string[] = [];
    if (data.internships === 0)
        reasons.push("Lack of internships reduces industry exposure");
    if (data.aptitudeScore < 50)
        reasons.push("Low aptitude score affects logical problem-solving");
    if (data.machineTestScore < 50)
        reasons.push("Machine test performance needs improvement");
    if (data.mockInterviewScore < 50)
        reasons.push("Mock interview performance needs improvement");

    /* ================= VIDEOS (CONDITIONAL) ================= */

    const videos: any[] = [];

    if (data.aptitudeScore < 50) {
  videos.push({
    title: "Quantitative Aptitude for Placements (Complete Course)",
    channel: "Placement Preparation",
    id: "rRABH8uiGDU",
    url: "https://www.youtube.com/watch?v=rRABH8uiGDU",
    thumbnail: "https://img.youtube.com/vi/rRABH8uiGDU/hqdefault.jpg",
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

    /* ================= PDF (UNCHANGED) ================= */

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

        y += 6;
        pdf.setFont("helvetica", "bold");
        pdf.text("Recommended Learning Videos", 10, y);
        y += 8;

        pdf.setFont("helvetica", "normal");
        videos.forEach((v) => {
            pdf.text(`• ${v.title} (${v.channel})`, 12, y);
            y += 6;
            pdf.setTextColor(0, 0, 255);
            pdf.text(v.url, 14, y);
            pdf.setTextColor(0, 0, 0);
            y += 8;
        });

        pdf.save("placement_prediction_report.pdf");
    };

    /* ================= GRID LOGIC ================= */

    const gridCols =
        videos.length === 1
            ? "grid-cols-1"
            : videos.length === 2
                ? "grid-cols-1 md:grid-cols-2"
                : "grid-cols-1 md:grid-cols-3";

    /* ================= UI ================= */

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

                {/* 🔹 VIDEOS INSIDE SAME BOX */}
                {videos.length > 0 && (
                    <div className="mt-6">
                        <h3 className="font-semibold mb-3">
                            Recommended Learning Videos
                        </h3>

                        <div className={`grid ${gridCols} gap-4`}>
                            {videos.map((v) => (
                                <a
                                    key={v.id}
                                    href={v.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="border rounded-lg hover:shadow bg-white overflow-hidden"
                                >
                                    <img
                                        src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}
                                        alt={v.title}
                                        className="w-full object-cover"
                                    />
                                    <div className="p-3">
                                        <p className="font-medium text-sm">{v.title}</p>
                                        <p className="text-xs text-slate-500">{v.channel}</p>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* ACTIONS */}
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