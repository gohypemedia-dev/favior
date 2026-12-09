"use client";

import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";

export default function LogoutButton() {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");
  
  const handleLogout = async () => {
    setIsSigningOut(true);
    setError("");
    const result = await authClient.signOut();
    if (result.success) {
      window.location.href = "/";
      return;
    }
    setIsSigningOut(false);
    setError("Could not sign out. Please try again.");
  };

  return (
    <>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isSigningOut}
        className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 text-sm font-medium text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait"
      >
        {isSigningOut ? "Signing out…" : "Sign Out"}
        <LogOut size={16} aria-hidden="true" />
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </>
  );
}
