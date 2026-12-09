import { getCurrentUser } from "@/lib/server/dal/auth";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import ProfileSidebarClient from "./profile-sidebar-client";

export default async function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#fff", display: "flex", flexDirection: "column", fontFamily: "sans-serif" }}>
      <Navbar />
      <main className="mx-auto mt-16 w-full max-w-5xl flex-1 px-4 pt-8 pb-12 sm:px-6">
        <h1 className="mx-auto mb-6 max-w-4xl text-xl font-bold uppercase tracking-widest text-zinc-900 sm:text-2xl">
          My Account
        </h1>
        
        <div style={{ display: "flex", flexWrap: "wrap", gap: "48px" }}>
          
          {/* Sidebar */}
          <ProfileSidebarClient userName={user.name || "Customer"} userEmail={user.email} />

          {/* Main Content Area */}
          <div className="flex min-w-0 flex-[3_1_500px] flex-col gap-6">
            {children}
          </div>
          
        </div>
      </main>
    </div>
  );
}
