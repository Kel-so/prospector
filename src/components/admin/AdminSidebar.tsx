"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Search, Settings, LogOut, Radar, DollarSign } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Painel CRM", href: "/admin", icon: LayoutDashboard },
    { name: "Gerador de Leads", href: "/admin/lead-generator", icon: Radar },
    { name: "Prospector AI", href: "/admin/search", icon: Search },
    { name: "Tabela de Preços", href: "/admin/pricing", icon: DollarSign },
    { name: "Configurações ICP", href: "/admin/icp", icon: Settings },
  ];

  return (
    <div className="w-64 bg-neutral-900 border-r border-neutral-800 min-h-screen p-4 flex flex-col">
      <div className="mb-8 px-4 py-4">
        <h2 className="text-xl font-bold text-white tracking-tight">Prospector CRM</h2>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? "bg-blue-600/10 text-blue-500 font-medium"
                  : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => signOut(auth)}
        className="flex items-center gap-3 px-4 py-3 text-neutral-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all mt-auto"
      >
        <LogOut className="w-5 h-5" />
        Sair
      </button>
    </div>
  );
}
