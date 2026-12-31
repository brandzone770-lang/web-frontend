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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate({ to: "/account" });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <div className="max-w-md mx-auto px-6 py-16 md:py-24">
        <div className="w-8 h-1 bg-[#FFD000] mb-3" />
        <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-neutral-500 mb-2">
          Join the Movement
        </p>
        <h1 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111] mb-8">
          Create Account
        </h1>

        <GoogleAuthButton
          mode="signup"
          onSuccess={() => navigate({ to: "/account" })}
          onError={(msg) => setErr(msg)}
        />

        <div className="my-6 flex items-center gap-4 text-xs font-display font-bold uppercase tracking-wider text-neutral-400">
          <span className="h-px flex-1 bg-neutral-200" />
          Or register with email
          <span className="h-px flex-1 bg-neutral-200" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          <input
            required
            aria-label="Full Name"
            autoComplete="name"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[#F5F5F2] rounded-xl border border-neutral-200/80 px-4 py-3.5 text-sm focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
          />
          <input
            required
            type="email"
            aria-label="Email Address"
            autoComplete="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#F5F5F2] rounded-xl border border-neutral-200/80 px-4 py-3.5 text-sm focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
          />
          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              aria-label="Password"
              autoComplete="new-password"
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#F5F5F2] rounded-xl border border-neutral-200/80 px-4 py-3.5 pr-12 text-sm focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-neutral-600 hover:text-[#111111] cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="relative">
            <input
              required
              type={showConfirm ? "text" : "password"}
              aria-label="Confirm Password"
              autoComplete="new-password"
              placeholder="Confirm Password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full bg-[#F5F5F2] rounded-xl border border-neutral-200/80 px-4 py-3.5 pr-12 text-sm focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-neutral-600 hover:text-[#111111] cursor-pointer"
              aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
              aria-pressed={showConfirm}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {err && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-bold">
              {err}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#FFD000] text-[#111111] py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm cursor-pointer disabled:opacity-50 mt-2"
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs font-display text-neutral-600">
          Already have an account?{" "}
          <Link to="/login" className="inline-flex min-h-11 items-center py-2 font-bold text-[#111111] hover:underline uppercase tracking-wider">
            Sign In
          </Link>
        </p>
      </div>
    </PageShell>
  );
}
