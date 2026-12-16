"use client";

import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function LogoutButton() {
  const [open, setOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");
  const cancelButton = useRef<HTMLButtonElement>(null);
  
  const handleLogout = async () => {
    if (isSigningOut) return;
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
    <AlertDialog open={open} onOpenChange={(nextOpen) => {
      if (isSigningOut) return;
      setError("");
      setOpen(nextOpen);
    }}>
      <AlertDialogTrigger
        type="button"
        className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 text-sm font-medium text-red-600 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Sign Out
        <LogOut size={16} aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent initialFocus={cancelButton} className="z-[130]" overlayClassName="z-[129] bg-black/35">
        <AlertDialogHeader>
          <AlertDialogTitle>Sign out?</AlertDialogTitle>
          <AlertDialogDescription>Are you sure you want to sign out of your Favior account?</AlertDialogDescription>
        </AlertDialogHeader>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel ref={cancelButton} disabled={isSigningOut}>Cancel</AlertDialogCancel>
          <AlertDialogAction type="button" onClick={handleLogout} disabled={isSigningOut} variant="destructive">
            {isSigningOut ? "Signing out…" : "Sign Out"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
