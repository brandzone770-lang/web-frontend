import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { useAuth } from "@/lib/store";
import { Eye, EyeOff } from "lucide-react";
import { GoogleAuthButton } from "@/components/google-auth-button";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Register — Brand Zone" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!loading && user) {
      navigate({ to: "/account" });
    }
  }, [user, loading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (password.length < 6) return setErr("Password must be at least 6 characters");
    if (password !== confirm) return setErr("Passwords do not match");
    try { await register(name, email, password); navigate({ to: "/account" }); }
    catch (e) { setErr((e as Error).message); }
  };

  return (
    <PageShell>
      <div className="max-w-md mx-auto px-6 py-16 md:py-24">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-3">Join the Zone</p>
        <h1 className="text-4xl md:text-5xl uppercase tracking-tighter mb-8">Create Account</h1>

        <GoogleAuthButton
          mode="signup"
          onSuccess={() => navigate({ to: "/account" })}
          onError={(msg) => setErr(msg)}
        />

        <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-widest text-muted-foreground">
          <span className="h-px flex-1 bg-brand-dark/15" />
          Or register with email
          <span className="h-px flex-1 bg-brand-dark/15" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-background border border-brand-dark/20 px-4 py-3" />
          <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-background border border-brand-dark/20 px-4 py-3" />
          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-brand-dark/20 px-4 py-3 pr-12"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>
          </div>

          <div className="relative">
            <input
              required
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full bg-background border border-brand-dark/20 px-4 py-3 pr-12"
            />

            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>
          </div>
          {err && <p className="text-sm text-red-700">{err}</p>}
          <button type="submit" className="w-full bg-brand-dark text-background px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark">Create Account</button>
        </form>
        <p className="mt-6 text-sm text-muted-foreground">
          Already a member? <Link
            to="/login"
            search={{ redirect: "/account" }}
            className="font-bold text-brand-dark hover:text-brand-accent underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </PageShell>
  );
}
