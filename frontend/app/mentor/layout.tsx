"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppSelector } from "@/redux/hooks";
import MentorSidebar from "@/components/MentorSidebar";
import Link from "next/link";
import { LayoutDashboard, Users, User, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

const navigationItems = [
  { href: "/mentor/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/mentor/students", icon: Users, label: "Students" },
  { href: "/mentor/profile", icon: User, label: "Profile" },
];

export default function MentorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const authState = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (authState.user.role && authState.user.role !== "mentor") {
      router.push("/");
    }
  }, [authState.user.role, router]);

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
      <MentorSidebar />

      <nav className="hidden lg:fixed lg:flex lg:left-0 lg:top-0 lg:h-screen lg:w-64 lg:flex-col lg:bg-white/95 lg:backdrop-blur-md lg:border-r lg:border-emerald-200 lg:shadow-sm lg:z-40">
        <div className="p-6 border-b border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-50">
          <div className="flex gap-1 mb-4">
            <div className="flex-1 h-1 bg-gradient-to-r from-emerald-500 to-transparent rounded-full"></div>
            <div className="w-2 h-2 rounded-full bg-teal-500 mt-0.5"></div>
          </div>
          <div className="mb-4">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-lg">🎯</span>
              <h1 className="text-sm font-black bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-700 bg-clip-text text-transparent">MENTOR</h1>
            </div>
            <h2 className="text-sm font-black text-teal-700 ml-6 mb-0.5">PORTAL</h2>
            <h3 className="text-xs font-bold text-emerald-700 ml-6 tracking-wide">GUIDE</h3>
          </div>
          <div className="ml-6 mb-3 pb-3 border-b border-indigo-200">
            <p className="text-[10px] font-semibold text-slate-500 tracking-widest uppercase">System</p>
          </div>
          <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 border border-emerald-200">
            <span className="text-xs font-bold text-emerald-700">Mentor Access</span>
          </div>
          <div className="flex gap-1 mt-4">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-teal-400"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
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
