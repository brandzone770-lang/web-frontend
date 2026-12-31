import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/page-shell";
import {
  clearPendingCartItem,
  getPendingCartItem,
  saveCartFlowMessage,
} from "@/lib/pending-cart-item";
import { useAuth, useCart } from "@/lib/store";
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
  const cart = useCart();
  const navigate = useNavigate();
  const redirectHandled = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (loading || !user || cart.isLoading || redirectHandled.current) return;

    redirectHandled.current = true;
    const completeSignIn = async () => {
      try {
        const pendingPurchase = getPendingCartItem();
        if (pendingPurchase) {
          const existingItem = cart.items.find(
            (item) =>
              item.productId === pendingPurchase.item.productId &&
              item.size === pendingPurchase.item.size &&
              item.color === pendingPurchase.item.color,
          );

          try {
            await cart.add(pendingPurchase.item);
          } catch (error) {
            const availableStock =
              error instanceof Error
                ? Number(error.message.match(/^Only (\d+) items available for this size and colour$/i)?.[1])
                : Number.NaN;

            if (!Number.isInteger(availableStock)) throw error;

            clearPendingCartItem();
            if (
              targetRedirect === "/checkout" &&
              existingItem &&
              existingItem.quantity <= availableStock
            ) {
              saveCartFlowMessage(
                `This item is already in your cart. Only ${availableStock} are available for this size and colour, so checkout will use the ${existingItem.quantity} already in your cart.`,
              );
              await navigate({ to: "/checkout" });
              return;
            }

            saveCartFlowMessage(
              existingItem && existingItem.quantity > availableStock
                ? `Your cart has ${existingItem.quantity} of this size and colour, but only ${availableStock} are available. Reduce the cart quantity before checkout.`
                : `Only ${availableStock} of this size and colour are available. Update the quantity and try again.`,
            );
            await navigate({
              to: existingItem ? "/cart" : pendingPurchase.productPath,
            });
            return;
          }

          clearPendingCartItem();
        }
        await navigate({ to: targetRedirect });
      } catch (error) {
        setErr(
          error instanceof Error
            ? `You are signed in, but the purchase could not be resumed: ${error.message}`
            : "You are signed in, but the purchase could not be resumed.",
        );
      }
    };

    void completeSignIn();
  }, [cart, loading, navigate, targetRedirect, user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setSubmitting(true);
    try {
      await login(email, password, remember);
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
          Member Access
        </p>
        <h1 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111] mb-8">
          Sign In
        </h1>

        <GoogleAuthButton
          mode="signin"
          remember={remember}
          onError={(msg) => setErr(msg)}
        />

        <div className="my-6 flex items-center gap-4 text-xs font-display font-bold uppercase tracking-wider text-neutral-400">
          <span className="h-px flex-1 bg-neutral-200" />
          Or sign in with email
          <span className="h-px flex-1 bg-neutral-200" />
        </div>

        <form onSubmit={submit} className="space-y-4">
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
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#F5F5F2] rounded-xl border border-neutral-200/80 px-4 py-3.5 pr-12 text-sm focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-neutral-600 hover:text-[#111111] cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2.5 min-h-11 py-2 cursor-pointer text-neutral-700">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-[#111111] w-4 h-4 rounded"
              />
              <span className="font-display font-bold uppercase tracking-wider text-xs">Remember me</span>
            </label>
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
            {submitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs font-display text-neutral-600">
          New to Brand Zone?{" "}
          <Link to="/register" className="inline-flex min-h-11 items-center py-2 font-bold text-[#111111] hover:underline uppercase tracking-wider">
            Create an Account
          </Link>
        </p>
      </div>
    </PageShell>
  );
}
