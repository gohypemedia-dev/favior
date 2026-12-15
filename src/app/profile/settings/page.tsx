import { getCurrentUser } from "@/lib/server/dal/auth";
import { getUserByIdWithPassword } from "@/lib/server/dal/users.dal";
import { redirect } from "next/navigation";
import Link from "next/link";
import ProfileForm from "../profile-form";
import PasswordForm from "./password-form";
import { Settings } from "lucide-react";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const account = await getUserByIdWithPassword(user.id);
  if (!account) redirect("/login");

  return (
    <>
      <h2 style={{ fontSize: "18px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em", color: "#18181b", margin: "0 0 32px 0", display: "flex", alignItems: "center", gap: "8px" }}>
        <Settings size={20} /> Profile & Settings
      </h2>
      <ProfileForm user={{ name: user.name, email: user.email, phone: user.phone }} />
      <Link href="/profile/addresses" style={{ display: "inline-block", marginTop: "24px", fontSize: "14px", textDecoration: "underline" }}>
        Manage saved addresses
      </Link>
      <PasswordForm hasPassword={Boolean(account.passwordHash)} />
    </>
  );
}
