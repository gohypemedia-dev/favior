"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function AccountBackLink() {
  const pathname = usePathname();
  if (pathname === "/profile") return null;

  return (
    <Link
      href="/profile"
      className="inline-flex min-h-10 w-fit items-center gap-2 text-sm text-zinc-600 underline-offset-4 hover:text-zinc-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Back to account
    </Link>
  );
}
