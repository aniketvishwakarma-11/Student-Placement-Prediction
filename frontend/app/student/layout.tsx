"use client";

import StudentSidebar from "@/components/StudentSidebar";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, User, Zap, Briefcase, BarChart3, Activity, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

const navigationItems = [
  { href: "/student/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/student/predict", icon: Zap, label: "Predict" },
  { href: "/student/ats", icon: BarChart3, label: "ATS Score" },
  { href: "/student/result/latest", icon: Activity, label: "Latest Result" },
  { href: "/student/mock-result", icon: BarChart3, label: "Mock Results" },
  { href: "/student/opportunities", icon: Briefcase, label: "Opportunities" },
  { href: "/student/profile", icon: User, label: "Profile" },
];

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  const handleLogout = async () => {
    try {
      // Sign out from Firebase
      await signOut(auth);
      
      // Clear the authentication cookie
      await fetch('/api/auth/logout', { method: 'POST' });
      
      // Clear localStorage
      localStorage.removeItem('firebaseToken');
      
      // Redirect to sign-in
      router.push('/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-slate-50">
      {/* Mobile Sidebar - Visible only on mobile */}
      <StudentSidebar />

      {/* Desktop Navbar - Visible only on desktop */}
      <nav className="hidden lg:fixed lg:flex lg:left-0 lg:top-0 lg:h-screen lg:w-64 lg:flex-col lg:bg-white/95 lg:backdrop-blur-md lg:border-r lg:border-slate-200 lg:shadow-sm lg:z-40">
        {/* Header Section */}
        <div className="p-6 border-b border-slate-200 bg-gradient-to-br from-slate-50 via-indigo-50 to-violet-50">
          {/* Top Decorative Line */}
          <div className="flex gap-1 mb-4">
            <div className="flex-1 h-1 bg-gradient-to-r from-indigo-600 to-transparent rounded-full"></div>
            <div className="w-2 h-2 rounded-full bg-violet-600 mt-0.5"></div>
          </div>

          {/* Main Title */}
          <div className="mb-4">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-lg">🎓</span>
              <h1 className="text-sm font-black bg-gradient-to-r from-indigo-700 via-violet-600 to-indigo-700 bg-clip-text text-transparent">
                STUDENT
              </h1>
            </div>
            <h2 className="text-sm font-black text-violet-700 ml-6 mb-0.5">
              PLACEMENT
            </h2>
            <h3 className="text-xs font-bold text-indigo-600 ml-6 tracking-wide">
              PREDICTION
            </h3>
          </div>

          {/* Subtitle */}
          <div className="ml-6 mb-3 pb-3 border-b border-indigo-200">
            <p className="text-[10px] font-semibold text-slate-500 tracking-widest uppercase">
              System
            </p>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-indigo-100 to-violet-100 border border-indigo-200">
            <span className="text-xs font-bold text-indigo-700">✨ VPPCOE</span>
          </div>

          {/* Bottom Decorative Dots */}
          <div className="flex gap-1 mt-4">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-violet-400"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium text-sm ${
                      active
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                    }`}
                  >
                    <Icon size={18} className="flex-shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Logout Button */}
        <div className="border-t border-slate-200 p-4">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all duration-200 font-medium text-sm"
          >
            <LogOut size={18} className="flex-shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 w-full">
        <div className="p-4 sm:p-6 md:p-8 w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
