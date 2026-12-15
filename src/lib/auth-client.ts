import { useEffect, useState } from "react";

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "CUSTOMER";
};

type SessionData = { user: SessionUser | null };
let pendingSession: Promise<SessionData> | undefined;

function loadSession() {
  pendingSession ??= fetch("/api/auth/me")
    .then(async (res) => {
      if (!res.ok) throw new Error("Failed to fetch session");
      const { user } = await res.json();
      return { user: user || null };
    })
    .finally(() => { pendingSession = undefined; });
  return pendingSession;
}

export const authClient = {
  useSession: () => {
    const [data, setData] = useState<SessionData | null>(null);
    const [isPending, setIsPending] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
      let active = true;
      loadSession()
        .then((session) => { if (active) setData(session); })
        .catch((err) => {
          if (active) setError(err);
        })
        .finally(() => {
          if (active) setIsPending(false);
        });
      return () => { active = false; };
    }, []);

    return { data, isPending, error };
  },
  
  signOut: async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Logout failed");
      return { success: true };
    } catch (error) {
      console.error(error);
      return { success: false, error };
    }
  },
};
