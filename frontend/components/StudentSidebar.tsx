"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  Menu,
  X,
  LayoutDashboard,
  User,
  Zap,
  FileText,
  Briefcase,
  BarChart3,
  Activity,
  LogOut,
} from "lucide-react";

const StudentSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navigationItems = [
    {
      name: "Dashboard",
      href: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Predict",
      href: "/student/predict",
      icon: Zap,
    },
    {
      name: "ATS Score",
      href: "/student/ats",
      icon: BarChart3,
    },
    {
      name: "Latest Result",
      href: "/student/result/latest",
      icon: Activity,
    },
    {
      name: "Opportunities",
      href: "/student/opportunities",
      icon: Briefcase,
    },
    {
      name: "Mock Result",
      href: "/student/mock-result",
      icon: BarChart3,
    },
    {
      name: "Profile",
      href: "/student/profile",
      icon: User,
    },
  ];

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("firebaseToken");
      router.push("/sign-in");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button - Visible only on mobile */}
      <div className="fixed top-4 left-4 lg:hidden z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar - Only visible on mobile */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-white/95 backdrop-blur-md border-r border-slate-200 text-slate-900 transition-all duration-300 ease-in-out z-40 lg:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-slate-200 bg-gradient-to-br from-slate-50 via-indigo-50 to-violet-50">
          <div className="flex-1">
            {/* Top Decorative Line */}
            <div className="flex gap-1 mb-3">
              <div className="flex-1 h-0.5 bg-gradient-to-r from-indigo-600 to-transparent rounded-full"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-violet-600 mt-px"></div>
            </div>

            {/* Main Title */}
            <div className="mb-2">
              <div className="flex items-center gap-1 mb-0.5">
                <span className="text-base">🎓</span>
                <h1 className="text-xs font-black bg-gradient-to-r from-indigo-700 via-violet-600 to-indigo-700 bg-clip-text text-transparent">
                  STUDENT
                </h1>
              </div>
              <h2 className="text-xs font-black text-violet-700 ml-5 mb-0.5">
                PLACEMENT
              </h2>
              <h3 className="text-[10px] font-bold text-indigo-600 ml-5 tracking-wide">
                PREDICTION
              </h3>
            </div>

            {/* Badge */}
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gradient-to-r from-indigo-100 to-violet-100 border border-indigo-200 mt-2">
              <span className="text-[10px] font-bold text-indigo-700">✨ VPPCOE</span>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 transition-colors flex-shrink-0"
          >
            <X size={18} className="text-slate-600" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeSidebar}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      active
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon size={18} className="flex-shrink-0" />
                    <span className="text-sm font-medium">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="border-t border-slate-200 p-4">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
          >
            <LogOut size={18} className="flex-shrink-0" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 lg:hidden z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default StudentSidebar;
