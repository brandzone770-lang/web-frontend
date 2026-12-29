import { useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "@/lib/store";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          prompt: (momentListener?: (notification: unknown) => void) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: "standard" | "icon";
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              shape?: "rectangular" | "pill" | "circle" | "square";
              logo_alignment?: "left" | "center";
              width?: string | number;
            },
          ) => void;
        };
      };
    };
  }
}

const rawClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
export const googleClientId = rawClientId ? rawClientId.replace(/^["']|["']$/g, "").trim() : "";

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window is not available"));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );

    if (existing) {
      if (window.google?.accounts?.id) {
        resolve();
      } else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener(
          "error",
          () => reject(new Error("Unable to load Google Identity Services")),
          { once: true },
        );
      }
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Failed to load Google Identity Services script"));
    document.head.appendChild(script);
  });
}

interface GoogleAuthButtonProps {
  mode?: "signin" | "signup";
  remember?: boolean;
  onSuccess?: () => void;
  onError?: (message: string) => void;
  className?: string;
}

export function GoogleAuthButton({
  mode = "signin",
  remember = true,
  onSuccess,
  onError,
  className = "",
}: GoogleAuthButtonProps) {
  const { loginWithGoogle } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [configured, setConfigured] = useState(Boolean(googleClientId));

  const rememberRef = useRef(remember);
  rememberRef.current = remember;

  const loginWithGoogleRef = useRef(loginWithGoogle);
  loginWithGoogleRef.current = loginWithGoogle;

  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const handleCredential = useCallback(async (credential: string) => {
    try {
      setLoading(true);
      onErrorRef.current?.("");
      await loginWithGoogleRef.current(credential, rememberRef.current);
      onSuccessRef.current?.();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Google authentication failed";
      onErrorRef.current?.(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!googleClientId) {
      setConfigured(false);
      return;
    }

    let isMounted = true;

    loadGoogleIdentityScript()
      .then(() => {
        if (!isMounted || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response) => {
            if (response?.credential) {
              void handleCredential(response.credential);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        if (containerRef.current) {
          containerRef.current.innerHTML = "";
          const parentWidth = containerRef.current.clientWidth || 384;
          const targetWidth = Math.max(180, Math.min(400, Math.floor(parentWidth)));

          window.google.accounts.id.renderButton(containerRef.current, {
            type: "standard",
            theme: "outline",
            size: "large",
            text: mode === "signup" ? "signup_with" : "continue_with",
            shape: "rectangular",
            logo_alignment: "left",
            width: targetWidth,
          });
        }

        // Also trigger One Tap prompt if supported by user's browser/session
        try {
          window.google.accounts.id.prompt();
        } catch {
          // Ignore One Tap suppression
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          const message =
            error instanceof Error ? error.message : "Google sign-in script error";
          onErrorRef.current?.(message);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [handleCredential, mode]);

  // If Google Client ID is configured and we render the official button
  if (configured) {
    return (
      <div className={`w-full flex flex-col items-center ${className}`}>
        <div
          ref={containerRef}
          className="w-full flex justify-center min-h-[44px]"
        >
          <div className="flex w-full items-center justify-center gap-3 border border-brand-dark/20 bg-background px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] opacity-60">
            <img src="/google.svg" alt="" aria-hidden="true" className="h-4 w-4" />
            {mode === "signup" ? "Sign up with Google" : "Continue with Google"}
          </div>
        </div>
        {loading && (
          <p className="mt-2 text-xs text-brand-muted uppercase tracking-wider animate-pulse">
            Authenticating with Google...
          </p>
        )}
      </div>
    );
  }

  // Fallback button when Google Client ID is not configured yet
  return (
    <div className={`w-full ${className}`}>
      <button
        type="button"
        onClick={() => {
          onError?.(
            "Google sign-in is not configured yet. Please add VITE_GOOGLE_CLIENT_ID to frontend/.env and GOOGLE_CLIENT_ID to backend/.env",
          );
        }}
        className="flex w-full items-center justify-center gap-3 border border-brand-dark/20 bg-background px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:border-brand-dark transition-colors"
      >
        <img
          src="/google.svg"
          alt=""
          aria-hidden="true"
          className="h-5 w-5"
          onError={(e) => {
            (e.target as HTMLElement).style.display = "none";
          }}
        />
        {mode === "signup" ? "Sign up with Google" : "Continue with Google"}
      </button>
    </div>
  );
}
