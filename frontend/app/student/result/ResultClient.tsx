"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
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
    { level: "Intermediate", min: 11, max: 20, title: "Machine Coding Round Preparation", channel: "Maddy Zhang", url: "https://youtu.be/3mpavnlrXQM" },
    { level: "Advanced", min: 21, max: 30, title: "Advanced Coding Interview Problems", channel: "Sahil Agrawaal", url: "https://youtu.be/UAg5zf0lNKk" },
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
  const { getToken } = useAuth();
  const { user } = useUser();

  const studentName = user?.fullName || "Student";
  const studentEmail = user?.primaryEmailAddress?.emailAddress || "N/A";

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
        const res = await api.get("/predict", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const found = res.data.find((p: any) => p._id === id);
        if (found) setData(found);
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

  const strengths: string[] = [];
  if (academicConfidence >= 60) strengths.push("Strong academic foundation");
  if (!academicOnly && mockConfidence >= 70) strengths.push("Strong mock drive performance");
  if (data.internships > 0) strengths.push("Industry exposure through internships");
  if (data.HistoryOfBacklogs === 0) strengths.push("Clean academic record with no backlogs");

  const skillAreas = academicOnly
    ? []
    : [
      { name: "Aptitude", score: data.aptitudeScore },
      { name: "Machine Test", score: data.machineTestScore },
      { name: "Interview", score: data.mockInterviewScore },
    ];
  skillAreas.sort((a, b) => a.score - b.score);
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
      { name: "Aptitude", score: data.aptitudeScore },
      { name: "Machine Test", score: data.machineTestScore },
      { name: "Interview", score: data.mockInterviewScore },
    ];
  skillScores.sort((a, b) => a.score - b.score);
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
    pdf.text("Strengths", 15, y);
    y += 10;
    pdf.setFont("helvetica", "normal");
    strengths.length > 0
      ? strengths.forEach((s) => addWrappedText(`• ${s}`, 20, 170))
      : addWrappedText("• No major strengths identified.", 20, 170);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* HEADER */}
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
          <div className={`mt-6 inline-block px-6 py-2 rounded-full border ${riskUI.bg} ${riskUI.text} ${riskUI.border}`}>
            <span className="font-semibold">{riskLevel.display} Risk Category</span>
          </div>
        </div>

        {/* PROBABILITY BREAKDOWN */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6 text-center">
            <p className="text-sm text-slate-500 uppercase">Academic Strength</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {academicConfidence}%
            </p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 text-center">
            <p className="text-sm text-slate-500 uppercase">Mock Performance</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {academicOnly ? "N/A" : `${mockConfidence}%`}
            </p>
            {academicOnly && (
              <p className="text-xs text-slate-500 mt-3">
                Result based only on academic performance because mock test data was not provided.
              </p>
            )}
          </div>
        </div>

        {/* STRENGTHS & IMPROVEMENTS */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-green-700 mb-4">Strengths</h3>
            <ul className="space-y-2 text-slate-700">
              {strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-green-500">✔</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          {!academicOnly && (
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
          )}
        </div>

        {/* ── AI ANALYSIS ──────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-800">
                  ✨ AI Analysis
                </h3>
                {aiAnalysis?.model && (
                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-medium capitalize">
                    {aiAnalysis.model}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {aiAnalysis?.model 
                  ? `Powered by ${aiAnalysis.model === 'cloudflare' ? 'Cloudflare Workers AI' : 'Gemini'} — deeper insight into your result`
                  : "Powered by AI — deeper insight into your result"
                }
              </p>
            </div>
            {!aiAnalysis && (
              <button
                onClick={handleGenerateAI}
                disabled={aiLoading}
                className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-violet-700 transition disabled:opacity-60"
              >
                {aiLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Analysing…
                  </>
                ) : (
                  "Generate Analysis"
                )}
              </button>
            )}
            {aiAnalysis && (
              <button
                onClick={() => setAiAnalysis(null)}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                Regenerate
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
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center">
              <p className="text-slate-400 text-sm">
                Click "Generate Analysis" to get an AI-powered breakdown of your result
              </p>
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
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-6">
              Recommended Learning Resources
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {videos.filter(Boolean).map((v, i) => (
                <a key={i}
                  href={v!.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl overflow-hidden border hover:shadow-lg transition duration-300 bg-white"
                >
                  <img
                    src={`https://img.youtube.com/vi/${getYouTubeId(v!.url)}/hqdefault.jpg`}
                    alt={v!.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-4">
                    <p className="font-semibold text-sm">{v!.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{v!.reason}</p>
                    <p className="text-xs text-slate-500 mt-1">{v!.channel}</p>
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

      {/* ── FLOATING CHAT BUTTON ──────────────────────────────────────────── */}
      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-6 right-6 bg-indigo-600 text-white w-14 h-14 rounded-full shadow-xl flex items-center justify-center hover:bg-indigo-700 transition z-40 text-2xl"
        title="Chat with AI Counselor"
      >
        💬
      </button>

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