"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/axios";
import ResumeUploadModal from "@/components/ResumeUploadModal";


type ResumeData = {
    cgpa?: number;
    internships?: number;
};

type FormState = {
    attendance: string;
    historyOfBacklogs: string;
    aptitudeScore: string;
    machineTestScore: string;
    mockInterviewScore: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const fieldConfig: Record<keyof FormState, { label: string; min: number; max: number; step: number }> = {
    attendance: { label: "Attendance (%)", min: 0, max: 100, step: 0.1 },
    historyOfBacklogs: { label: "History of Backlogs", min: 0, max: 20, step: 1 },
    aptitudeScore: { label: "Aptitude Score (0 – 30)", min: 0, max: 30, step: 1 },
    machineTestScore: { label: "Machine Test Score (0 – 30)", min: 0, max: 30, step: 1 },
    mockInterviewScore: { label: "Mock Interview Score (0 – 100)", min: 0, max: 100, step: 1 },
};

const mockFields: (keyof FormState)[] = ["aptitudeScore", "machineTestScore", "mockInterviewScore"];

export default function PredictResumePage() {
    const router = useRouter();
    const { isLoaded, userId, getToken } = useAuth();

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [noResume, setNoResume] = useState(false);
    const [resumeData, setResumeData] = useState<ResumeData | null>(null);
    const [noMockScores, setNoMockScores] = useState(false);
    const [showUpload, setShowUpload] = useState(false);

    const [form, setForm] = useState<FormState>({
        attendance: "",
        historyOfBacklogs: "",
        aptitudeScore: "",
        machineTestScore: "",
        mockInterviewScore: "",
    });

    const refetch = async () => {
        try {
            setLoading(true);
            const token = await getToken({ template: "backend" });
            const resumeRes = await api.get("/resume/me", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setResumeData(resumeRes.data);
            setNoResume(false);
        } catch {
            setNoResume(true);
        } finally {
            setLoading(false);
        }
    };
    const [errors, setErrors] = useState<Errors>({});

    useEffect(() => {
        if (!isLoaded) return;

        if (!userId) {
            router.replace("/sign-in");
            return;
        }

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

                try {
                    const resumeRes = await api.get("/resume/me", {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    setResumeData(resumeRes.data);
                } catch (err: any) {
                    if (err.response?.status === 404) {
                        setNoResume(true);
                    }
                }
            } catch {
                router.replace("/unauthorized");
            } finally {
                setLoading(false);
            }
        };

        init();
    }, [isLoaded, userId, getToken, router]);

    const validateField = (name: keyof FormState, value: string) => {
        if (value === "") return "This field is required";
        const num = Number(value);
        const cfg = fieldConfig[name];
        if (isNaN(num)) return "Invalid number";
        if (num < cfg.min || num > cfg.max) return `Must be between ${cfg.min} and ${cfg.max}`;
        return "";
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const field = name as keyof FormState;
        setForm((prev) => ({ ...prev, [field]: value }));
        const errorMsg = validateField(field, value);
        setErrors((prev) => ({ ...prev, [field]: errorMsg || undefined }));
    };

    const handleSubmit = async () => {
        const newErrors: Errors = {};

        for (const key in form) {
            const field = key as keyof FormState;
            if (noMockScores && mockFields.includes(field)) continue;
            const error = validateField(field, form[field]);
            if (error) newErrors[field] = error;
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            setSubmitting(true);
            const token = await getToken({ template: "backend" });

            // Merge resume values + manually entered values
            const payload = {
                cgpa: resumeData?.cgpa ?? 0,
                internships: resumeData?.internships ?? 0,
                attendance: Number(form.attendance),
                historyOfBacklogs: Number(form.historyOfBacklogs),
                aptitudeScore: noMockScores ? 0 : Number(form.aptitudeScore),
                machineTestScore: noMockScores ? 0 : Number(form.machineTestScore),
                mockInterviewScore: noMockScores ? 0 : Number(form.mockInterviewScore),
                noMockScores,
            };

            const res = await api.post("/predict", payload, {
                headers: { Authorization: `Bearer ${token}` },
            });

            router.push(`/student/result?id=${res.data._id}`);
        } catch (err: any) {
            alert(err.response?.data?.message || "Prediction failed. Please check inputs.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!isLoaded || loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (noResume) {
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
                    <p className="text-slate-500 mb-6">Upload your resume so we can pre-fill your academic details.</p>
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

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow">

                <div className="flex items-center justify-between mb-4">
                    <button onClick={() => router.back()} className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1">
                        ← Back
                    </button>

                    {/* ✅ Update Resume button */}
                    <button
                        onClick={() => setShowUpload(true)}
                        className="flex items-center gap-2 border border-purple-300 text-purple-700 bg-purple-50 px-4 py-2 rounded-lg hover:bg-purple-100 transition text-sm font-medium"
                    >
                        📄 Update Resume
                    </button>
                </div>

                <h1 className="text-2xl font-semibold mb-2">Resume-Based Prediction</h1>
                <p className="text-slate-500 text-sm mb-6">
                    We've pre-filled details from your resume. Just fill in the remaining fields.
                </p>

                {/* Pre-filled from resume — read only display */}
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 mb-8">
                    <p className="text-sm font-semibold text-indigo-700 mb-3">✅ Auto-filled from your resume</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {[
                            { label: "CGPA", value: resumeData?.cgpa ?? "—" },
                            { label: "Internships", value: resumeData?.internships ?? "—" },
                        ].map((item) => (
                            <div key={item.label} className="bg-white rounded-lg p-3 border border-indigo-100">
                                <p className="text-xs text-slate-500 mb-0.5">{item.label}</p>
                                <p className="text-lg font-semibold text-slate-800">{item.value}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Mock test toggle */}
                <div className="mb-6 flex items-center gap-3">
                    <input
                        type="checkbox"
                        checked={noMockScores}
                        onChange={(e) => setNoMockScores(e.target.checked)}
                        className="h-4 w-4"
                    />
                    <label className="text-sm text-slate-700">I haven't taken placement mock tests yet</label>
                </div>

                {noMockScores && (
                    <p className="text-xs text-slate-500 -mt-4 mb-6">Prediction will be based only on academic performance.</p>
                )}

                {/* Fields to fill */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(Object.entries(fieldConfig) as [keyof FormState, typeof fieldConfig[keyof FormState]][]).map(([name, cfg]) => {
                        if (noMockScores && mockFields.includes(name)) return null;

                        const hasError = !!errors[name];
                        const showMockHeader = name === "aptitudeScore";

                        return (
                            <>
                                {showMockHeader && !noMockScores && (
                                    <div className="md:col-span-2 mt-4 mb-1">
                                        <p className="text-sm text-slate-600 font-medium">Enter your best score in the following test fields</p>
                                    </div>
                                )}
                                <div key={name}>
                                    <label className="block text-sm mb-1">{cfg.label}</label>
                                    <input
                                        name={name}
                                        value={form[name]}
                                        onChange={handleChange}
                                        type="number"
                                        step={cfg.step}
                                        min={cfg.min}
                                        max={cfg.max}
                                        className={`w-full border rounded-md p-2 no-spinner focus:outline-none ${hasError
                                            ? "border-red-500 focus:ring-1 focus:ring-red-500"
                                            : "border-slate-300 focus:ring-1 focus:ring-indigo-500"
                                            }`}
                                    />
                                    {hasError && <p className="text-xs text-red-600 mt-1">{errors[name]}</p>}
                                </div>
                            </>
                        );
                    })}
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                    {submitting ? "Predicting..." : "Predict Placement"}
                </button>
            </div>

            <style jsx global>{`
        .no-spinner::-webkit-outer-spin-button,
        .no-spinner::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        .no-spinner { -moz-appearance: textfield; }
      `}</style>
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