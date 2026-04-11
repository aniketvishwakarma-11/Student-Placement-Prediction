"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Menu, X, LayoutDashboard, BarChart3, Briefcase, BookOpen, LogOut } from "lucide-react";

const TpoSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navigationItems = [
    { name: "Dashboard", href: "/tpo/dashboard", icon: LayoutDashboard },
    { name: "Mock Results", href: "/tpo/mock-results", icon: BarChart3 },
    { name: "Companies", href: "/tpo/companies/list", icon: Briefcase },
    { name: "Streams", href: "/tpo/stream-details", icon: BookOpen },
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("firebaseToken");
      router.push("/sign-in");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <>
      <div className="fixed top-4 left-4 lg:hidden z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-white/95 backdrop-blur-md border-r border-sky-200 text-slate-900 transition-all duration-300 ease-in-out z-40 lg:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between p-4 border-b border-sky-200 bg-gradient-to-br from-sky-50 via-cyan-50 to-sky-50">
          <div className="flex-1">
              <div className="flex gap-1 mb-3">
                <div className="flex-1 h-0.5 bg-gradient-to-r from-sky-500 to-transparent rounded-full"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-px"></div>
            </div>
            <div className="mb-2">
              <div className="flex items-center gap-1 mb-0.5">
                <span className="text-base">🏢</span>
                <h1 className="text-xs font-black bg-gradient-to-r from-sky-700 via-cyan-600 to-sky-700 bg-clip-text text-transparent">
                  TPO
                </h1>
              </div>
                <h2 className="text-xs font-black text-cyan-700 ml-5 mb-0.5">PLACEMENTS</h2>
                <h3 className="text-[10px] font-bold text-sky-700 ml-5 tracking-wide">OFFICE</h3>
            </div>
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gradient-to-r from-sky-100 to-cyan-100 border border-sky-200 mt-2">
              <span className="text-[10px] font-bold text-sky-700">Coordinator</span>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 transition-colors flex-shrink-0"
          >
            <X size={18} className="text-slate-600" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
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

      {isOpen && <div className="fixed inset-0 bg-black/30 lg:hidden z-30" onClick={() => setIsOpen(false)} />}
    </>
  );
};

export default TpoSidebar;
