"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/axios";
import ResumeUploadModal from "@/components/ResumeUploadModal";


type ResumeData = {
    atsScore: number;
    cgpa: number;
    hsc_percentage: number;
    ssc_percentage: number;
    internships: number;
    projects: number;
    skills: string[];
    stream: string;
};

// ATS improvement tips based on score range
const getTips = (score: number, data: ResumeData) => {
    const tips: { category: string; tip: string; priority: "high" | "medium" | "low" }[] = [];

    if (score < 40) {
        tips.push({ category: "Overall", tip: "Your resume needs significant improvement. Focus on all areas below.", priority: "high" });
    }

    if (data.skills.length < 8) {
        tips.push({ category: "Skills", tip: `You have ${data.skills.length} skills listed. Add more relevant technical skills (aim for 10+) to improve ATS ranking.`, priority: "high" });
    } else if (data.skills.length < 12) {
        tips.push({ category: "Skills", tip: `Good skill count (${data.skills.length}). Try adding a few more domain-specific tools or frameworks.`, priority: "medium" });
    } else {
        tips.push({ category: "Skills", tip: `Strong skills section with ${data.skills.length} skills listed. Keep it updated.`, priority: "low" });
    }

    if (data.internships === 0) {
        tips.push({ category: "Internships", tip: "No internships found. Add internship experience — even short ones significantly boost ATS scores.", priority: "high" });
    } else if (data.internships === 1) {
        tips.push({ category: "Internships", tip: "1 internship found. Try to complete another internship to strengthen your profile.", priority: "medium" });
    } else {
        tips.push({ category: "Internships", tip: `${data.internships} internships found. Great! Make sure each is well-described with impact metrics.`, priority: "low" });
    }

    if (data.projects < 2) {
        tips.push({ category: "Projects", tip: "Very few projects found. Add at least 2–3 solid projects with tech stack and outcomes described.", priority: "high" });
    } else if (data.projects < 4) {
        tips.push({ category: "Projects", tip: `${data.projects} projects found. Adding 1–2 more projects with measurable outcomes will help.`, priority: "medium" });
    } else {
        tips.push({ category: "Projects", tip: `${data.projects} projects found. Ensure each project mentions technologies used and impact.`, priority: "low" });
    }

    if (data.cgpa < 6.5) {
        tips.push({ category: "CGPA", tip: `CGPA of ${data.cgpa} is below average for most companies. Focus on improving it alongside other areas.`, priority: "high" });
    } else if (data.cgpa < 7.5) {
        tips.push({ category: "CGPA", tip: `CGPA of ${data.cgpa} is decent. Many companies filter at 7.0+, so you're in a good range.`, priority: "medium" });
    } else {
        tips.push({ category: "Academic", tip: `Strong CGPA of ${data.cgpa}. Make sure it's prominent on your resume.`, priority: "low" });
    }

    tips.push({ category: "Keywords", tip: "Tailor your resume keywords to match the job description for each application. ATS systems rank keyword matches.", priority: score < 60 ? "high" : "medium" });
    tips.push({ category: "Format", tip: "Use a clean single-column layout, standard fonts, and avoid tables/graphics — ATS parsers struggle with complex formatting.", priority: "medium" });
    tips.push({ category: "Quantify", tip: "Add numbers to your achievements. E.g., 'Improved performance by 30%' scores better than 'Improved performance'.", priority: score < 70 ? "high" : "medium" });

    return tips.sort((a, b) => {
        const order = { high: 0, medium: 1, low: 2 };
        return order[a.priority] - order[b.priority];
    });
};

const priorityConfig = {
    high: { label: "High Priority", color: "text-red-700 bg-red-50 border-red-200" },
    medium: { label: "Medium", color: "text-amber-700 bg-amber-50 border-amber-200" },
    low: { label: "Good", color: "text-green-700 bg-green-50 border-green-200" },
};

const getScoreColor = (score: number) => {
    if (score >= 75) return { bar: "bg-green-500", text: "text-green-600", label: "Excellent" };
    if (score >= 50) return { bar: "bg-amber-500", text: "text-amber-600", label: "Average" };
    return { bar: "bg-red-500", text: "text-red-600", label: "Needs Work" };
};

