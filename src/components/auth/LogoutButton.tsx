"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

const logoutKey = "kaizen:logout";

export function LogoutButton({ collapsed = false }: { collapsed?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === logoutKey && event.newValue) {
        dialog.current?.showModal();
        window.location.replace("/login");
      }
    }

    function onRestore(event: PageTransitionEvent) {
      // A restored document may predate a logout in another tab.
      if (event.persisted) window.location.reload();
    }

    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onRestore);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onRestore);
    };
  }, []);

  async function logout() {
    const modal = dialog.current;
    if (!modal || modal.open) return;
    // The native modal immediately makes the rest of the document inert.
    modal.showModal();
    setFailed(false);

    try {
      const result = await signOut({ redirect: false, callbackUrl: "/login" });
      if (
        !result?.url ||
        new URL(result.url, location.origin).pathname !== "/login"
      ) {
        throw new Error("Unexpected sign-out response");
      }
    } catch {
      setFailed(true);
      return;
    }

    try {
      localStorage.setItem(logoutKey, String(Date.now()));
    } catch {
      // Unavailable storage must not prevent this tab from leaving the planner.
    }
    window.location.replace("/login");
  }

  return (
    <>
      <button
        type="button"
        onClick={logout}
        aria-label="Logout"
        title={collapsed ? "Logout" : undefined}
        className={`flex min-h-11 w-full items-center rounded-xl px-3 text-sm text-zinc-400 transition hover:bg-zinc-900 hover:text-white ${collapsed ? "justify-center" : "gap-3"}`}
      >
        <LogOut className="h-5 w-5" />
        {!collapsed && <span>Logout</span>}
      </button>
      <dialog
        ref={dialog}
        data-logout=""
        aria-label="Logout"
        onCancel={(event) => event.preventDefault()}
        className="visible fixed inset-0 m-auto max-w-[calc(100%-2rem)] rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-sm text-white shadow-xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        {failed ? (
          <>
            <p role="alert" className="mb-4">
              Couldn’t confirm logout. Please try again.
            </p>
            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                className="min-h-11 rounded-xl border border-zinc-700 px-4"
                onClick={() => window.location.reload()}
              >
                Reload
              </button>
              <button
                type="button"
                className="min-h-11 rounded-xl bg-white px-4 font-semibold text-black"
                onClick={() => {
                  dialog.current?.close();
                  void logout();
                }}
              >
                Retry
              </button>
            </div>
          </>
        ) : (
          <p role="status" className="flex items-center gap-3">
            <LoaderCircle
              aria-hidden="true"
              className="size-5 motion-safe:animate-spin"
            />
            Logging out…
          </p>
        )}
      </dialog>
    </>
  );
}
