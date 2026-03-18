"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/axios";

type FormState = {
  cgpa: string;
  attendance: string;
  internships: string;
  historyOfBacklogs: string;
  aptitudeScore: string;
  machineTestScore: string;
  mockInterviewScore: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const fieldConfig: Record<
  keyof FormState,
  { label: string; min: number; max: number; step: number }
> = {
  cgpa: { label: "CGPA (0 – 10)", min: 0, max: 10, step: 0.01 },
  attendance: { label: "Attendance (%)", min: 0, max: 100, step: 0.1 },
  internships: { label: "Internships", min: 0, max: 10, step: 1 },
  historyOfBacklogs: { label: "History of Backlogs", min: 0, max: 20, step: 1 },
  aptitudeScore: { label: "Aptitude Score (0 – 30)", min: 0, max: 30, step: 1 },
  machineTestScore: { label: "Machine Test Score (0 – 30)", min: 0, max: 30, step: 1 },
  mockInterviewScore: { label: "Mock Interview Score", min: 0, max: 100, step: 1 },
};

export default function PredictPage() {
  const router = useRouter();
  const { isLoaded, userId, getToken } = useAuth();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [noMockScores, setNoMockScores] = useState(false);

  const [form, setForm] = useState<FormState>({
    cgpa: "",
    attendance: "",
    internships: "",
    historyOfBacklogs: "",
    aptitudeScore: "",
    machineTestScore: "",
    mockInterviewScore: "",
  });

  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (!isLoaded) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    setLoading(false);
  }, [isLoaded, userId, router]);

  const validateField = (name: keyof FormState, value: string) => {
    if (value === "") {
      return "This field is required";
    }

    const num = Number(value);
    const cfg = fieldConfig[name];

    if (Number.isNaN(num)) {
      return "Invalid number";
    }

    if (num < cfg.min || num > cfg.max) {
      return `${cfg.label} must be between ${cfg.min} and ${cfg.max}`;
    }

    return "";
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const field = name as keyof FormState;

    setForm((prev) => ({ ...prev, [field]: value }));

    const errorMsg = validateField(field, value);

    setErrors((prev) => ({
      ...prev,
      [field]: errorMsg || undefined,
    }));
  };

  const trackPrediction = () => {
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", "prediction_submit", {
        event_category: "placement_prediction",
        event_label: "Predict Placement Button",
      });
    }
  };

  const handleSubmit = async () => {
    let newErrors: Errors = {};


    for (const key in form) {

      if (
        noMockScores &&
        (key === "aptitudeScore" ||
          key === "machineTestScore" ||
          key === "mockInterviewScore")
      ) {
        continue;
      }
      const error = validateField(
        key as keyof FormState,
        form[key as keyof FormState]
      );

      if (error) {
        newErrors[key as keyof FormState] = error;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    trackPrediction();

    try {
      setSubmitting(true);

      const token = await getToken({ template: "backend" });

      const payload = {
        ...Object.fromEntries(
          Object.entries(form).map(([k, v]) => [k, Number(v)])
        ),
        noMockScores,
      };

      const res = await api.post("/predict", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      router.push(`/student/result?id=${res.data._id}`);
    } catch (err: any) {
      console.error("PREDICT ERROR:", err.response?.data || err);

      alert(
        err.response?.data?.message ||
        "Prediction failed. Please check inputs."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow">
        {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <button onClick={() => router.back()} className="text-sm text-slate-500 hover:text-slate-700 mb-1 flex items-center gap-1">
                            ← Back
                        </button>
                        <h1 className="text-2xl font-semibold">ATS Score Analysis</h1>
                    </div>
                </div>
        <h1 className="text-2xl font-semibold mb-6">
          New Placement Prediction
        </h1>

        <div className="mb-6 flex items-center gap-3">
          <input
            type="checkbox"
            checked={noMockScores}
            onChange={(e) => setNoMockScores(e.target.checked)}
            className="h-4 w-4"
          />
          <label className="text-sm text-slate-700">
            I haven't taken placement mock tests yet
          </label>
        </div>

        {noMockScores && (
          <p className="text-xs text-slate-500 mt-1">
            Prediction will be based only on academic performance.
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(fieldConfig).map(([name, cfg]) => {

            if (
              noMockScores &&
              (name === "aptitudeScore" ||
                name === "machineTestScore" ||
                name === "mockInterviewScore")
            ) {
              return null;
            }
            const field = name as keyof FormState;
            const hasError = !!errors[field];

            const showTestHeader = name === "aptitudeScore";

            return (
              <>
                {showTestHeader && (
                  <div className="md:col-span-2 mt-4 mb-1">
                    <p className="text-sm text-slate-600 font-medium">
                      Enter your best score in the following test fields
                    </p>
                  </div>
                )}

                <div key={name}>
                  <label className="block text-sm mb-1">
                    {cfg.label}
                  </label>

                  <input
                    name={name}
                    value={form[field]}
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

                  {hasError && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors[field]}
                    </p>
                  )}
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

      {/* Remove number input arrows */}
      <style jsx global>{`
        .no-spinner::-webkit-outer-spin-button,
        .no-spinner::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }

        .no-spinner {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
}