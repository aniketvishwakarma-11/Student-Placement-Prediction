"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import jsPDF from "jspdf";
import api from "@/lib/axios";
import { useUser } from "@clerk/nextjs";
// import downloadPDF  from "./reportDownloading.ts";


export default function ResultClient() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id");
  const { getToken } = useAuth();

  const [data, setData] = useState<any>(null);

  const { user } = useUser();

  const studentName = user?.fullName || "Student";
  const studentEmail = user?.primaryEmailAddress?.emailAddress || "N/A";

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      try {
        const token = await getToken({ template: "backend" });
        const res = await api.get("/predict", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const found = res.data.find((p: any) => p._id === id);
        setData(found);
      } catch (err) {
        console.error("RESULT LOAD ERROR:", err);
      }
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
  const academicConfidence = Math.round(data.academic_probability * 100);
  const mockConfidence = Math.round(data.mock_probability * 100);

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

  /* ================= VIDEOS ================= */

  // const videos: any[] = [];

  // if (data.aptitudeScore < 50) {
  //   videos.push({
  //     title: "Quantitative Aptitude for Placements",
  //     channel: "Placement Preparation",
  //     id: "rRABH8uiGDU",
  //     url: "https://www.youtube.com/watch?v=rRABH8uiGDU",
  //   });
  // }

  // if (data.machineTestScore < 50) {
  //   videos.push({
  //     title: "Machine Coding Round Preparation",
  //     channel: "CodeWithHarry",
  //     id: "qz0aGYrrlhU",
  //     url: "https://www.youtube.com/watch?v=qz0aGYrrlhU",
  //   });
  // }

  // if (data.mockInterviewScore < 50) {
  //   videos.push({
  //     title: "HR Interview Questions & Answers",
  //     channel: "Simplilearn",
  //     id: "1mHjMNZZvFo",
  //     url: "https://www.youtube.com/watch?v=1mHjMNZZvFo",
  //   });
  // }

  /* ================= SMART VIDEO RECOMMENDATION ================= */


  /* ================= VIDEO LIBRARY ================= */


  const videoLibrary = {
    Aptitude: [
      {
        level: "Beginner",
        min: 0,
        max: 30,
        title: "Basic Quantitative Aptitude for Beginners",
        channel: "Placement Preparation",
        url: "https://www.youtube.com/watch?v=rRABH8uiGDU",
      },
      {
        level: "Intermediate",
        min: 30,
        max: 60,
        title: "Aptitude Practice for Placement Tests",
        channel: "Code Step By Step",
        url: "https://youtu.be/hlyal4sR0m8?si=GBff1rg3RiLcfLmk",
      },
      {
        level: "Advanced",
        min: 60,
        max: 100,
        title: "Advanced Aptitude Mock Tests",
        channel: "CareerRide",
        url: "https://youtu.be/ETiRE7N7pEI?si=cG2AunAACzRJP93p",
      },
    ],

    "Machine Test": [
      {
        level: "Beginner",
        min: 0,
        max: 30,
        title: "DSA Basics for Beginners",
        channel: "CodeWithHarry",
        url: "https://www.youtube.com/watch?v=8hly31xKli0",
      },
      {
        level: "Intermediate",
        min: 30,
        max: 60,
        title: "Machine Coding Round Preparation",
        channel: "Maddy Zhang",
        url: "https://youtu.be/3mpavnlrXQM?si=ePrirVQZrdw5RG9C",
      },
      {
        level: "Advanced",
        min: 60,
        max: 100,
        title: "Advanced Coding Interview Problems",
        channel: "Sahil Agrawaal",
        url: "https://youtu.be/UAg5zf0lNKk?si=t5A5Jn9xgRjGFf0F",
      },
    ],

    Interview: [
      {
        level: "Beginner",
        min: 0,
        max: 30,
        title: "HR Interview Questions for Freshers",
        channel: "Simplilearn",
        url: "https://www.youtube.com/watch?v=1mHjMNZZvFo",
      },
      {
        level: "Intermediate",
        min: 30,
        max: 60,
        title: "Behavioral Interview Preparation Guide",
        channel: "Aleena Rais Live",
        url: "https://youtu.be/EW4dEzfBst0?si=VPzw3U7IAnknWRWg",
      },
      {
        level: "Advanced",
        min: 60,
        max: 100,
        title: "Advanced Mock Interview Simulation",
        channel: "Apna College",
        url: "https://youtu.be/vU3dL1cNqgQ?si=C2QWcoQZfn_SMz4y",
      },
    ],
  };

  const skillScores = [
    { name: "Aptitude", score: data.aptitudeScore },
    { name: "Machine Test", score: data.machineTestScore },
    { name: "Interview", score: data.mockInterviewScore },
  ];

  // Sort by weakest first
  skillScores.sort((a, b) => a.score - b.score);

  // Take top 2 weakest skills
  const weakestSkills = skillScores.slice(0, 2);

  const videos = weakestSkills.map((skill) => {
    const library = videoLibrary[skill.name as keyof typeof videoLibrary];

    const selected = library.find(
      (video) => skill.score >= video.min && skill.score < video.max
    );

    return {
      ...selected,
      reason: `Recommended because your ${skill.name} score is ${skill.score}, which needs improvement.`,
    };
  });

  /* ================= PDF ================= */

  // const downloadPDF = () => {
  //   const pdf = new jsPDF();
  //   let y = 20;

  //   // ================= HEADER =================
  //   pdf.setFillColor(63, 81, 181); // Indigo base
  //   pdf.rect(0, 0, 210, 40, "F");

  //   pdf.setTextColor(255, 255, 255);
  //   pdf.setFont("helvetica", "bold");
  //   pdf.setFontSize(22);
  //   pdf.text("PLACEMENT PREDICTION REPORT", 105, 25, { align: "center" });

  //   pdf.setFontSize(11);
  //   pdf.text("Machine Learning Based Career Assessment Summary", 105, 33, { align: "center" });

  //   pdf.setTextColor(0, 0, 0);
  //   y = 55;

  //   // ================= CONFIDENCE CARD =================
  //   pdf.setFillColor(245, 247, 255);
  //   pdf.roundedRect(15, y - 12, 180, 30, 6, 6, "F");

  //   pdf.setFont("helvetica", "bold");
  //   pdf.setFontSize(14);
  //   pdf.text("Prediction Confidence", 25, y);

  //   // Dynamic color based on confidence
  //   let confidenceColor = [220, 38, 38]; // red default
  //   if (confidence >= 70) confidenceColor = [34, 197, 94]; // green
  //   else if (confidence >= 40) confidenceColor = [234, 179, 8]; // yellow

  //   pdf.setTextColor(...confidenceColor);
  //   pdf.setFontSize(26);
  //   pdf.setFont("helvetica", "bold");
  //   pdf.setFontSize(16);
  //   pdf.text("Overall Probability", 25, y);

  //   pdf.setFontSize(24);
  //   pdf.setTextColor(34, 197, 94);
  //   pdf.text(`${confidence}%`, 175, y + 2, { align: "right" });

  //   pdf.setTextColor(0, 0, 0);
  //   y += 30;

  //   // Academic + Mock Breakdown
  //   pdf.setFont("helvetica", "bold");
  //   pdf.setFontSize(14);
  //   pdf.text("Probability Breakdown", 25, y);

  //   y += 10;
  //   pdf.setFont("helvetica", "normal");
  //   pdf.setFontSize(12);

  //   pdf.text(`Academic Strength: ${academicConfidence}%`, 30, y);
  //   y += 10;

  //   pdf.text(`Mock Performance: ${mockConfidence}%`, 30, y);
  //   y += 20;

  //   pdf.setTextColor(0, 0, 0);
  //   y += 40;

  //   // ================= WHY SECTION =================
  //   pdf.setFont("helvetica", "bold");
  //   pdf.setFontSize(15);
  //   pdf.text("Why This Prediction?", 15, y);

  //   y += 10;
  //   pdf.setDrawColor(220);
  //   pdf.line(15, y, 195, y);
  //   y += 12;

  //   pdf.setFont("helvetica", "normal");
  //   pdf.setFontSize(12);

  //   reasons.forEach((r) => {
  //     pdf.setFillColor(250, 250, 250);
  //     pdf.roundedRect(18, y - 6, 170, 14, 3, 3, "F");

  //     pdf.text(r, 22, y + 2);
  //     y += 18;
  //   });

  //   // ================= RESOURCES SECTION =================
  //   if (videos.length > 0) {
  //     y += 8;

  //     pdf.setFont("helvetica", "bold");
  //     pdf.setFontSize(15);
  //     pdf.text("Recommended Learning Resources", 15, y);

  //     y += 10;
  //     pdf.line(15, y, 195, y);
  //     y += 12;

  //     videos.forEach((v) => {
  //       pdf.setFillColor(245, 245, 245);
  //       pdf.roundedRect(18, y - 8, 170, 26, 4, 4, "F");

  //       pdf.setFont("helvetica", "bold");
  //       pdf.setFontSize(12);
  //       pdf.text(v.title, 22, y);

  //       pdf.setFont("helvetica", "italic");
  //       pdf.setFontSize(11);
  //       pdf.text(`Channel: ${v.channel}`, 22, y + 6);

  //       pdf.setTextColor(37, 99, 235);
  //       pdf.textWithLink(v.url, 22, y + 13, { url: v.url });

  //       pdf.setTextColor(0, 0, 0);
  //       y += 32;
  //     });
  //   }

  //   // ================= FOOTER =================
  //   pdf.setDrawColor(220);
  //   pdf.line(15, 280, 195, 280);

  //   pdf.setFontSize(10);
  //   pdf.setTextColor(120);
  //   pdf.text(
  //     "Generated by Smart Placement Prediction System | Confidential Report",
  //     105,
  //     288,
  //     { align: "center" }
  //   );

  //   pdf.save("placement_prediction_report.pdf");
  // };


//   const downloadPDF = () => {
//   const pdf = new jsPDF();
//   let y = 20;

//   const currentDate = new Date().toLocaleString();

//   /* ================= HEADER ================= */

//   pdf.setFillColor(63, 81, 181);
//   pdf.rect(0, 0, 210, 40, "F");

//   pdf.setTextColor(255, 255, 255);
//   pdf.setFont("helvetica", "bold");
//   pdf.setFontSize(20);
//   pdf.text("PLACEMENT PREDICTION REPORT", 105, 20, { align: "center" });

//   pdf.setFontSize(11);
//   pdf.text("Smart Placement Prediction System", 105, 28, {
//     align: "center",
//   });

//   pdf.text(currentDate, 105, 35, { align: "center" });

//   pdf.setTextColor(0, 0, 0);
//   y = 55;

//   /* ================= STUDENT INFO ================= */

//   pdf.setFont("helvetica", "bold");
//   pdf.setFontSize(14);
//   pdf.text("Student Information", 15, y);

//   y += 10;
//   pdf.setFont("helvetica", "normal");
//   pdf.setFontSize(12);

//   pdf.text(`Name: ${studentName}`, 20, y);
//   y += 8;
//   pdf.text(`Email: ${studentEmail}`, 20, y);
//   y += 15;

//   /* ================= OVERALL RESULT ================= */

//   pdf.setFont("helvetica", "bold");
//   pdf.setFontSize(15);
//   pdf.text("Overall Placement Probability", 15, y);

//   y += 12;

//   let confidenceColor = [220, 38, 38];
//   if (confidence >= 70) confidenceColor = [34, 197, 94];
//   else if (confidence >= 40) confidenceColor = [234, 179, 8];

//   pdf.setTextColor(...confidenceColor);
//   pdf.setFontSize(28);
//   pdf.text(`${confidence}%`, 105, y, { align: "center" });

//   pdf.setTextColor(0, 0, 0);
//   y += 20;

//   /* ================= BREAKDOWN ================= */

//   pdf.setFont("helvetica", "bold");
//   pdf.setFontSize(14);
//   pdf.text("Probability Breakdown", 15, y);

//   y += 10;
//   pdf.setFont("helvetica", "normal");

//   pdf.text(`Academic Strength: ${academicConfidence}%`, 20, y);
//   y += 8;

//   pdf.text(`Mock Performance: ${mockConfidence}%`, 20, y);
//   y += 8;

//   pdf.text(`Risk Category: ${riskLevel.display}`, 20, y);
//   y += 15;

//   /* ================= STRENGTHS ================= */

//   pdf.setFont("helvetica", "bold");
//   pdf.text("Identified Strengths", 15, y);

//   y += 10;
//   pdf.setFont("helvetica", "normal");

//   if (strengths.length > 0) {
//     strengths.forEach((s) => {
//       pdf.text(`• ${s}`, 20, y);
//       y += 8;
//     });
//   } else {
//     pdf.text("• No major strengths identified.", 20, y);
//     y += 8;
//   }

//   y += 5;

//   /* ================= IMPROVEMENT ================= */

//   pdf.setFont("helvetica", "bold");
//   pdf.text("Priority Improvement Area", 15, y);

//   y += 10;
//   pdf.setFont("helvetica", "normal");

//   pdf.text(`Weakest Skill: ${weakestSkill}`, 20, y);
//   y += 10;

//   actionPlan.forEach((step) => {
//     pdf.text(`• ${step}`, 20, y);
//     y += 8;
//   });

//   y += 10;

//   /* ================= WHY SECTION ================= */

//   pdf.setFont("helvetica", "bold");
//   pdf.text("Why This Prediction?", 15, y);

//   y += 10;
//   pdf.setFont("helvetica", "normal");

//   if (reasons.length > 0) {
//     reasons.forEach((r) => {
//       pdf.text(`• ${r}`, 20, y);
//       y += 8;
//     });
//   } else {
//     pdf.text("• Strong performance across evaluated parameters.", 20, y);
//     y += 8;
//   }

//   y += 10;

//   /* ================= VIDEO SECTION ================= */

//   if (videos.length > 0) {
//     pdf.setFont("helvetica", "bold");
//     pdf.text("Recommended Learning Resources", 15, y);

//     y += 10;
//     pdf.setFont("helvetica", "normal");

//     videos.forEach((v) => {
//       pdf.text(`• ${v.title}`, 20, y);
//       y += 6;
//       pdf.setTextColor(37, 99, 235);
//       pdf.textWithLink(v.url, 20, y, { url: v.url });
//       pdf.setTextColor(0, 0, 0);
//       y += 10;
//     });
//   }

//   /* ================= FOOTER ================= */

//   pdf.setDrawColor(220);
//   pdf.line(15, 280, 195, 280);

//   pdf.setFontSize(10);
//   pdf.setTextColor(120);
//   pdf.text(
//     "Generated by Smart Placement Prediction System | Confidential",
//     105,
//     288,
//     { align: "center" }
//   );

//   pdf.save(`${studentName}_Placement_Report.pdf`);
// };


const downloadPDF = () => {
  const pdf = new jsPDF();
  let y = 20;

  const pageHeight = pdf.internal.pageSize.height;

  const checkPageOverflow = (extraSpace = 10) => {
    if (y + extraSpace > pageHeight - 20) {
      pdf.addPage();
      y = 20;
    }
  };

  const addWrappedText = (text: string, x: number, maxWidth: number) => {
    const lines = pdf.splitTextToSize(text, maxWidth);
    lines.forEach((line: string) => {
      checkPageOverflow(8);
      pdf.text(line, x, y);
      y += 8;
    });
  };

  // ================= HEADER =================
  pdf.setFillColor(63, 81, 181);
  pdf.rect(0, 0, 210, 40, "F");

  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text("PLACEMENT PREDICTION REPORT", 105, 22, { align: "center" });

  pdf.setFontSize(11);
  pdf.text("Machine Learning Based Career Assessment", 105, 30, {
    align: "center",
  });

  pdf.setTextColor(0, 0, 0);
  y = 55;

  // ================= USER INFO =================
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.text("Candidate Information", 15, y);
  y += 10;

  pdf.setFont("helvetica", "normal");
  pdf.text(`Name: ${studentName || "N/A"}`, 20, y);
  y += 8;
  pdf.text(`Email: ${studentEmail || "N/A"}`, 20, y);
  y += 15;

  // ================= OVERALL PROBABILITY =================
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text("Overall Placement Probability", 15, y);
  y += 10;

  pdf.setFontSize(22);
  pdf.setTextColor(34, 197, 94);
  pdf.text(`${confidence}%`, 20, y);
  pdf.setTextColor(0, 0, 0);
  y += 15;

  // ================= BREAKDOWN =================
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(13);
  pdf.text("Probability Breakdown", 15, y);
  y += 10;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(12);

  pdf.text(`Academic Strength: ${academicConfidence}%`, 20, y);
  y += 8;
  pdf.text(`Mock Performance: ${mockConfidence}%`, 20, y);
  y += 15;

  // ================= STRENGTHS =================
  pdf.setFont("helvetica", "bold");
  pdf.text("Strengths", 15, y);
  y += 10;

  pdf.setFont("helvetica", "normal");

  if (strengths.length > 0) {
    strengths.forEach((s) => {
      addWrappedText(`• ${s}`, 20, 170);
    });
  } else {
    addWrappedText("• No major strengths identified.", 20, 170);
  }

  y += 10;

  // ================= PRIORITY IMPROVEMENT =================
  pdf.setFont("helvetica", "bold");
  pdf.text("Priority Improvement Area", 15, y);
  y += 10;

  pdf.setFont("helvetica", "normal");
  addWrappedText(`Weakest Skill: ${weakestSkill}`, 20, 170);
  y += 5;

  actionPlan.forEach((step) => {
    addWrappedText(`• ${step}`, 20, 170);
  });

  y += 10;

  // ================= WHY SECTION =================
  pdf.setFont("helvetica", "bold");
  pdf.text("Why This Prediction?", 15, y);
  y += 10;

  pdf.setFont("helvetica", "normal");

  if (reasons.length > 0) {
    reasons.forEach((r) => {
      addWrappedText(`• ${r}`, 20, 170);
    });
  } else {
    addWrappedText(
      "• Good overall performance across evaluated parameters.",
      20,
      170
    );
  }

  y += 10;

  // ================= VIDEO SECTION =================
  if (videos.length > 0) {
    pdf.setFont("helvetica", "bold");
    checkPageOverflow(15);
    pdf.text("Recommended Learning Resources", 15, y);
    y += 10;

    pdf.setFont("helvetica", "normal");

    videos.forEach((v) => {
      addWrappedText(`• ${v.title}`, 20, 170);
      pdf.setTextColor(37, 99, 235);
      addWrappedText(v.url, 25, 165);
      pdf.setTextColor(0, 0, 0);
      y += 5;
    });
  }

  // ================= FOOTER WITH PAGE NUMBERS =================
  const totalPages = pdf.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(10);
    pdf.setTextColor(120);
    pdf.text(
      `Generated by Smart Placement Prediction System | Page ${i} of ${totalPages}`,
      105,
      pdf.internal.pageSize.height - 10,
      { align: "center" }
    );
  }

  pdf.save(`${studentName || "placement"}_prediction_report.pdf`);
};

  /* ================= SMART ANALYSIS ================= */

  const riskLevel =
    confidence >= 75
      ? { label: "Low", display: "Low Risk" }
      : confidence >= 40
        ? { label: "Moderate", display: "Moderate Risk" }
        : { label: "High", display: "High Risk" };

  const strengths: string[] = [];

  if (academicConfidence >= 60)
    strengths.push("Strong academic foundation");

  if (mockConfidence >= 70)
    strengths.push("Strong mock drive performance");

  if (data.internships > 0)
    strengths.push("Industry exposure through internships");

  if (data.HistoryOfBacklogs === 0)
    strengths.push("Clean academic record with no backlogs");

  /* --------- Weak Area Detection --------- */

  const skillAreas = [
    { name: "Aptitude", score: data.aptitudeScore },
    { name: "Machine Test", score: data.machineTestScore },
    { name: "Interview", score: data.mockInterviewScore },
  ];

  skillAreas.sort((a, b) => a.score - b.score);

  const weakestSkill = skillAreas[0].name;

  /* --------- Action Plan --------- */

  let actionPlan: string[] = [];

  if (weakestSkill === "Aptitude") {
    actionPlan = [
      "Practice quantitative aptitude daily (1 hour)",
      "Solve timed mock tests twice per week",
      "Focus on data interpretation and logical reasoning"
    ];
  }

  if (weakestSkill === "Machine Test") {
    actionPlan = [
      "Practice DSA problems daily",
      "Work on time-based coding challenges",
      "Build 1 mini project to improve coding confidence"
    ];
  }

  if (weakestSkill === "Interview") {
    actionPlan = [
      "Prepare HR & behavioral questions",
      "Practice mock interviews weekly",
      "Record and review communication skills"
    ];
  }

  const riskStyles = {
    Low: {
      bg: "bg-green-100",
      text: "text-green-700",
      border: "border-green-400",
    },
    Moderate: {
      bg: "bg-yellow-100",
      text: "text-yellow-700",
      border: "border-yellow-400",
    },
    High: {
      bg: "bg-red-100",
      text: "text-red-700",
      border: "border-red-400",
    },
  };

  const riskUI = riskStyles[riskLevel.label];


  const getYouTubeId = (url: string) => {
    const match = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/
    );
    return match ? match[1] : "";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* HEADER CARD */}
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-800">
            Placement Prediction Result
          </h1>

          <div className="mt-6">
            <p className="text-sm text-slate-500 uppercase tracking-wide">
              Overall Placement Probability
            </p>
            <p className="text-5xl font-extrabold text-indigo-600 mt-2">
              {confidence}%
            </p>
          </div>

          {/* Risk Badge */}
          <div
            className={`mt-6 inline-block px-6 py-2 rounded-full border ${riskUI.bg} ${riskUI.text} ${riskUI.border}`}
          >
            <span className="font-semibold">
              {riskLevel.display} Risk Category
            </span>
          </div>
        </div>

        {/* PROBABILITY BREAKDOWN */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6 text-center">
            <p className="text-sm text-slate-500 uppercase">
              Academic Strength
            </p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {academicConfidence}%
            </p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 text-center">
            <p className="text-sm text-slate-500 uppercase">
              Mock Performance
            </p>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {mockConfidence}%
            </p>
          </div>
        </div>

        {/* STRENGTHS & IMPROVEMENTS */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-green-700 mb-4">
              Strengths
            </h3>
            <ul className="space-y-2 text-slate-700">
              {strengths.length > 0 ? (
                strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-green-500">✔</span>
                    <span>{s}</span>
                  </li>
                ))
              ) : (
                <li className="text-slate-500">
                  No major strengths identified.
                </li>
              )}
            </ul>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-yellow-700 mb-4">
              Priority Improvement
            </h3>
            <p className="mb-3">
              Weakest Area:{" "}
              <span className="font-semibold">{weakestSkill}</span>
            </p>

            <ul className="space-y-2 text-slate-700">
              {actionPlan.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-yellow-500">•</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* WHY SECTION */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Why This Prediction?
          </h3>
          <ul className="space-y-2 text-slate-700">
            {reasons.length > 0 ? (
              reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-indigo-500">•</span>
                  <span>{r}</span>
                </li>
              ))
            ) : (
              <li className="text-slate-500">
                Good overall performance across evaluated parameters.
              </li>
            )}
          </ul>
        </div>

        {/* VIDEO SECTION */}
        {videos.length > 0 && (
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-6">
              Recommended Learning Resources
            </h3>

            <div className="grid md:grid-cols-3 gap-6">
              {videos.map((v) => (
                <a
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl overflow-hidden border hover:shadow-lg transition duration-300 bg-white"
                >
                  <img
                    src={`https://img.youtube.com/vi/${getYouTubeId(v.url)}/hqdefault.jpg`}
                    alt={v.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-4">
                    <p className="font-semibold text-sm">
                      {v.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {v.reason}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {v.channel}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="flex gap-4">
          <button
            onClick={downloadPDF}
            className="flex-1 border border-indigo-600 text-indigo-600 py-3 rounded-xl hover:bg-indigo-50 transition"
          >
            Download PDF Report
          </button>

          <button
            onClick={() => router.push("/student/dashboard")}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition"
          >
            Back to Dashboard
          </button>
        </div>

      </div>
    </div>
  );
}