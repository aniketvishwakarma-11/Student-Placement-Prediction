"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";

type Resource = {
  title: string;
  type: "article" | "video" | "course" | "documentation" | "tool" | "other";
  description: string;
  link?: string;
  platform?: string;
  duration?: string;
};

type ResourceCategory = {
  category: string;
  resources: Resource[];
};

interface AIResourcesModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyName: string;
  companyId: string;
  eligibilityDetails?: Record<string, boolean>;
}

export default function AIResourcesModal({
  isOpen,
  onClose,
  companyName,
  companyId,
  eligibilityDetails,
}: AIResourcesModalProps) {
  const { getToken } = useFirebaseAuth();
  const [resources, setResources] = useState<ResourceCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && companyId) {
      fetchResources();
    }
  }, [isOpen, companyId]);

  const fetchResources = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const response = await api.post(
        `/company/resources`,
        {
          companyId,
          companyName,
          eligibilityDetails,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setResources(response.data.resources || []);
    } catch (err: any) {
      console.error("Error fetching resources:", err);
      setError(
        err.response?.data?.error ||
          "Failed to fetch AI resources. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-indigo-50 to-purple-50 border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              📚 AI-Recommended Resources
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Tailored learning materials for {companyName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 text-2xl font-light"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="text-slate-600">
                  Finding AI-curated resources for you...
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-800 text-sm">{error}</p>
              <button
                onClick={fetchResources}
                className="mt-2 text-sm text-red-600 hover:text-red-700 font-medium underline"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && resources.length === 0 && (
            <div className="text-center py-8">
              <p className="text-slate-500">
                No resources found. Please try again later.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            resources.length > 0 &&
            resources.map((category, idx) => (
              <div key={idx} className="mb-6">
                <h3 className="text-lg font-semibold text-indigo-700 mb-3 flex items-center gap-2">
                  {getCategoryIcon(category.category)}
                  {category.category}
                </h3>
                <div className="space-y-3">
                  {category.resources.map((resource, resourceIdx) => (
                    <ResourceCard
                      key={resourceIdx}
                      resource={resource}
                      companyName={companyName}
                    />
                  ))}
                </div>
              </div>
            ))}
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-3 bg-slate-50 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 transition"
          >
            Close
          </button>
          {!loading && !error && resources.length > 0 && (
            <button
              onClick={fetchResources}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Refresh Resources
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// RESOURCE CARD COMPONENT
// ============================================

function ResourceCard({
  resource,
  companyName,
}: {
  resource: Resource;
  companyName: string;
}) {
  const [linkStatus, setLinkStatus] = useState<"checking" | "valid" | "error" | "unknown">("unknown");

  useEffect(() => {
    // Only validate link on mount
    if (resource.link) {
      validateLink(resource.link);
    }
  }, [resource.link]);

  const validateLink = async (url: string) => {
    setLinkStatus("checking");
    try {
      // Make a HEAD request to check if the URL is accessible
      // Using CORS-friendly approach by attempting to fetch with minimal headers
      const response = await fetch(url, {
        method: "HEAD",
        mode: "no-cors",
        cache: "no-cache",
      });
      
      // For CORS requests, we won't get status code, so consider it valid if no network error
      setLinkStatus("valid");
    } catch (error) {
      console.warn(`Link validation failed for ${url}:`, error);
      setLinkStatus("error");
    }
  };

  const getLinkStatusIndicator = () => {
    if (linkStatus === "checking") {
      return <span className="text-xs text-slate-500">🔄 Verifying...</span>;
    } else if (linkStatus === "valid") {
      return <span className="text-xs text-green-600">✓ Active</span>;
    } else if (linkStatus === "error") {
      return <span className="text-xs text-orange-600">⚠️ May be invalid</span>;
    }
    return null;
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 hover:shadow-md transition">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-100 px-2 py-1 rounded">
              {resource.type.toUpperCase()}
            </span>
            {resource.platform && (
              <span className="text-xs text-slate-600">{resource.platform}</span>
            )}
            {resource.duration && (
              <span className="text-xs text-slate-600">⏱️ {resource.duration}</span>
            )}
            {resource.link && getLinkStatusIndicator()}
          </div>

          <h4 className="font-semibold text-slate-900 mb-1">{resource.title}</h4>
          <p className="text-sm text-slate-600 mb-2">{resource.description}</p>

          {resource.link && (
            <div className="flex items-center gap-2">
              <a
                href={resource.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium transition"
              >
                Visit Resource →
              </a>
              {linkStatus === "error" && (
                <span className="text-xs px-2 py-1 bg-orange-50 text-orange-700 rounded border border-orange-200">
                  Link may be broken
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    "Technical Skills": "⚙️",
    "Domain Knowledge": "🎓",
    "Interview Preparation": "🎤",
    "Problem Solving": "🧩",
    "Soft Skills": "🤝",
    Tools: "🛠️",
    "Online Courses": "📖",
    "Practice Platforms": "🎯",
    "YouTube Channels": "📺",
    Documentation: "📄",
  };
  return icons[category] || "📚";
}
