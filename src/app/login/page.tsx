"use client";

import { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { getLocalRedirect } from "@/lib/auth-redirect";

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = getLocalRedirect(searchParams.get("redirectTo") ?? searchParams.get("redirect"));
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";
  const [mode, setMode] = useState<"login" | "signup">(initialMode);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.user) {
          if (returnTo) {
            router.replace(returnTo);
          } else if (data.user.role === "ADMIN") {
            router.replace("/dashboard");
          } else {
            router.replace("/orders");
          }
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [router, returnTo]);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    rememberMe: false,
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bgImage, setBgImage] = useState<string>("");
  const googleError = searchParams.get("google");
  const signInMessage = errorMsg ?? (mode === "login" && googleError
    ? googleError === "unavailable"
      ? "Google sign-in is currently unavailable."
      : googleError === "existing-account"
        ? "This email already has an account. Sign in with your password."
        : "Google sign-in could not be completed. Please try again."
    : null);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setBgImage(json.data[0].mainImage);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (mode === "signup") {
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords do not match.");
        }
        if (!formData.agreeTerms) {
          throw new Error("You must agree to the Terms & Conditions.");
        }

        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            name: formData.fullName,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not create your account. Please try again.");
        if (returnTo) {
          window.location.replace(returnTo);
          return;
        }

        setMode("login");
        setFormData((prev) => ({ ...prev, password: "", confirmPassword: "" }));
        setErrorMsg("Account created! Please sign in.");
      } else {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not sign in. Please try again.");
        if (returnTo) {
          window.location.replace(returnTo);
          return;
        }

        router.replace(getLocalRedirect(data.redirectTo) ?? "/orders");
        router.refresh();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100%", display: "flex", flex: "1 1 0%", backgroundColor: "#fff" }}>
      <div className="grid grid-cols-1 lg:grid-cols-2" style={{ width: "100%", minHeight: "calc(100vh - 70px)" }}>
        
        {/* Left Side: Editorial Lifestyle Photo */}
        <div className="relative hidden lg:block">
          {bgImage && (
            <Image
              src={bgImage}
              alt="Favior Athletic Gear"
              fill
              loading="eager"
              unoptimized
              style={{ objectFit: "contain" }}
            />
          )}
        </div>

        {/* Right Side: Editorial Form */}
        <div className="flex flex-col items-center justify-center w-full" style={{ padding: "3rem 1.5rem", backgroundColor: "#fff" }}>
          <div className="w-full max-w-[460px] mx-auto py-6 px-4 sm:px-0">
            
            <div style={{ marginBottom: "2rem" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", color: "#0f172a" }}>
                {mode === "signup" ? "CREATE YOUR ACCOUNT" : "SIGN IN TO YOUR ACCOUNT"}
              </h2>
              <p style={{ marginTop: "0.5rem", fontSize: "0.75rem", lineHeight: 1.625, color: "#64748b", fontWeight: 400 }}>
                {mode === "signup"
                  ? "Save your favourites, follow your orders, and receive access to our latest edits."
                  : "Access your saved products, track your orders, and manage your member profile."}
              </p>

              {signInMessage && (
                <div role="status" style={{ marginTop: "1rem", padding: "0.75rem", backgroundColor: "#fff1f2", border: "1px solid #fecdd3", color: "#be123c", fontSize: "0.75rem", fontWeight: 500 }}>
                  {signInMessage}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {mode === "signup" && (
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em", color: "#0f172a", marginBottom: "0.375rem" }}>
                    FULL NAME
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your full name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    style={{ width: "100%", borderRadius: 0, border: "1px solid #0f172a", backgroundColor: "#fff", padding: "0.75rem 1rem", fontSize: "0.75rem", color: "#0f172a", outline: "none", transition: "all 150ms" }}
                  />
                </div>
              )}

              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em", color: "#0f172a", marginBottom: "0.375rem" }}>
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ width: "100%", borderRadius: 0, border: "1px solid #0f172a", backgroundColor: "#fff", padding: "0.75rem 1rem", fontSize: "0.75rem", color: "#0f172a", outline: "none", transition: "all 150ms" }}
                />
              </div>

              {mode === "signup" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em", color: "#0f172a", marginBottom: "0.375rem" }}>
                      PASSWORD
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="8+ characters"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        style={{ width: "100%", borderRadius: 0, border: "1px solid #0f172a", backgroundColor: "#fff", padding: "0.75rem 2.5rem 0.75rem 1rem", fontSize: "0.75rem", color: "#0f172a", outline: "none", transition: "all 150ms" }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "#94a3b8", cursor: "pointer", background: "none", border: "none" }}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em", color: "#0f172a", marginBottom: "0.375rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      CONFIRM PASSWORD
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        placeholder="Repeat password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        style={{ width: "100%", borderRadius: 0, border: "1px solid #0f172a", backgroundColor: "#fff", padding: "0.75rem 2.5rem 0.75rem 1rem", fontSize: "0.75rem", color: "#0f172a", outline: "none", transition: "all 150ms" }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "#94a3b8", cursor: "pointer", background: "none", border: "none" }}
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.375rem" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em", color: "#0f172a" }}>
                      PASSWORD
                    </label>
                    <button
                      type="button"
                      onClick={() => alert("Password reset instructions sent.")}
                      style={{ fontSize: "11px", fontWeight: 400, color: "#64748b", textDecoration: "underline", background: "none", border: "none", cursor: "pointer", textUnderlineOffset: "2px" }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="8+ characters"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      style={{ width: "100%", borderRadius: 0, border: "1px solid #0f172a", backgroundColor: "#fff", padding: "0.75rem 2.5rem 0.75rem 1rem", fontSize: "0.75rem", color: "#0f172a", outline: "none", transition: "all 150ms" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "#94a3b8", background: "none", border: "none", cursor: "pointer" }}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              <div style={{ paddingTop: "0.25rem" }}>
                {mode === "signup" ? (
                  <label style={{ display: "flex", alignItems: "flex-start", gap: "0.625rem", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      required
                      checked={formData.agreeTerms}
                      onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                      style={{ marginTop: "0.125rem", width: "14px", height: "14px", borderRadius: 0, border: "1px solid #0f172a", outline: "none", accentColor: "#0f172a" }}
                    />
                    <span style={{ fontSize: "11px", lineHeight: 1.375, color: "#475569", fontWeight: 400 }}>
                      I agree to the{" "}
                      <a href="/terms-and-conditions" target="_blank" rel="noopener" style={{ color: "#0f172a", textDecoration: "underline" }}>
                        Terms & Conditions
                      </a>{" "}
                      and{" "}
                      <a href="/privacy-policy" target="_blank" rel="noopener" style={{ color: "#0f172a", textDecoration: "underline" }}>
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>
                ) : (
                  <label style={{ display: "flex", alignItems: "center", gap: "0.625rem", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={formData.rememberMe}
                      onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                      style={{ width: "14px", height: "14px", borderRadius: 0, border: "1px solid #0f172a", outline: "none", accentColor: "#0f172a" }}
                    />
                    <span style={{ fontSize: "11px", color: "#475569", fontWeight: 400 }}>
                      Keep me signed in on this device
                    </span>
                  </label>
                )}
              </div>

              <div style={{ paddingTop: "1rem" }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between", borderRadius: 0, backgroundColor: "#000", padding: "1rem 1.5rem", fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.2em", color: "#fff", transition: "all 150ms", opacity: loading ? 0.7 : 1, cursor: loading ? "not-allowed" : "pointer", border: "none" }}
                >
                  <span style={{ margin: "0 auto", paddingLeft: "1rem" }}>
                    {loading ? "VERIFYING..." : mode === "signup" ? "CREATE ACCOUNT" : "SIGN IN"}
                  </span>
                  <ArrowUpRight size={16} style={{ flexShrink: 0 }} />
                </button>
              </div>
            </form>

            {mode === "login" && (
              <a
                href={`/api/auth/google?${new URLSearchParams({ redirectTo: returnTo ?? "" })}`}
                className="mt-3 flex min-h-12 w-full items-center justify-center gap-2.5 border border-slate-900 px-4 py-3 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <svg aria-hidden="true" className="size-[18px] shrink-0" viewBox="0 0 48 48">
                  <path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.91H24v7.4h11a9.4 9.4 0 0 1-4.08 6.17v5.13h6.6c3.86-3.56 6.09-8.8 6.09-14.79Z" />
                  <path fill="#34A853" d="M24 44c5.51 0 10.13-1.82 13.51-4.75l-6.6-5.13c-1.83 1.23-4.17 1.98-6.91 1.98-5.33 0-9.85-3.6-11.47-8.44H5.72v5.28A20.4 20.4 0 0 0 24 44Z" />
                  <path fill="#FBBC05" d="M12.53 27.66a12.3 12.3 0 0 1 0-7.32v-5.28H5.72a20.1 20.1 0 0 0 0 17.88l6.81-5.28Z" />
                  <path fill="#EA4335" d="M24 11.9c3 0 5.69 1.03 7.81 3.05l5.86-5.86C34.12 5.78 29.5 4 24 4A20.4 20.4 0 0 0 5.72 15.06l6.81 5.28C14.15 15.5 18.67 11.9 24 11.9Z" />
                </svg>
                Continue with Google
              </a>
            )}

            <div style={{ marginTop: "2.5rem", textAlign: "center", paddingTop: "1.25rem", borderTop: "1px solid #f1f5f9" }}>
              {mode === "signup" ? (
                <p style={{ fontSize: "11px", color: "#64748b" }}>
                  Already have an account?{" "}
                  <button
                    onClick={() => {
                      setMode("login");
                      setErrorMsg(null);
                    }}
                    style={{ fontWeight: "bold", color: "#0f172a", background: "none", border: "none", cursor: "pointer" }}
                  >
                    SIGN IN
                  </button>
                </p>
              ) : (
                <p style={{ fontSize: "11px", color: "#64748b" }}>
                  Don&apos;t have an account?{" "}
                  <button
                    onClick={() => {
                      setMode("signup");
                      setErrorMsg(null);
                    }}
                    style={{ fontWeight: "bold", color: "#0f172a", background: "none", border: "none", cursor: "pointer" }}
                  >
                    CREATE ONE
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", backgroundColor: "#fff" }}>
      <Navbar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", paddingTop: "3.5rem" }}>
        <Suspense
          fallback={
            <div role="status" className="mx-auto w-full max-w-md px-5 py-10">
              <span className="sr-only">Loading sign-in form</span>
              <div aria-hidden="true" className="space-y-5 rounded-2xl border border-zinc-200 p-6">
                <Skeleton className="mx-auto h-7 w-32" />
                <Skeleton className="mx-auto h-4 w-3/4" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full bg-zinc-200" />
              </div>
            </div>
          }
        >
          <AuthForm />
        </Suspense>
      </div>
    </div>
  );
}
