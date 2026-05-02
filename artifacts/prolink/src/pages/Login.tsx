import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (args: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, string | number>,
          ) => void;
        };
      };
    };
  }
}

export const LoginPage = () => {
  const { login, loginWithGoogleCredential, resendEmailVerification } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [googleUnavailable, setGoogleUnavailable] = useState(false);
  const [needsEmailVerification, setNeedsEmailVerification] = useState(false);
  const [verificationLink, setVerificationLink] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || "";
  const hasGoogleClientId = Boolean(googleClientId);

  useEffect(() => {
    if (!hasGoogleClientId) return;

    let disposed = false;
    const unavailableTimer = setTimeout(() => {
      if (!disposed && !window.google) setGoogleUnavailable(true);
    }, 5000);

    const initGoogle = () => {
      if (disposed || !googleBtnRef.current || !window.google) return false;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => {
          if (!response.credential) {
            toast({ title: "Google sign-in failed", description: "No credential returned.", variant: "destructive" });
            return;
          }
          const result = loginWithGoogleCredential(response.credential);
          if (!result.ok) {
            toast({ title: "Google sign-in failed", description: result.error, variant: "destructive" });
            return;
          }
          toast({ title: "Signed in with Google" });
          setLocation("/account");
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        width: 340,
      });
      setGoogleReady(true);
      setGoogleUnavailable(false);
      return true;
    };

    if (initGoogle()) {
      clearTimeout(unavailableTimer);
      return () => {
        disposed = true;
      };
    }

    let script = document.querySelector('script[src="https://accounts.google.com/gsi/client"]') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }

    const onLoad = () => {
      if (initGoogle()) clearTimeout(unavailableTimer);
    };
    script.addEventListener("load", onLoad, { once: true });

    return () => {
      disposed = true;
      clearTimeout(unavailableTimer);
      script.removeEventListener("load", onLoad);
    };
  }, [googleClientId, hasGoogleClientId, loginWithGoogleCredential, setLocation, toast]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    const result = await login(form.email, form.password);
    if (!result.ok) {
      const isVerifyError = result.error.toLowerCase().includes("verify");
      setNeedsEmailVerification(isVerifyError);
      if (!isVerifyError) setVerificationLink(null);
      toast({ title: "Sign in failed", description: result.error, variant: "destructive" });
      return;
    }
    setNeedsEmailVerification(false);
    setVerificationLink(null);
    toast({ title: "Welcome back!" });
    setLocation("/account");
  };

  const resendVerification = async () => {
    if (!form.email) {
      toast({ title: "Enter your email", description: "Type your account email to resend verification.", variant: "destructive" });
      return;
    }

    const result = await resendEmailVerification(form.email);
    if (!result.ok) {
      toast({ title: "Could not resend", description: result.error, variant: "destructive" });
      return;
    }

    setVerificationLink(result.verificationLink);
    toast({ title: "Verification link generated", description: "Open the link below to verify this email." });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-md">
      <div className="bg-card border border-card-border rounded-3xl p-8 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold mb-1">Welcome back</h1>
        <p className="text-sm text-muted-foreground mb-6">Sign in to track orders, manage your wishlist and more.</p>
        {hasGoogleClientId ? (
          <div>
            <div ref={googleBtnRef} className="mb-2 flex justify-center" data-testid="button-google-login" />
            {!googleReady && !googleUnavailable && (
              <p className="text-xs text-center text-muted-foreground mb-2">Loading Google sign-in...</p>
            )}
            {googleUnavailable && (
              <div className="mb-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
                Google sign-in is temporarily unavailable. Check internet or script blocking and refresh.
              </div>
            )}
          </div>
        ) : (
          <div className="mb-4 space-y-2">
            <Button type="button" variant="outline" className="w-full h-11" disabled>
              Continue with Google
            </Button>
            <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
              Google sign-in is unavailable because `VITE_GOOGLE_CLIENT_ID` is missing.
            </div>
          </div>
        )}
        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-border" /><span className="text-xs text-muted-foreground">OR</span><div className="flex-1 h-px bg-border" />
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label>Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="pl-9 h-11" placeholder="you@email.com" />
            </div>
          </div>
          <div>
            <Label>Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type={show ? "text" : "password"} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="pl-9 pr-10 h-11" />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="flex justify-between items-center text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" className="rounded" /> Remember me</label>
            <a href="#" className="text-primary font-medium">Forgot password?</a>
          </div>
          <Button type="submit" className="w-full h-11" data-testid="button-login-submit">Sign In</Button>
        </form>
        {needsEmailVerification && (
          <div className="mt-4 rounded-xl border bg-amber-50/60 p-3 space-y-2">
            <p className="text-xs text-muted-foreground">This account is not verified yet.</p>
            <Button type="button" variant="outline" className="w-full h-10" onClick={resendVerification}>
              Resend verification link
            </Button>
            {verificationLink && (
              <a href={verificationLink} className="text-xs text-primary font-medium break-all">
                {verificationLink}
              </a>
            )}
          </div>
        )}
        <p className="text-sm text-center mt-6 text-muted-foreground">
          New to Prolink? <Link href="/register" className="text-primary font-bold">Create an account</Link>
        </p>
        <p className="text-xs text-center mt-3 text-muted-foreground">
          Are you an administrator? <Link href="/admin/login" className="text-primary font-medium">Admin login</Link>
        </p>
      </div>
    </div>
  );
};
