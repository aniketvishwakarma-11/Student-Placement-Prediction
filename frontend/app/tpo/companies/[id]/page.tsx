"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/axios";

const VALID_STREAMS = ["CS", "IT", "MECHATRONICS", "AIML", "ECS"];

export default function EditCompanyPage() {
  const router = useRouter();
  const params = useParams();
  const { isSignedIn, userId, getToken } = useFirebaseAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await fetch('/api/auth/logout', { method: 'POST' });
      localStorage.removeItem('firebaseToken');
      router.push('/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const companyId = params.id as string;

  // ============================================
  // FORM STATE
  // ============================================

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [role, setRole] = useState<string | null>(null);

  // 📝 COMPANY DETAILS
  const [companyName, setCompanyName] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [salary, setSalary] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  // ✅ ELIGIBILITY CRITERIA
  const [cgpaMin, setCgpaMin] = useState("6.5");
  const [cgpaMax, setCgpaMax] = useState("10");
  const [sscMin, setSscMin] = useState("");
  const [hscMin, setHscMin] = useState("");
  const [selectedStreams, setSelectedStreams] = useState<string[]>(VALID_STREAMS);
  const [attendanceMin, setAttendanceMin] = useState("75");
  const [maxBacklogsAllowed, setMaxBacklogsAllowed] = useState("0");
  const [minInternships, setMinInternships] = useState("0");

  // 📊 ERROR & SUCCESS STATES
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // ============================================
  // INITIAL LOAD & AUTHORIZATION
  // ============================================

  useEffect(() => {
    if (!isSignedIn) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    const checkAndLoad = async () => {
      try {
        const token = await getToken();

        // Check role
        const profileRes = await api.get("/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (profileRes.data.role !== "tpo") {
          router.replace("/unauthorized");
          return;
        }

        setRole("tpo");

        // Load company details
        const companyRes = await api.get(`/company/${companyId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const company = companyRes.data;

        // Populate form
        setCompanyName(company.name);
        setVisitDate(new Date(company.visitDate).toISOString().slice(0, 16));
        setSalary(company.salary ? company.salary.toString() : "");
        setDescription(company.description || "");
        setWebsite(company.website || "");
        setContactEmail(company.contactEmail || "");

        const criteria = company.eligibilityCriteria;
        setCgpaMin(criteria.cgpaMin.toString());
        setCgpaMax(criteria.cgpaMax.toString());
        setSscMin(criteria.sscMin ? criteria.sscMin.toString() : "");
        setHscMin(criteria.hscMin ? criteria.hscMin.toString() : "");
        setSelectedStreams(criteria.streams || VALID_STREAMS);
        setAttendanceMin(criteria.attendanceMin.toString());
        setMaxBacklogsAllowed(criteria.maxBacklogsAllowed.toString());
        setMinInternships(criteria.minInternships.toString());

        setLoading(false);
      } catch (error) {
        console.error("LOAD ERROR:", error);
        router.replace("/unauthorized");
      }
    };

    checkAndLoad();
  }, [isSignedIn, userId, getToken, router, companyId]);

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!companyName.trim()) newErrors.companyName = "Company name is required";
    if (!visitDate) newErrors.visitDate = "Visit date is required";

    const cgpaMinNum = parseFloat(cgpaMin);
    const cgpaMaxNum = parseFloat(cgpaMax);

    if (isNaN(cgpaMinNum) || cgpaMinNum < 0 || cgpaMinNum > 10) {
      newErrors.cgpaMin = "CGPA min must be between 0-10";
    }
    if (isNaN(cgpaMaxNum) || cgpaMaxNum < 0 || cgpaMaxNum > 10) {
      newErrors.cgpaMax = "CGPA max must be between 0-10";
    }
    if (cgpaMinNum > cgpaMaxNum) {
      newErrors.cgpaMin = "CGPA min must be less than max";
    }

    if (selectedStreams.length === 0) {
      newErrors.streams = "Select at least one stream";
    }

    const attendanceNum = parseFloat(attendanceMin);
    if (isNaN(attendanceNum) || attendanceNum < 0 || attendanceNum > 100) {
      newErrors.attendanceMin = "Attendance must be between 0-100";
    }

    const backlogsNum = parseInt(maxBacklogsAllowed);
    if (isNaN(backlogsNum) || backlogsNum < 0) {
      newErrors.maxBacklogsAllowed = "Backlogs must be 0 or positive";
    }

    const internshipsNum = parseInt(minInternships);
    if (isNaN(internshipsNum) || internshipsNum < 0) {
      newErrors.minInternships = "Internships must be 0 or positive";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // SUBMIT FORM
  // ============================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!validateForm()) {
      setErrorMsg("Please fix the errors above");
      return;
    }

    try {
      setSubmitting(true);
      const token = await getToken({ template: "backend" });

      const payload = {
        name: companyName.trim(),
        visitDate: new Date(visitDate).toISOString(),
        salary: salary ? parseFloat(salary) : null,
        description: description.trim() || null,
        website: website.trim() || null,
        contactEmail: contactEmail.trim() || null,

        cgpaMin: parseFloat(cgpaMin),
        cgpaMax: parseFloat(cgpaMax),
        sscMin: sscMin ? parseFloat(sscMin) : null,
        hscMin: hscMin ? parseFloat(hscMin) : null,
        streams: selectedStreams,
        attendanceMin: parseFloat(attendanceMin),
        maxBacklogsAllowed: parseInt(maxBacklogsAllowed),
        minInternships: parseInt(minInternships),
      };

      await api.put(`/company/${companyId}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccessMsg(`✅ "${companyName}" updated successfully!`);

      setTimeout(() => {
        router.push("/tpo/companies/list");
      }, 1500);
    } catch (error: any) {
      console.error("SUBMIT ERROR:", error);
      setErrorMsg(
        error.response?.data?.message ||
          "Failed to update company. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================
  // STREAM SELECTION
  // ============================================

  const toggleStream = (stream: string) => {
    setSelectedStreams((prev) =>
      prev.includes(stream)
        ? prev.filter((s) => s !== stream)
        : [...prev, stream]
    );
  };

  // ============================================
  // GET TODAY'S DATE MIN
  // ============================================

  const getTodayMin = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString().slice(0, 16);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading company details...
      </div>
    );
  }

  if (role !== "tpo") return null;

  // ============================================
  // RENDER FORM
  // ============================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Edit Company Opportunity
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Update company details and eligibility criteria
            </p>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={() => router.push("/tpo/companies/list")}
              className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
            >
              ← Back to List
            </button>

            <button
              onClick={() => signOut(() => router.push("/sign-in"))}
              className="flex-1 md:flex-none bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition text-sm"
            >
              Logout
            </button>
          </div>
        </div>

        {/* ALERTS */}
        {successMsg && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {errorMsg}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 md:p-8">
          {/* ========== COMPANY DETAILS SECTION ========== */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Company Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Company Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.companyName
                      ? "border-red-500 focus:ring-red-500"
                      : "border-slate-300 focus:ring-indigo-500"
                  }`}
                />
                {errors.companyName && (
                  <p className="text-red-500 text-xs mt-1">{errors.companyName}</p>
                )}
              </div>

              {/* Visit Date */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Visit Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  min={getTodayMin()}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.visitDate
                      ? "border-red-500 focus:ring-red-500"
                      : "border-slate-300 focus:ring-indigo-500"
                  }`}
                />
                {errors.visitDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.visitDate}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Salary */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Salary (LPA) <span className="text-slate-400 text-xs">(optional)</span>
                </label>
                <input
                  type="number"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  step="0.1"
                  min="0"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Contact Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Contact Email <span className="text-slate-400 text-xs">(optional)</span>
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Website */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Website <span className="text-slate-400 text-xs">(optional)</span>
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Description <span className="text-slate-400 text-xs">(optional)</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* ========== ELIGIBILITY CRITERIA SECTION ========== */}
          <div className="mb-8 border-t pt-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Eligibility Criteria</h2>

            {/* CGPA Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  CGPA Min <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={cgpaMin}
                  onChange={(e) => setCgpaMin(e.target.value)}
                  min="0"
                  max="10"
                  step="0.1"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.cgpaMin
                      ? "border-red-500 focus:ring-red-500"
                      : "border-slate-300 focus:ring-indigo-500"
                  }`}
                />
                {errors.cgpaMin && (
                  <p className="text-red-500 text-xs mt-1">{errors.cgpaMin}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  CGPA Max <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={cgpaMax}
                  onChange={(e) => setCgpaMax(e.target.value)}
                  min="0"
                  max="10"
                  step="0.1"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.cgpaMax
                      ? "border-red-500 focus:ring-red-500"
                      : "border-slate-300 focus:ring-indigo-500"
                  }`}
                />
                {errors.cgpaMax && (
                  <p className="text-red-500 text-xs mt-1">{errors.cgpaMax}</p>
                )}
              </div>
            </div>

            {/* ACADEMIC PERCENTAGES (Optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  SSC % Min <span className="text-slate-400 text-xs">(optional)</span>
                </label>
                <input
                  type="number"
                  value={sscMin}
                  onChange={(e) => setSscMin(e.target.value)}
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  HSC % Min <span className="text-slate-400 text-xs">(optional)</span>
                </label>
                <input
                  type="number"
                  value={hscMin}
                  onChange={(e) => setHscMin(e.target.value)}
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* STREAM SELECTION */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Eligible Streams <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {VALID_STREAMS.map((stream) => (
                  <button
                    key={stream}
                    type="button"
                    onClick={() => toggleStream(stream)}
                    className={`py-2 px-3 rounded-lg border transition ${
                      selectedStreams.includes(stream)
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-700 border-slate-300 hover:border-indigo-400"
                    }`}
                  >
                    {stream}
                  </button>
                ))}
              </div>
              {errors.streams && (
                <p className="text-red-500 text-xs mt-1">{errors.streams}</p>
              )}
            </div>

            {/* ATTENDANCE & BACKLOGS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Attendance Min (%) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={attendanceMin}
                  onChange={(e) => setAttendanceMin(e.target.value)}
                  min="0"
                  max="100"
                  step="0.1"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.attendanceMin
                      ? "border-red-500 focus:ring-red-500"
                      : "border-slate-300 focus:ring-indigo-500"
                  }`}
                />
                {errors.attendanceMin && (
                  <p className="text-red-500 text-xs mt-1">{errors.attendanceMin}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Max Backlogs Allowed <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={maxBacklogsAllowed}
                  onChange={(e) => setMaxBacklogsAllowed(e.target.value)}
                  min="0"
                  step="1"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.maxBacklogsAllowed
                      ? "border-red-500 focus:ring-red-500"
                      : "border-slate-300 focus:ring-indigo-500"
                  }`}
                />
                {errors.maxBacklogsAllowed && (
                  <p className="text-red-500 text-xs mt-1">{errors.maxBacklogsAllowed}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Min Internships Required <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={minInternships}
                  onChange={(e) => setMinInternships(e.target.value)}
                  min="0"
                  step="1"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.minInternships
                      ? "border-red-500 focus:ring-red-500"
                      : "border-slate-300 focus:ring-indigo-500"
                  }`}
                />
                {errors.minInternships && (
                  <p className="text-red-500 text-xs mt-1">{errors.minInternships}</p>
                )}
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting ? "Updating..." : "✅ Update Opportunity"}
            </button>

            <button
              type="button"
              onClick={() => router.push("/tpo/companies/list")}
              className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg hover:bg-slate-300 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
