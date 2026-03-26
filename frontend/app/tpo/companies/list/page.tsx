"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/axios";

type Company = {
  _id: string;
  name: string;
  visitDate: string;
  salary: number | null;
  status: "active" | "closed" | "archived";
  eligibleStudentCount: number;
};

export default function CompaniesListPage() {
  const router = useRouter();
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

  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  // ============================================
  // INITIAL LOAD & ROLE CHECK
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

        // Load companies
        const companiesRes = await api.get("/company", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setCompanies(companiesRes.data);
      } catch (error) {
        console.error("LOAD ERROR:", error);
        router.replace("/unauthorized");
      } finally {
        setLoading(false);
      }
    };

    checkAndLoad();
  }, [isSignedIn, userId, getToken, router]);

  // ============================================
  // DELETE/ARCHIVE COMPANY
  // ============================================

  const handleDelete = async (companyId: string, companyName: string) => {
    if (!confirm(`Are you sure you want to archive "${companyName}"?`)) {
      return;
    }

    try {
      setDeleting(companyId);
      const token = await getToken({ template: "backend" });

      await api.delete(`/company/${companyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCompanies((prev) =>
        prev.map((c) =>
          c._id === companyId ? { ...c, status: "archived" } : c
        )
      );
    } catch (error) {
      console.error("DELETE ERROR:", error);
      alert("Failed to archive company");
    } finally {
      setDeleting(null);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading companies...
      </div>
    );
  }

  if (role !== "tpo") return null;

  // ============================================
  // EMPTY STATE
  // ============================================

  if (companies.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          {/* HEADER */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
                Company Opportunities
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Manage and track visiting companies
              </p>
            </div>

            <div className="flex gap-3 w-full md:w-auto">
              <button
                onClick={() => router.push("/tpo/dashboard")}
                className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
              >
                ← Dashboard
              </button>

              <button
                onClick={() => router.push("/tpo/companies")}
                className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
              >
                ➕ New Company
              </button>

              <button
                onClick={() => signOut(() => router.push("/sign-in"))}
                className="flex-1 md:flex-none bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition text-sm"
              >
                Logout
              </button>
            </div>
          </div>

          {/* EMPTY STATE CARD */}
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <p className="text-slate-500 mb-6">
              No companies created yet. Start by creating a new opportunity!
            </p>

            <button
              onClick={() => router.push("/tpo/companies")}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Create First Company
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN LAYOUT
  // ============================================

  // Separate companies by status
  const activeCompanies = companies.filter((c) => c.status === "active");
  const closedCompanies = companies.filter((c) => c.status === "closed");
  const archivedCompanies = companies.filter((c) => c.status === "archived");

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Company Opportunities
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {companies.length} total companies
            </p>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={() => router.push("/tpo/dashboard")}
              className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
            >
              ← Dashboard
            </button>

            <button
              onClick={() => router.push("/tpo/companies")}
              className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
            >
              ➕ New Company
            </button>

            <button
              onClick={() => signOut(() => router.push("/sign-in"))}
              className="flex-1 md:flex-none bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition text-sm"
            >
              Logout
            </button>
          </div>
        </div>

        {/* ACTIVE COMPANIES */}
        {activeCompanies.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              Active Opportunities ({activeCompanies.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeCompanies.map((company) => (
                <CompanyCard
                  key={company._id}
                  company={company}
                  onEdit={() => router.push(`/tpo/companies/${company._id}`)}
                  onDelete={() => handleDelete(company._id, company.name)}
                  isDeleting={deleting === company._id}
                />
              ))}
            </div>
          </div>
        )}

        {/* CLOSED COMPANIES */}
        {closedCompanies.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
              Closed Opportunities ({closedCompanies.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {closedCompanies.map((company) => (
                <CompanyCard
                  key={company._id}
                  company={company}
                  onEdit={() => router.push(`/tpo/companies/${company._id}`)}
                  onDelete={() => handleDelete(company._id, company.name)}
                  isDeleting={deleting === company._id}
                  disabled
                />
              ))}
            </div>
          </div>
        )}

        {/* ARCHIVED COMPANIES */}
        {archivedCompanies.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-slate-400 rounded-full"></span>
              Archived Opportunities ({archivedCompanies.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {archivedCompanies.map((company) => (
                <CompanyCard
                  key={company._id}
                  company={company}
                  onEdit={() => router.push(`/tpo/companies/${company._id}`)}
                  onDelete={() => handleDelete(company._id, company.name)}
                  isDeleting={deleting === company._id}
                  disabled
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// COMPANY CARD COMPONENT
// ============================================

function CompanyCard({
  company,
  onEdit,
  onDelete,
  isDeleting,
  disabled = false,
}: {
  company: Company;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
  disabled?: boolean;
}) {
  const visitDate = new Date(company.visitDate);
  const isUpcoming =
    visitDate.getTime() > new Date().getTime();

  return (
    <div
      className={`bg-white rounded-lg shadow p-4 border-l-4 transition ${
        disabled
          ? "border-l-slate-400 opacity-75"
          : isUpcoming
            ? "border-l-green-500"
            : "border-l-orange-500"
      }`}
    >
      {/* Company Name */}
      <h3 className="text-base font-semibold text-slate-900 mb-2">
        {company.name}
      </h3>

      {/* Visit Date */}
      <p className="text-xs text-slate-600 mb-2">
        📅 {visitDate.toLocaleDateString('en-GB')} at{" "}
        {visitDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </p>

      {/* Salary */}
      {company.salary && (
        <p className="text-xs text-slate-600 mb-2">
          💰 ₹{company.salary} LPA
        </p>
      )}

      {/* Eligible Students */}
      <p className="text-xs text-slate-600 mb-2">
        👨‍🎓 {company.eligibleStudentCount} eligible student{company.eligibleStudentCount !== 1 ? 's' : ''}
      </p>

      {/* Status Badge */}
      <div className="mb-3">
        <span
          className={`text-xs font-semibold px-2 py-1 rounded-full ${
            company.status === "active"
              ? "bg-green-100 text-green-700"
              : company.status === "closed"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-slate-100 text-slate-700"
          }`}
        >
          {company.status.charAt(0).toUpperCase() +
            company.status.slice(1)}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={onEdit}
          disabled={disabled || isDeleting}
          className="flex-1 text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 py-1 rounded hover:bg-indigo-100 transition disabled:opacity-50"
        >
          ✏️ Edit
        </button>

        <button
          onClick={onDelete}
          disabled={disabled || isDeleting}
          className="flex-1 text-xs bg-red-50 text-red-700 border border-red-200 py-1 rounded hover:bg-red-100 transition disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "🗑️ Delete"}
        </button>
      </div>
    </div>
  );
}
