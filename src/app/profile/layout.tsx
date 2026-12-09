import { getCurrentUser } from "@/lib/server/dal/auth";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import AccountBackLink from "./account-back-link";
import styles from "./account.module.css";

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
      <main className={styles.main}>
        <h1 className={styles.heading}>
          My Account
        </h1>
        <div className={styles.content}>
          <AccountBackLink />
          {children}
        </div>
      </main>
    </div>
  );
}
