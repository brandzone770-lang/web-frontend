import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { useAuth } from "@/lib/store";
import { Eye, EyeOff } from "lucide-react";
import { GoogleAuthButton } from "@/components/google-auth-button";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({ redirect: (s.redirect as string) ?? "/account" }),
  head: () => ({ meta: [{ title: "Sign In — Brand Zone" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { redirect } = Route.useSearch();
  const targetRedirect = redirect && redirect.startsWith("/") ? redirect : "/account";
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!loading && user) {
      navigate({ to: targetRedirect });
    }
  }, [user, loading, navigate, targetRedirect]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      await login(email, password, remember);
      navigate({ to: targetRedirect });
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  return (
    <PageShell>
      <div className="max-w-md mx-auto px-6 py-16 md:py-24">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-3">Members Only</p>
        <h1 className="text-4xl md:text-5xl uppercase tracking-tighter mb-8">Sign In</h1>

        <GoogleAuthButton
          mode="signin"
          remember={remember}
          onSuccess={() => navigate({ to: targetRedirect })}
          onError={(msg) => setErr(msg)}
        />
        <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-widest text-muted-foreground">
          <span className="h-px flex-1 bg-brand-dark/15" />
          Or sign in with email
          <span className="h-px flex-1 bg-brand-dark/15" />
        </div>
        <form onSubmit={submit} className="space-y-4">
          <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-background border border-brand-dark/20 px-4 py-3 focus:outline-none focus:border-brand-dark" />
          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-brand-dark/20 px-4 py-3 pr-12 focus:outline-none focus:border-brand-dark"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-brand-dark/60 hover:text-brand-dark"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>
          {err && <p className="text-sm text-red-700">{err}</p>}
          <button type="submit" className="w-full bg-brand-dark text-background px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark">Sign In</button>
        </form>
        <p className="mt-6 text-sm text-muted-foreground">
          New here? <Link to="/register" className="font-bold text-brand-dark hover:text-brand-accent underline">Create an account</Link>
        </p>
      </div>
    </PageShell>
  );
}
