"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useUser } from "@/hooks/useUser";
import jsPDF from "jspdf";
import api from "@/lib/axios";

// ─── Types ────────────────────────────────────────────────────────────────────
type AIAnalysis = {
  verdict: string;
  keyFactors: string[];
  biggestRisk: string;
  quickWins: string[];
  timelineEstimate: string;
  model?: string; // Track which AI model was used (cloudflare or gemini)
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

// ─── Video library ────────────────────────────────────────────────────────────
const videoLibrary = {
  Aptitude: [
    { level: "Beginner", min: 0, max: 10, title: "Basic Quantitative Aptitude for Beginners", channel: "Placement Preparation", url: "https://www.youtube.com/watch?v=rRABH8uiGDU" },
    { level: "Intermediate", min: 11, max: 20, title: "Aptitude Practice for Placement Tests", channel: "Code Step By Step", url: "https://youtu.be/hlyal4sR0m8" },
    { level: "Advanced", min: 21, max: 30, title: "Advanced Aptitude Mock Tests", channel: "CareerRide", url: "https://youtu.be/ETiRE7N7pEI" },
  ],
  "Machine Test": [
    { level: "Beginner", min: 0, max: 10, title: "DSA Basics for Beginners", channel: "CodeWithHarry", url: "https://www.youtube.com/watch?v=8hly31xKli0" },
    { level: "Intermediate", min: 4, max: 7, title: "Machine Coding Round Preparation", channel: "Maddy Zhang", url: "https://youtu.be/3mpavnlrXQM" },
    { level: "Advanced", min: 8, max: 10, title: "Advanced Coding Interview Problems", channel: "Sahil Agrawaal", url: "https://youtu.be/UAg5zf0lNKk" },
  ],
  Interview: [
    { level: "Beginner", min: 0, max: 30, title: "HR Interview Questions for Freshers", channel: "Simplilearn", url: "https://www.youtube.com/watch?v=1mHjMNZZvFo" },
    { level: "Intermediate", min: 30, max: 60, title: "Behavioral Interview Preparation Guide", channel: "Aleena Rais Live", url: "https://youtu.be/EW4dEzfBst0" },
    { level: "Advanced", min: 60, max: 100, title: "Advanced Mock Interview Simulation", channel: "Apna College", url: "https://youtu.be/vU3dL1cNqgQ" },
  ],
};

const getYouTubeId = (url?: string) => {
  if (!url) return "";
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  return match ? match[1] : "";
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function ResultClient() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id");
  const { getToken } = useFirebaseAuth();
  const { user } = useUser();

  const studentName = user?.displayName || user?.email || "Student";
  const studentEmail = user?.email || "N/A";

  const [data, setData] = useState<any>(null);

  // AI Analysis state
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Chat state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load result
  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const token = await getToken({ template: "backend" });
        // 🔹 AGGRESSIVE CACHE BUSTING: Add headers and params
        const res = await api.get("/predict", {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Cache-Control": "no-cache, no-store, must-revalidate, max-age=0",
            "Pragma": "no-cache",
            "Expires": "0",
          },
          params: { t: Date.now() }, // Force fresh request
        });
        const found = res.data.find((p: any) => p._id === id);
        if (found) {
          console.log(`✅ Found prediction: ${found._id} created ${found.createdAt}`);
          setData(found);
        } else {
          console.warn(`⚠️ Prediction ID not found in response: ${id}`);
          console.log("Available predictions:", res.data.map((p: any) => `${p._id} (${p.createdAt})`));
        }
      } catch (err) {
        console.error("RESULT LOAD ERROR:", err);
      }
    };
    load();
  }, [id, getToken]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, chatOpen]);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading…
      </div>
    );
  }

  // ─── Derived values ─────────────────────────────────────────────────────
  const confidence = Math.round(data.probability * 100);
  const academicConfidence = Math.round(data.academic_probability * 100);
  const academicOnly = data.mock_probability === null || data.mock_probability === undefined;
  const mockConfidence = academicOnly ? 0 : Math.round(data.mock_probability * 100);

  const riskLevel =
    confidence >= 75
      ? { label: "Low" as const, display: "Low Risk" }
      : confidence >= 40
        ? { label: "Moderate" as const, display: "Moderate Risk" }
        : { label: "High" as const, display: "High Risk" };

  const riskStyles = {
    Low: { bg: "bg-green-100", text: "text-green-700", border: "border-green-400" },
    Moderate: { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-400" },
    High: { bg: "bg-red-100", text: "text-red-700", border: "border-red-400" },
  };
  const riskUI = riskStyles[riskLevel.label];

  // ─── Enhanced Strengths Analysis ─────────────────────────────────────────
  const strengths: string[] = [];
  
  // Academic strengths
  if (academicConfidence >= 80) strengths.push("Excellent academic foundation");
  else if (academicConfidence >= 60) strengths.push("Strong academic foundation");
  
  // Mock performance strengths
  if (!academicOnly) {
    if (mockConfidence >= 80) strengths.push("Outstanding mock test performance");
    else if (mockConfidence >= 70) strengths.push("Strong mock test performance");
    else if (mockConfidence >= 50) strengths.push("Decent technical aptitude in mock tests");
    
    // Skill-specific strengths
    const skillAreas = [
      { name: "Aptitude", score: data.aptitudeScore, min: 20, max: 30 },
      { name: "Machine Test", score: data.machineTestScore, min: 7, max: 10 },
      { name: "Interview", score: data.mockInterviewScore, min: 65, max: 100 },
    ];
    
    const strongSkills = skillAreas.filter(s => s.score >= s.min); // Score meets or exceeds minimum threshold
    strongSkills.forEach(skill => {
      if (skill.name === "Aptitude" && data.aptitudeScore >= 20) strengths.push(`Solid ${skill.name} abilities (Score: ${skill.score}/${skill.max})`);
      else if (skill.name === "Machine Test" && data.machineTestScore >= 7) strengths.push(`Competent ${skill.name} skills (Score: ${skill.score}/${skill.max})`);
      else if (skill.name === "Interview" && data.mockInterviewScore >= 65) strengths.push(`Good ${skill.name} readiness (Score: ${skill.score}/${skill.max})`);
    });
  }
  
  // Experience strengths
  if (data.internships > 1) strengths.push("Extensive industry exposure with multiple internships");
  else if (data.internships === 1) strengths.push("Industry exposure through internship experience");
  
  if (data.HistoryOfBacklogs === 0) strengths.push("Clean academic record with no backlogs");
  
  // Overall confidence strength
  if (confidence >= 75) strengths.push("High overall placement probability - well-prepared for placements");
  else if (confidence >= 50) strengths.push("Moderate placement prospects with room for targeted improvements");
  
  // Ensure at least 3 strengths are always present
  if (strengths.length === 0) {
    strengths.push("Academic profile data available for analysis");
    strengths.push("Foundation for placement readiness established");
  }
  if (strengths.length === 1) {
    strengths.push("Platform to build and showcase professional growth");
  }
  if (strengths.length === 2) {
    if (!academicOnly) {
      strengths.push("Technical assessment attempts recorded for improvement tracking");
    } else {
      strengths.push("Core academic metrics provide baseline for development");
    }
  }

  // Remove duplicates and limit to top strengths
  const uniqueStrengths = Array.from(new Map(strengths.map(s => [s, s])).values()).slice(0, 5);

  const skillAreas = academicOnly
    ? []
    : [
      { name: "Aptitude", score: data.aptitudeScore, maxScore: 30 },
      { name: "Machine Test", score: data.machineTestScore, maxScore: 10 },
      { name: "Interview", score: data.mockInterviewScore, maxScore: 100 },
    ];
  skillAreas.sort((a, b) => (a.score / a.maxScore) - (b.score / b.maxScore));
  const weakestSkill = skillAreas.length > 0 ? skillAreas[0].name : null;

  let actionPlan: string[] = [];
  if (weakestSkill === "Aptitude")
    actionPlan = [
      "Practice quantitative aptitude daily (1 hour)",
      "Solve timed mock tests twice per week",
      "Focus on data interpretation and logical reasoning",
    ];
  if (weakestSkill === "Machine Test")
    actionPlan = [
      "Practice DSA problems daily",
      "Work on time-based coding challenges",
      "Build 1 mini project to improve coding confidence",
    ];
  if (weakestSkill === "Interview")
    actionPlan = [
      "Prepare HR & behavioral questions",
      "Practice mock interviews weekly",
      "Record and review communication skills",
    ];

  const skillScores = academicOnly
    ? []
    : [
      { name: "Aptitude", score: data.aptitudeScore, maxScore: 30 },
      { name: "Machine Test", score: data.machineTestScore, maxScore: 10 },
      { name: "Interview", score: data.mockInterviewScore, maxScore: 100 },
    ];
  skillScores.sort((a, b) => (a.score / a.maxScore) - (b.score / b.maxScore));
  const weakestSkills = skillScores.slice(0, 2);

  const videos = academicOnly
    ? []
    : weakestSkills
      .map((skill) => {
        const library =
          videoLibrary[skill.name as keyof typeof videoLibrary];
        const selected = library.find(
          (v) => skill.score >= v.min && skill.score <= v.max
        );
        if (!selected) return null;
        return {
          ...selected,
          reason: `Recommended because your ${skill.name} score is ${skill.score}, which needs improvement.`,
        };
      })
      .filter(Boolean);

  // ─── AI Analysis handler ─────────────────────────────────────────────────
  const handleGenerateAI = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const token = await getToken({ template: "backend" });
      const res = await api.post("/predict/ai-analysis", data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAiAnalysis(res.data);
    } catch (err: any) {
      setAiError(err.response?.data?.detail || err.response?.data?.error || "AI analysis failed. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  // ─── Chat handler ────────────────────────────────────────────────────────
  const handleSendChat = async () => {
    const msg = chatInput.trim();
    if (!msg || chatLoading) return;

    const newHistory: ChatMessage[] = [
      ...chatHistory,
      { role: "user", content: msg },
    ];
    setChatHistory(newHistory);
    setChatInput("");
    setChatLoading(true);

    try {
      const token = await getToken({ template: "backend" });
      const res = await api.post(
        "/predict/chat",
        {
          resultData: data,
          history: chatHistory,
          message: msg,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChatHistory([
        ...newHistory,
        { role: "assistant", content: res.data.reply },
      ]);
    } catch {
      setChatHistory([
        ...newHistory,
        {
          role: "assistant",
          content: "Sorry, I couldn't process that. Please try again.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // ─── PDF ─────────────────────────────────────────────────────────────────
  const downloadPDF = () => {
    const pdf = new jsPDF();
    let y = 20;
    const pageHeight = pdf.internal.pageSize.height;

    const checkPageOverflow = (extra = 10) => {
      if (y + extra > pageHeight - 20) {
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

    pdf.setFillColor(63, 81, 181);
    pdf.rect(0, 0, 210, 40, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.text("PLACEMENT PREDICTION REPORT", 105, 22, { align: "center" });
    pdf.setFontSize(11);
    pdf.text("Machine Learning Based Career Assessment", 105, 30, { align: "center" });
    pdf.setTextColor(0, 0, 0);
    y = 55;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("Candidate Information", 15, y);
    y += 10;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.text(`Name: ${studentName}`, 20, y);
    y += 8;
    pdf.text(`Email: ${studentEmail}`, 20, y);
    y += 15;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.text("Overall Placement Probability", 15, y);
    y += 12;
    const cc: [number, number, number] =
      confidence >= 70
        ? [34, 197, 94]
        : confidence >= 40
          ? [234, 179, 8]
          : [220, 38, 38];
    pdf.setTextColor(...cc);
    pdf.setFontSize(28);
    pdf.text(`${confidence}%`, 20, y);
    pdf.setTextColor(0, 0, 0);
    y += 20;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("Probability Breakdown", 15, y);
    y += 10;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.text(`Academic Strength: ${academicConfidence}%`, 20, y);
    y += 8;
    if (academicOnly) {
      pdf.text("Mock Performance: Not Provided", 20, y);
      y += 8;
    } else {
      pdf.text(`Mock Performance: ${mockConfidence}%`, 20, y);
    }
    y += 15;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("Academic Profile", 15, y);
    y += 10;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.text(`CGPA: ${data.cgpa}`, 20, y);
    y += 8;
    pdf.text(`Backlogs: ${data.HistoryOfBacklogs === 0 ? "None" : data.HistoryOfBacklogs}`, 20, y);
    y += 8;
    pdf.text(`Internships: ${data.internships === 0 ? "None" : data.internships}`, 20, y);
    y += 15;

    if (!academicOnly) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(14);
      pdf.text("Technical Assessment Scores", 15, y);
      y += 10;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(12);
      pdf.text(`Aptitude Score: ${data.aptitudeScore}/30`, 20, y);
      y += 8;
      pdf.text(`Machine Test Score: ${data.machineTestScore}/10`, 20, y);
      y += 8;
      pdf.text(`Interview Score: ${data.mockInterviewScore}/100`, 20, y);
      y += 15;
    }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("Strengths", 15, y);
    y += 10;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    uniqueStrengths.length > 0
      ? uniqueStrengths.forEach((s) => addWrappedText(`• ${s}`, 20, 170))
      : addWrappedText("• Building your strength profile - complete assessments to identify key strengths.", 20, 170);
    y += 10;

    if (!academicOnly && weakestSkill) {
      pdf.setFont("helvetica", "bold");
      pdf.text("Priority Improvement Area", 15, y);
      y += 10;
      pdf.setFont("helvetica", "normal");
      pdf.text(`Weakest Skill: ${weakestSkill}`, 20, y);
      y += 10;
      actionPlan.forEach((step) => addWrappedText(`• ${step}`, 20, 170));
      y += 10;
    }

    if (!academicOnly && videos.length > 0) {
      pdf.setFont("helvetica", "bold");
      checkPageOverflow(15);
      pdf.text("Recommended Learning Resources", 15, y);
      y += 10;
      pdf.setFont("helvetica", "normal");
      videos.forEach((v) => {
        if (!v) return;
        addWrappedText(`• ${v.title}`, 20, 170);
        pdf.setTextColor(37, 99, 235);
        addWrappedText(v.url, 25, 165);
        pdf.setTextColor(0, 0, 0);
        y += 4;
      });
    }

    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(10);
      pdf.setTextColor(120);
      pdf.text(
        `Generated by Smart Placement Prediction System | Page ${i} of ${totalPages}`,
        105,
        pageHeight - 10,
        { align: "center" }
      );
    }
    pdf.save(`${studentName}_Placement_Report.pdf`);
  };

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* HEADER - Elegant Design */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur-xl opacity-10"></div>
          <div className="relative bg-white rounded-3xl shadow-lg p-8 md:p-12 text-center border border-slate-100">
            <div className="inline-block mb-4 px-4 py-1 bg-indigo-50 rounded-full border border-indigo-200">
              <p className="text-xs font-semibold text-indigo-700">Placement Assessment</p>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3">Your Placement Prediction</h1>
            <p className="text-slate-500 mb-8">Based on your academic performance and technical assessments</p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-8">
              <div className="text-center">
                <p className="text-sm font-medium text-slate-500 mb-2">Overall Probability</p>
                <div className="text-6xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  {confidence}%
                </div>
              </div>
              <div className="hidden md:block w-px h-16 bg-slate-200"></div>
              <div className="text-left">
                <div className={`inline-block px-4 py-2 rounded-xl font-semibold ${riskUI.bg} ${riskUI.text} border ${riskUI.border}`}>
                  {riskLevel.display} Risk
                </div>
                <p className="text-sm text-slate-500 mt-3">
                  {confidence >= 75 ? "You're well-positioned for placements" : 
                   confidence >= 50 ? "Focus on targeted improvements" :
                   "Work on building your profile"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PROBABILITY BREAKDOWN - Cleaner Design */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow p-8 border border-slate-100 hover:shadow-md transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Academic Score</h3>
              <div className="text-2xl">🎓</div>
            </div>
            <p className="text-4xl font-bold text-green-600 mb-2">{academicConfidence}%</p>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{width: `${academicConfidence}%`}}></div>
            </div>
            <p className="text-xs text-slate-500 mt-3">Based on CGPA and academic records</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-8 border border-slate-100 hover:shadow-md transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Performance Score</h3>
              <div className="text-2xl">⚡</div>
            </div>
            <p className="text-4xl font-bold text-blue-600 mb-2">{academicOnly ? "—" : `${mockConfidence}%`}</p>
            {!academicOnly && (
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{width: `${mockConfidence}%`}}></div>
              </div>
            )}
            <p className="text-xs text-slate-500 mt-3">
              {academicOnly ? "Based on academic profile only" : "Aptitude, coding & interview performance"}
            </p>
          </div>
        </div>

        {/* STRENGTHS & AREAS */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow p-8 border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="text-3xl">💪</div>
              <h2 className="text-xl font-bold text-slate-900">Your Strengths</h2>
            </div>
            <ul className="space-y-3">
              {uniqueStrengths.map((s, i) => (
                <li key={i} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                  <span className="text-green-600 font-semibold flex-shrink-0 mt-0.5">→</span>
                  <span className="text-slate-700 text-sm">{s}</span>
                </li>
              ))}
            </ul>
          </div>
          {!academicOnly && (
            <div className="bg-white rounded-2xl shadow p-8 border border-slate-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="text-3xl">🎯</div>
                <h2 className="text-xl font-bold text-slate-900">Focus Area</h2>
              </div>
              <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-sm text-slate-600">Weakest Assessment</p>
                <p className="text-2xl font-bold text-yellow-700 mt-1">{weakestSkill}</p>
              </div>
              <ul className="space-y-2">
                {actionPlan.map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="text-yellow-600 font-bold">✓</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* DETAILED BREAKDOWN */}
        {!academicOnly && (
          <div className="bg-white rounded-2xl shadow p-8 border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Assessment Scores</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-blue-50 border border-blue-200">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl">📐</span>
                  <span className="text-xs font-semibold text-blue-600 uppercase">Aptitude</span>
                </div>
                <div className="text-3xl font-bold text-slate-900">{data.aptitudeScore}<span className="text-lg text-slate-400">/30</span></div>
                <div className="mt-4 w-full bg-blue-100 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full bg-blue-500" style={{width: `${(data.aptitudeScore/30)*100}%`}}></div>
                </div>
              </div>
              <div className="p-6 rounded-xl bg-purple-50 border border-purple-200">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl">💻</span>
                  <span className="text-xs font-semibold text-purple-600 uppercase">Coding</span>
                </div>
                <div className="text-3xl font-bold text-slate-900">{data.machineTestScore}<span className="text-lg text-slate-400">/10</span></div>
                <div className="mt-4 w-full bg-purple-100 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full bg-purple-500" style={{width: `${(data.machineTestScore/10)*100}%`}}></div>
                </div>
              </div>
              <div className="p-6 rounded-xl bg-pink-50 border border-pink-200">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl">🗣️</span>
                  <span className="text-xs font-semibold text-pink-600 uppercase">Communication</span>
                </div>
                <div className="text-3xl font-bold text-slate-900">{data.mockInterviewScore}<span className="text-lg text-slate-400">/100</span></div>
                <div className="mt-4 w-full bg-pink-100 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full bg-pink-500" style={{width: `${(data.mockInterviewScore/100)*100}%`}}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ACADEMIC PROFILE */}
        <div className="bg-white rounded-2xl shadow p-8 border border-slate-100">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Academic Profile</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <span className="text-slate-600">CGPA</span>
                <span className="text-2xl font-bold text-slate-900">{data.cgpa}</span>
              </div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <span className="text-slate-600">Backlogs</span>
                <span className={`text-xl font-bold ${data.HistoryOfBacklogs === 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {data.HistoryOfBacklogs === 0 ? '✓ None' : data.HistoryOfBacklogs}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Internships</span>
                <span className="text-xl font-bold text-slate-900">{data.internships}</span>
              </div>
            </div>
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200">
              <p className="text-sm text-indigo-700 font-semibold mb-3">Academic Summary</p>
              <p className="text-slate-700 text-sm leading-relaxed">
                {data.cgpa >= 3.5 
                  ? "Strong academic foundation. You're competitive for quality placements. Now focus on technical skills." 
                  : data.cgpa >= 3.0 
                  ? "Solid academics. Leverage your strengths in other areas like projects and communication." 
                  : "Focus on building a strong portfolio through projects and practical skills to compensate."}
              </p>
            </div>
          </div>
        </div>

        {/* ── AI ANALYSIS ──────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow p-8 border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="text-3xl">✨</div>
                <h2 className="text-xl font-bold text-slate-900">AI-Powered Insights</h2>
                {aiAnalysis?.model && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                    {aiAnalysis.model.charAt(0).toUpperCase() + aiAnalysis.model.slice(1)}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-500 mt-2">Deep analysis of your placement readiness</p>
            </div>
            {!aiAnalysis && (
              <button
                onClick={handleGenerateAI}
                disabled={aiLoading}
                className="flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-violet-700 transition disabled:opacity-60 whitespace-nowrap"
              >
                {aiLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Generating…
                  </>
                ) : (
                  "Generate Analysis"
                )}
              </button>
            )}
            {aiAnalysis && (
              <button
                onClick={() => setAiAnalysis(null)}
                className="text-sm text-slate-500 hover:text-indigo-600 font-medium transition"
              >
                Generate New
              </button>
            )}
          </div>

          {/* Error */}
          {aiError && (
            <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
              {aiError}
            </p>
          )}

          {/* Placeholder */}
          {!aiAnalysis && !aiLoading && !aiError && (
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center bg-slate-50">
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-slate-600 font-medium mb-1">Ready for deeper insights?</p>
              <p className="text-sm text-slate-500">Click "Generate Analysis" to unlock AI-powered recommendations tailored to your profile</p>
            </div>
          )}

          {/* Loading skeleton */}
          {aiLoading && (
            <div className="space-y-3 animate-pulse">
              <div className="h-4 bg-slate-100 rounded w-3/4" />
              <div className="h-4 bg-slate-100 rounded w-1/2" />
              <div className="h-4 bg-slate-100 rounded w-2/3" />
            </div>
          )}

          {/* AI Result */}
          {aiAnalysis && (
            <div className="space-y-5">
              {/* Verdict */}
              <div className="bg-violet-50 border border-violet-200 rounded-xl px-5 py-4">
                <p className="text-xs font-semibold text-violet-500 uppercase mb-1">
                  Verdict
                </p>
                <p className="text-slate-700 text-sm">{aiAnalysis.verdict}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Key Factors */}
                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-2">
                    📌 Key Factors
                  </p>
                  <ul className="space-y-2">
                    {aiAnalysis.keyFactors.map((f, i) => (
                      <li key={i} className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quick Wins */}
                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-2">
                    ⚡ Quick Wins (Next 30 Days)
                  </p>
                  <ul className="space-y-2">
                    {aiAnalysis.quickWins.map((w, i) => (
                      <li key={i} className="text-xs text-slate-600 bg-green-50 border border-green-100 rounded-lg px-3 py-2">
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Biggest Risk + Timeline */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  <p className="text-xs font-semibold text-red-500 uppercase mb-1">
                    Biggest Risk
                  </p>
                  <p className="text-sm text-slate-700">{aiAnalysis.biggestRisk}</p>
                </div>
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3">
                  <p className="text-xs font-semibold text-indigo-500 uppercase mb-1">
                    Readiness Timeline
                  </p>
                  <p className="text-sm text-slate-700">{aiAnalysis.timelineEstimate}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* VIDEOS */}
        {!academicOnly && videos.length > 0 && (
          <div className="bg-white rounded-2xl shadow p-8 border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-2">📚 Recommended Resources</h2>
            <p className="text-sm text-slate-500 mb-6">Videos to help improve your weakest areas</p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.filter(Boolean).map((v, i) => (
                <a key={i}
                  href={v!.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl overflow-hidden border border-slate-200 hover:border-indigo-300 hover:shadow-lg transition duration-300 bg-white group"
                >
                  <div className="relative overflow-hidden h-40">
                    <img
                      src={`https://img.youtube.com/vi/${getYouTubeId(v!.url)}/hqdefault.jpg`}
                      alt={v!.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition">
                        <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"></path></svg>
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-sm text-slate-900 mb-1 line-clamp-2">{v!.title}</h4>
                    <p className="text-xs text-slate-500 mb-2">{v!.channel}</p>
                    <p className="text-xs text-indigo-600 font-medium">{v!.reason}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button
            onClick={downloadPDF}
            className="flex-1 flex items-center justify-center gap-2 border-2 border-slate-300 text-slate-700 py-3 px-4 rounded-xl font-semibold hover:bg-slate-50 hover:border-slate-400 transition duration-200"
          >
            <span>📄</span> Download Report
          </button>
          <button
            onClick={() => router.push("/student/dashboard")}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition duration-200"
          >
            <span>→</span> Back to Dashboard
          </button>
        </div>

      </div>

      {/* ── FLOATING CHAT BUTTON WITH TOOLTIP ────────────────────────────── */}
      <div className="fixed bottom-6 right-6 z-40">
        {/* Creative Tooltip Message */}
        <div className="absolute bottom-20 right-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg p-3 shadow-lg text-sm font-medium w-48 mb-2 animate-bounce whitespace-normal">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🤖</span>
            <span>PlacementGPT</span>
          </div>
          <p className="text-indigo-100 text-xs leading-relaxed">
            Ask me anything about your result, scores, or how to improve! Available 24/7 💡
          </p>
          <div className="absolute -bottom-2 right-4 w-4 h-4 bg-gradient-to-r from-indigo-600 to-purple-600 transform rotate-45"></div>
        </div>

        {/* Chat Button */}
        <button
          onClick={() => setChatOpen(true)}
          className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-110 z-40 text-2xl relative group"
          title="Chat with AI Counselor"
        >
          💬
          <div className="absolute top-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white animate-pulse"></div>
        </button>
      </div>

      {/* ── CHAT PANEL ────────────────────────────────────────────────────── */}
      {chatOpen && (
        <div className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 w-full sm:w-96 h-[520px] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col z-50 border border-slate-200">

          {/* Chat Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-indigo-600 rounded-t-2xl">
            <div>
              <p className="text-white font-semibold text-sm">
                PlacementGPT
              </p>
              <p className="text-indigo-200 text-xs">
                Ask anything about your result
              </p>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="text-white hover:text-indigo-200 text-lg"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {chatHistory.length === 0 && (
              <div className="text-center text-slate-400 text-xs mt-6 space-y-2">
                <p className="text-2xl">🎓</p>
                <p>
                  Hi! I can answer questions about your placement result,
                  scores, and how to improve.
                </p>
                <div className="flex flex-col gap-1.5 mt-3">
                  {[
                    "Why is my score this low?",
                    "What should I focus on first?",
                    "How long to improve my chances?",
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => setChatInput(q)}
                      className="text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-1.5 hover:bg-indigo-100 transition text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatHistory.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-slate-100 text-slate-700 rounded-bl-sm"
                  }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 px-3 py-2 rounded-2xl rounded-bl-sm">
                  <div className="flex gap-1 items-center h-4">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-3 border-t flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
              placeholder="Ask about your result…"
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-400"
            />
            <button
              onClick={handleSendChat}
              disabled={chatLoading || !chatInput.trim()}
              className="bg-indigo-600 text-white px-3 py-2 rounded-xl text-xs hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
