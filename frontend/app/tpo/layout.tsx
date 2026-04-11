"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, BarChart3, Briefcase, BookOpen, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import TpoSidebar from "@/components/TpoSidebar";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";

const navigationItems = [
  { href: "/tpo/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/tpo/mock-results", icon: BarChart3, label: "Mock Results" },
  { href: "/tpo/companies/list", icon: Briefcase, label: "Companies" },
  { href: "/tpo/stream-details", icon: BookOpen, label: "Streams" },
];

export default function TpoLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isSignedIn } = useFirebaseAuth();

  useEffect(() => {
    if (!isSignedIn) {
      router.push("/sign-in");
    }
  }, [isSignedIn, router]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await fetch("/api/auth/logout", { method: "POST" });
      localStorage.removeItem("firebaseToken");
      router.push("/sign-in");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-slate-50">
      <TpoSidebar />

      <nav className="hidden lg:fixed lg:flex lg:left-0 lg:top-0 lg:h-screen lg:w-64 lg:flex-col lg:bg-white/95 lg:backdrop-blur-md lg:border-r lg:border-sky-200 lg:shadow-sm lg:z-40">
        <div className="p-6 border-b border-sky-200 bg-gradient-to-br from-sky-50 via-cyan-50 to-sky-50">
          <div className="flex gap-1 mb-4">
            <div className="flex-1 h-1 bg-gradient-to-r from-sky-500 to-transparent rounded-full"></div>
            <div className="w-2 h-2 rounded-full bg-cyan-500 mt-0.5"></div>
          </div>
          <div className="mb-4">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-lg">🏢</span>
              <h1 className="text-sm font-black bg-gradient-to-r from-sky-700 via-cyan-600 to-sky-700 bg-clip-text text-transparent">TPO</h1>
            </div>
            <h2 className="text-sm font-black text-cyan-700 ml-6 mb-0.5">PLACEMENTS</h2>
            <h3 className="text-xs font-bold text-sky-700 ml-6 tracking-wide">OFFICE</h3>
          </div>
          <div className="ml-6 mb-3 pb-3 border-b border-sky-200">
            <p className="text-[10px] font-semibold text-slate-500 tracking-widest uppercase">System</p>
          </div>
          <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-sky-100 to-cyan-100 border border-sky-200">
            <span className="text-xs font-bold text-sky-700">TPO Access</span>
          </div>
          <div className="flex gap-1 mt-4">
            <div className="w-1.5 h-1.5 rounded-full bg-sky-400"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-sky-400"></div>
          </div>
        </div>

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
                        ? "bg-sky-600 text-white shadow-sm"
                        : "text-slate-600 hover:bg-sky-50 hover:text-sky-700"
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

      <main className="flex-1 lg:ml-64 w-full">
        <div className="p-4 sm:p-6 md:p-8 w-full">{children}</div>
      </main>
    </div>
  );
}