export default function ATSPage() {
    const router = useRouter();
    const { getToken } = useAuth();

    const [resume, setResume] = useState<ResumeData | null>(null);
    const [loading, setLoading] = useState(true);
    const [noResume, setNoResume] = useState(false);

    const [showUpload, setShowUpload] = useState(false);


    const refetch = async () => {
        try {
            setLoading(true);
            const token = await getToken({ template: "backend" });
            const resumeRes = await api.get("/resume/me", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setResume(resumeRes.data);
            setNoResume(false);
        } catch {
            setNoResume(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const init = async () => {
            try {
                const token = await getToken({ template: "backend" });

                const profileRes = await api.get("/profile", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (profileRes.data.role !== "student") {
                    router.replace("/unauthorized");
                    return;
                }

                const resumeRes = await api.get("/resume/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setResume(resumeRes.data);
            } catch (err: any) {
                if (err.response?.status === 404) {
                    setNoResume(true);
                } else {
                    router.replace("/unauthorized");
                }
            } finally {
                setLoading(false);
            }
        };

        init();
    }, [getToken, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-slate-600">
                Loading ATS data...
            </div>
        );
    }

    if (noResume || !resume) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
                {showUpload && (
                    <ResumeUploadModal
                        onSuccess={() => {
                            setShowUpload(false);
                            refetch();
                        }}
                        onClose={() => setShowUpload(false)}
                    />
                )}
                <div className="bg-white rounded-xl shadow p-10 text-center max-w-md">
                    <div className="text-5xl mb-4">📄</div>
                    <h2 className="text-xl font-semibold mb-2">No Resume Found</h2>
                    <p className="text-slate-500 mb-6">Upload your resume to see your ATS score and improvement tips.</p>
                    <button
                        onClick={() => setShowUpload(true)}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
                    >
                        Upload Resume
                    </button>
                </div>
            </div>
        );
    }

    const score = resume.atsScore;
    const scoreConfig = getScoreColor(score);
    const tips = getTips(score, resume);

    return (
        <div className="min-h-screen bg-slate-50 p-6 sm:p-8">
            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <button onClick={() => router.back()} className="text-sm text-slate-500 hover:text-slate-700 mb-1 flex items-center gap-1">
                            ← Back
                        </button>
                        <h1 className="text-2xl font-semibold">ATS Score Analysis</h1>
                    </div>

                    {/* ✅ Update Resume button */}
                    <button
                        onClick={() => setShowUpload(true)}
                        className="flex items-center gap-2 border border-indigo-300 text-indigo-700 bg-indigo-50 px-4 py-2 rounded-lg hover:bg-indigo-100 transition text-sm font-medium"
                    >
                        📄 Update Resume
                    </button>
                </div>

                {/* Score Card */}
                <div className="bg-white rounded-2xl shadow p-8 mb-6">
                    <div className="flex flex-col sm:flex-row items-center gap-8">

                        {/* Circular Score */}
                        <div className="relative flex items-center justify-center w-36 h-36 shrink-0">
                            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="10" />
                                <circle
                                    cx="50" cy="50" r="42" fill="none"
                                    stroke={score >= 75 ? "#22c55e" : score >= 50 ? "#f59e0b" : "#ef4444"}
                                    strokeWidth="10"
                                    strokeDasharray={`${(score / 100) * 264} 264`}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute text-center">
                                <p className={`text-3xl font-bold ${scoreConfig.text}`}>{score}</p>
                                <p className="text-xs text-slate-400">/ 100</p>
                            </div>
                        </div>

                        {/* Score Info */}
                        <div className="flex-1 text-center sm:text-left">
                            <p className={`text-lg font-semibold ${scoreConfig.text} mb-1`}>{scoreConfig.label}</p>
                            <p className="text-slate-500 text-sm mb-5">
                                {score >= 75
                                    ? "Your resume performs well with ATS systems. A few tweaks can make it even stronger."
                                    : score >= 50
                                        ? "Your resume is average. Follow the tips below to improve your ranking."
                                        : "Your resume needs significant work. Prioritize the high-priority tips below."}
                            </p>

                            {/* Stats Row */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {[
                                    { label: "CGPA", value: resume.cgpa },
                                    { label: "Internships", value: resume.internships },
                                    { label: "Projects", value: resume.projects },
                                    { label: "Skills", value: resume.skills.length },
                                ].map((s) => (
                                    <div key={s.label} className="bg-slate-50 rounded-lg p-3 text-center">
                                        <p className="text-xl font-semibold text-slate-800">{s.value}</p>
                                        <p className="text-xs text-slate-500">{s.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Skills */}
                <div className="bg-white rounded-2xl shadow p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4">🛠 Detected Skills</h2>
                    <div className="flex flex-wrap gap-2">
                        {resume.skills.map((skill) => (
                            <span key={skill} className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm px-3 py-1 rounded-full capitalize">
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Improvement Tips */}
                <div className="bg-white rounded-2xl shadow p-6">
                    <h2 className="text-lg font-semibold mb-1">💡 How to Improve Your ATS Score</h2>
                    <p className="text-sm text-slate-500 mb-5">Sorted by priority — fix high priority items first.</p>

                    <div className="flex flex-col gap-3">
                        {tips.map((tip, i) => {
                            const config = priorityConfig[tip.priority];
                            return (
                                <div key={i} className={`border rounded-xl p-4 ${config.color}`}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm font-semibold">{tip.category}</span>
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${config.color}`}>
                                            {config.label}
                                        </span>
                                    </div>
                                    <p className="text-sm">{tip.tip}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
            {showUpload && (
                <ResumeUploadModal
                    onSuccess={() => {
                        setShowUpload(false);
                        refetch();
                    }}
                    onClose={() => setShowUpload(false)}
                />
            )}
        </div>
    );
}