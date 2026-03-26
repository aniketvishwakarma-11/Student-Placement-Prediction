"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/axios";

type ProfileData = {
    cgpa: number;
    attendance: number;
    internships: number;
    historyOfBacklogs: number;
    profileCompleted: boolean;
};

type FormState = {
    aptitudeScore: string;
    machineTestScore: string;
    mockInterviewScore: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const fieldConfig: Record<keyof FormState, { label: string; min: number; max: number; step: number }> = {
    aptitudeScore: { label: "Aptitude Score (0 – 30)", min: 0, max: 30, step: 1 },
    machineTestScore: { label: "Machine Test Score (0 – 10)", min: 0, max: 10, step: 1 },
    mockInterviewScore: { label: "Mock Interview Score (0 – 100)", min: 0, max: 100, step: 1 },
};

export default function PredictResumePage() {
    const router = useRouter();
    const { isLoaded, isSignedIn, userId, getToken } = useFirebaseAuth();

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const [profileError, setProfileError] = useState("");

    const [form, setForm] = useState<FormState>({
        aptitudeScore: "",
        machineTestScore: "",
        mockInterviewScore: "",
    });

    const [errors, setErrors] = useState<Errors>({});

    useEffect(() => {
        const init = async () => {
            if (!isSignedIn) return;

            if (!userId) {
                router.replace("/sign-in");
                return;
            }

            try {
                const token = await getToken();

                // 📌 Fetch profile data to verify it's complete
                const profileRes = await api.get("/profile", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (profileRes.data.role !== "student") {
                    router.replace("/unauthorized");
                    return;
                }

                // Check if profile is complete
                if (!profileRes.data.profileCompleted) {
                    setProfileError(
                        "Your profile is incomplete. Please complete your profile with CGPA, Attendance, Internships, and Backlogs before predicting."
                    );
                    // Optionally redirect to profile page after 2 seconds
                    setTimeout(() => {
                        router.replace("/student/profile");
                    }, 2000);
                    return;
                }

                setProfileData({
                    cgpa: profileRes.data.cgpa,
                    attendance: profileRes.data.attendance,
                    internships: profileRes.data.internships,
                    historyOfBacklogs: profileRes.data.historyOfBacklogs,
                    profileCompleted: profileRes.data.profileCompleted,
                });

                setLoading(false);
            } catch (err) {
                console.error("Profile fetch error:", err);
                router.replace("/unauthorized");
            }
        };

        init();
    }, [isSignedIn, userId, getToken, router]);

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

            const payload = {
                aptitudeScore: Number(form.aptitudeScore),
                machineTestScore: Number(form.machineTestScore),
                mockInterviewScore: Number(form.mockInterviewScore),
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
        return <div className="min-h-screen flex items-center justify-center"><p className="text-slate-600">Loading...</p></div>;
    }

    if (profileError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <div className="bg-white p-8 rounded-xl shadow-lg max-w-md">
                    <div className="text-5xl mb-4">⚠️</div>
                    <h1 className="text-2xl font-semibold mb-2 text-slate-800">Profile Incomplete</h1>
                    <p className="text-slate-600 mb-6">{profileError}</p>
                    <button
                        onClick={() => router.push("/student/profile")}
                        className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition"
                    >
                        Go to Profile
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
                </div>

                <h1 className="text-2xl font-semibold mb-2">Resume-Based Prediction</h1>
                <p className="text-slate-500 text-sm mb-6">
                    Using your profile data. Just fill in your mock test scores to complete the prediction.
                </p>

                {/* Profile Data Display */}
                {profileData && (
                    <div className="bg-linear-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg p-5 mb-8">
                        <p className="text-sm font-semibold text-indigo-900 mb-3">📚 Your Profile Data:</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div className="bg-white p-3 rounded border border-indigo-100">
                                <p className="text-xs text-slate-600">CGPA</p>
                                <p className="text-lg font-bold text-indigo-700">{profileData.cgpa ? profileData.cgpa.toFixed(2) : 'N/A'}</p>
                            </div>
                            <div className="bg-white p-3 rounded border border-indigo-100">
                                <p className="text-xs text-slate-600">Attendance</p>
                                <p className="text-lg font-bold text-indigo-700">{profileData.attendance ? profileData.attendance.toFixed(1) : 'N/A'}%</p>
                            </div>
                            <div className="bg-white p-3 rounded border border-indigo-100">
                                <p className="text-xs text-slate-600">Internships</p>
                                <p className="text-lg font-bold text-indigo-700">{profileData.internships}</p>
                            </div>
                            <div className="bg-white p-3 rounded border border-indigo-100">
                                <p className="text-xs text-slate-600">Backlogs</p>
                                <p className="text-lg font-bold text-indigo-700">{profileData.historyOfBacklogs}</p>
                            </div>
                        </div>
                        <p className="text-xs text-slate-600 mt-3">
                            💡 Want to update these values?{" "}
                            <button
                                onClick={() => router.push("/student/profile")}
                                className="text-indigo-600 font-semibold hover:underline"
                            >
                                Edit Profile
                            </button>
                        </p>
                    </div>
                )}

                {/* Mock Test Scores Section */}
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-slate-800 mb-1">📝 Mock Test Scores</h2>
                    <p className="text-sm text-slate-600 mb-4">
                        Enter your scores from placement mock tests to complete the prediction model.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {(Object.entries(fieldConfig) as [keyof FormState, typeof fieldConfig[keyof FormState]][]).map(([name, cfg]) => {
                        const hasError = !!errors[name];

                        return (
                            <div key={name}>
                                <label className="block text-sm font-medium text-slate-700 mb-1">{cfg.label}</label>
                                <input
                                    name={name}
                                    value={form[name]}
                                    onChange={handleChange}
                                    type="number"
                                    step={cfg.step}
                                    min={cfg.min}
                                    max={cfg.max}
                                    placeholder={`Between ${cfg.min} and ${cfg.max}`}
                                    className={`w-full border rounded-lg p-2.5 focus:outline-none focus:ring-2 no-spinner ${hasError
                                        ? "border-red-500 focus:ring-red-400"
                                        : "border-slate-300 focus:ring-indigo-500"
                                        }`}
                                />
                                {hasError && <p className="text-xs text-red-600 mt-1">{errors[name]}</p>}
                            </div>
                        );
                    })}
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {submitting ? "🔄 Predicting..." : "🚀 Predict Placement"}
                </button>
            </div>

            <style jsx global>{`
                .no-spinner::-webkit-outer-spin-button,
                .no-spinner::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
                .no-spinner { -moz-appearance: textfield; }
            `}</style>
        </div>
    );
}
