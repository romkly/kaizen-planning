"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export function LogoutButton({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      aria-label="Logout"
      title={collapsed ? "Logout" : undefined}
      className={`flex min-h-11 w-full items-center rounded-xl px-3 text-sm text-zinc-400 transition hover:bg-zinc-900 hover:text-white ${collapsed ? "justify-center" : "gap-3"}`}
    >
      <LogOut className="h-5 w-5" />
      {!collapsed && <span>Logout</span>}
    </button>
  );
}
