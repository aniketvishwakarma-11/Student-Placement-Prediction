"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/axios";
import AIResourcesModal from "@/components/AIResourcesModal";

type Company = {
  _id: string;
  name: string;
  visitDate: string;
  salary: number | null;
  description: string | null;
  website: string | null;
  eligibilityDetails: Record<string, boolean>;
};

type SortOption = "date" | "salary" | "name";

export default function OpportunitiesPage() {
  const router = useRouter();
  const { isSignedIn, userId, getToken } = useFirebaseAuth();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);

  const [sortBy, setSortBy] = useState<SortOption>("date");
  const [searchQuery, setSearchQuery] = useState("");

  // AI Resources Modal state
  const [isResourcesModalOpen, setIsResourcesModalOpen] = useState(false);
  const [selectedCompanyForResources, setSelectedCompanyForResources] =
    useState<Company | null>(null);

  // Student profile data for improvement tips
  const [studentProfile, setStudentProfile] = useState<any>(null);

  // ============================================
  // INITIAL LOAD & ROLE CHECK
  // ============================================

  useEffect(() => {
    if (!isSignedIn) {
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

        if (profileRes.data.role !== "student") {
          router.replace("/unauthorized");
          return;
        }

        setRole("student");
        setStudentProfile(profileRes.data);

        // Load eligible companies
        const companiesRes = await api.get("/company/eligible/list", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setCompanies(companiesRes.data);
        applyFiltersAndSort(companiesRes.data, "date", "");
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
  // FILTERING & SORTING
  // ============================================

  const applyFiltersAndSort = (
    data: Company[],
    sort: SortOption,
    query: string
  ) => {
    let filtered = [...data];

    // Search filter
    if (query.trim()) {
      const q = query.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.description?.toLowerCase().includes(q) ?? false)
      );
    }

    // Sort
    if (sort === "date") {
      filtered.sort(
        (a, b) =>
          new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime()
      );
    } else if (sort === "salary") {
      filtered.sort((a, b) => {
        const salaryA = a.salary || 0;
        const salaryB = b.salary || 0;
        return salaryB - salaryA; // Descending
      });
    } else if (sort === "name") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    setFilteredCompanies(filtered);
  };

  const handleSortChange = (newSort: SortOption) => {
    setSortBy(newSort);
    applyFiltersAndSort(companies, newSort, searchQuery);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    applyFiltersAndSort(companies, sortBy, query);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading opportunities...
      </div>
    );
  }

  if (role !== "student") return null;

  // ============================================
  // EMPTY STATE
  // ============================================

  if (companies.length === 0) {
    // Build prioritized action items based on student profile
    const actionItems: Array<{
      priority: number;
      icon: string;
      title: string;
      current: string | number;
      target: string;
      progress: number;
      description: string;
      color: string;
      borderColor: string;
      bgColor: string;
      action: string;
    }> = [];

    // Critical issues first (dealbreakers)
    if (studentProfile?.historyOfBacklogs && studentProfile.historyOfBacklogs > 0) {
      actionItems.push({
        priority: 1,
        icon: "✏️",
        title: "Clear Active Backlogs",
        current: `${studentProfile.historyOfBacklogs} pending`,
        target: "0",
        progress: Math.max(0, (1 - studentProfile.historyOfBacklogs / 5) * 100),
        description:
          "Active backlogs are a dealbreaker for most companies. This is your highest priority.",
        color: "from-orange-600 to-orange-700",
        borderColor: "border-orange-500",
        bgColor: "bg-orange-50",
        action: "Update Profile",
      });
    }

    if (studentProfile?.attendance && studentProfile.attendance < 75) {
      actionItems.push({
        priority: 2,
        icon: "📍",
        title: "Achieve 75% Attendance",
        current: `${studentProfile.attendance.toFixed(1)}%`,
        target: "75%+",
        progress: Math.min(studentProfile.attendance, 100),
        description:
          "75%+ attendance is a hard requirement. Most companies reject candidates below this threshold.",
        color: "from-red-600 to-red-700",
        borderColor: "border-red-500",
        bgColor: "bg-red-50",
        action: "Attend Classes",
      });
    }

    // High impact items
    if (studentProfile?.cgpa && studentProfile.cgpa < 3.0) {
      actionItems.push({
        priority: 3,
        icon: "📊",
        title: "Improve CGPA to 3.0+",
        current: studentProfile.cgpa.toFixed(2),
        target: "3.0+",
        progress: Math.min((studentProfile.cgpa / 3.0) * 100, 100),
        description:
          "Most top companies filter for 3.0+ CGPA. This significantly impacts your eligibility.",
        color: "from-blue-600 to-blue-700",
        borderColor: "border-blue-500",
        bgColor: "bg-blue-50",
        action: "Update Profile",
      });
    }

    if (studentProfile?.internships !== undefined && studentProfile.internships < 1) {
      actionItems.push({
        priority: 4,
        icon: "💼",
        title: "Complete an Internship",
        current: `${studentProfile.internships} completed`,
        target: "1+",
        progress: studentProfile.internships > 0 ? 100 : 0,
        description: "Real-world experience is highly valued by recruiters and sets you apart.",
        color: "from-green-600 to-green-700",
        borderColor: "border-green-500",
        bgColor: "bg-green-50",
        action: "Update Profile",
      });
    }

    if (!studentProfile?.skills || studentProfile.skills.length < 5) {
      actionItems.push({
        priority: 5,
        icon: "🔧",
        title: "Build Technical Skills (5+)",
        current: `${studentProfile?.skills?.length || 0} added`,
        target: "5+",
        progress: Math.min(((studentProfile?.skills?.length || 0) / 5) * 100, 100),
        description:
          "Learn languages, frameworks, and tools relevant to your target roles.",
        color: "from-purple-600 to-purple-700",
        borderColor: "border-purple-500",
        bgColor: "bg-purple-50",
        action: "Update Profile",
      });
    }

    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-semibold mb-2">Opportunities</h1>
          <p className="text-slate-600 mb-8">
            You're not yet eligible for placements, but follow this roadmap to get there.
          </p>

          {/* HERO SECTION */}
          <div className="mb-10 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl p-8 text-white shadow-lg">
            <div className="flex items-start gap-4">
              <div className="text-5xl">🚀</div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Your Path to Placement</h2>
                <p className="text-indigo-100 text-sm mb-4">
                  Complete these prioritized tasks to unlock opportunities. Start with critical issues (dealbreakers)
                  first.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-indigo-500 text-xs px-3 py-1 rounded-full">
                    {actionItems.length} steps to take
                  </span>
                  <span className="bg-indigo-500 text-xs px-3 py-1 rounded-full">
                    Personalized just for you
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* PRIORITY ROADMAP CARDS */}
          <div className="space-y-4 mb-10">
            {actionItems.map((item, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-md hover:shadow-lg transition border-l-4 ${item.borderColor} overflow-hidden`}
              >
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Priority Badge */}
                    <div
                      className={`flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br ${item.color} text-white flex items-center justify-center font-bold text-lg shadow-md`}
                    >
                      {item.priority}
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-2xl">{item.icon}</span>
                        <h3 className="font-bold text-slate-900 text-lg">{item.title}</h3>
                        <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-700 rounded">
                          Priority {item.priority}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 mb-3">{item.description}</p>

                      {/* Progress Bar */}
                      <div className="mb-3">
                        <div className="flex justify-between items-center text-xs mb-1.5">
                          <span className="text-slate-600">
                            <strong>Current:</strong> {item.current}
                          </span>
                          <span className="font-semibold text-indigo-600">
                            <strong>Target:</strong> {item.target}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-500`}
                            style={{ width: `${Math.min(item.progress, 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Quick Action */}
                      <button
                        onClick={() => router.push("/student/profile")}
                        className={`text-xs font-semibold px-4 py-2 rounded-lg bg-gradient-to-r ${item.color} text-white hover:shadow-md transition inline-block`}
                      >
                        → {item.action}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* SUPPORTING METRICS GRID */}
          <div className="mb-10">
            <h3 className="font-bold text-slate-900 mb-4 text-lg">📊 General Requirements</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-white rounded-lg p-4 text-center shadow-sm border border-slate-200">
                <div className="text-2xl mb-1">📊</div>
                <p className="font-semibold text-xs text-slate-900">CGPA</p>
                <p className="text-sm font-bold text-indigo-600">3.0+</p>
              </div>
              <div className="bg-white rounded-lg p-4 text-center shadow-sm border border-slate-200">
                <div className="text-2xl mb-1">📍</div>
                <p className="font-semibold text-xs text-slate-900">Attendance</p>
                <p className="text-sm font-bold text-red-600">75%</p>
              </div>
              <div className="bg-white rounded-lg p-4 text-center shadow-sm border border-slate-200">
                <div className="text-2xl mb-1">✏️</div>
                <p className="font-semibold text-xs text-slate-900">Backlogs</p>
                <p className="text-sm font-bold text-orange-600">0</p>
              </div>
              <div className="bg-white rounded-lg p-4 text-center shadow-sm border border-slate-200">
                <div className="text-2xl mb-1">💼</div>
                <p className="font-semibold text-xs text-slate-900">Internships</p>
                <p className="text-sm font-bold text-green-600">1+</p>
              </div>
              <div className="bg-white rounded-lg p-4 text-center shadow-sm border border-slate-200">
                <div className="text-2xl mb-1">🔧</div>
                <p className="font-semibold text-xs text-slate-900">Skills</p>
                <p className="text-sm font-bold text-purple-600">5+</p>
              </div>
              <div className="bg-white rounded-lg p-4 text-center shadow-sm border border-slate-200">
                <div className="text-2xl mb-1">📚</div>
                <p className="font-semibold text-xs text-slate-900">Projects</p>
                <p className="text-sm font-bold text-cyan-600">2-3</p>
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button
              onClick={() => router.push("/student/profile")}
              className="bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-8 py-3 rounded-lg transition font-semibold shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              📝 Update Your Profile
            </button>
            <button
              onClick={() => router.push("/student/dashboard")}
              className="bg-white border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 px-8 py-3 rounded-lg transition font-semibold shadow-sm hover:shadow-md flex items-center justify-center gap-2"
            >
              📊 View Dashboard Analytics
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN LAYOUT
  // ============================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-semibold mb-8">Opportunities ({filteredCompanies.length})</h1>

        {/* SEARCH & SORT */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search companies..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Sort */}
            <div>
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value as SortOption)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="date">📅 Sort by Visit Date</option>
                <option value="salary">💰 Sort by Salary (High to Low)</option>
                <option value="name">🏢 Sort by Name</option>
              </select>
            </div>
          </div>
        </div>

        {/* COMPANIES GRID */}
        {filteredCompanies.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-slate-500">
              No opportunities match your search criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company) => (
              <CompanyOpportunityCard
                key={company._id}
                company={company}
                onAIResourcesClick={() => {
                  setSelectedCompanyForResources(company);
                  setIsResourcesModalOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* AI Resources Modal */}
      <AIResourcesModal
        isOpen={isResourcesModalOpen}
        onClose={() => setIsResourcesModalOpen(false)}
        companyName={selectedCompanyForResources?.name || ""}
        companyId={selectedCompanyForResources?._id || ""}
        eligibilityDetails={selectedCompanyForResources?.eligibilityDetails}
      />
    </div>
  );
}

// ============================================
// COMPANY OPPORTUNITY CARD
// ============================================

function CompanyOpportunityCard({
  company,
  onAIResourcesClick,
}: {
  company: Company;
  onAIResourcesClick: () => void;
}) {
  const visitDate = new Date(company.visitDate);
  const now = new Date();
  const isUpcoming = visitDate.getTime() > now.getTime();
  const daysUntil = Math.ceil(
    (visitDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="bg-white rounded-lg shadow-md border-t-4 border-indigo-500 hover:shadow-lg transition overflow-hidden">
      {/* COMPANY NAME & STATUS */}
      <div className="p-4 bg-linear-to-r from-indigo-50 to-purple-50">
        <h3 className="text-lg font-semibold text-slate-900">{company.name}</h3>

        {isUpcoming && (
          <p className="text-xs text-indigo-700 mt-1 font-medium">
            ⏰ Visiting in {daysUntil} day{daysUntil !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* BODY */}
      <div className="p-4 space-y-3">
        {/* Visit Date */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-600">📅</span>
          <span className="text-slate-700">
            {visitDate.toLocaleDateString('en-GB')} at{" "}
            {visitDate.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        {/* Salary */}
        {company.salary && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-600">💰</span>
            <span className="font-semibold text-indigo-700">
              ₹{company.salary} LPA
            </span>
          </div>
        )}

        {/* Description */}
        {company.description && (
          <div className="pt-2 border-t">
            <p className="text-xs text-slate-600 line-clamp-3">
              {company.description}
            </p>
          </div>
        )}

        {/* Website Link */}
        {company.website && (
          <div className="pt-2">
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1"
            >
              🌐 Visit Website →
            </a>
          </div>
        )}

        {/* ELIGIBILITY DETAILS */}
        <div className="pt-3 border-t bg-slate-50 -mx-4 -mb-4 px-4 py-3">
          <p className="text-xs font-semibold text-slate-700 mb-2">
            ✅ Why You're Eligible:
          </p>

          <div className="space-y-1">
            {Object.entries(company.eligibilityDetails).map(([key, value]) => {
              if (!value) return null; // Only show passing criteria

              const labels: Record<string, string> = {
                cgpa: "✓ CGPA matches",
                stream: "✓ Your stream is eligible",
                attendance: "✓ Attendance meets requirement",
                backlogs: "✓ Backlogs criteria met",
                internships: "✓ Internship requirement met",
                sscMarks: "✓ 10th marks qualify",
                hscMarks: "✓ 12th marks qualify",
              };

              return (
                <p key={key} className="text-xs text-green-700">
                  {labels[key] || `✓ ${key} matches`}
                </p>
              );
            })}
          </div>

          {/* AI Resources Button */}
          <button
            onClick={onAIResourcesClick}
            className="mt-3 w-full bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-medium py-2 px-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            📚 AI Resources
          </button>
        </div>
      </div>
    </div>
  );
}
