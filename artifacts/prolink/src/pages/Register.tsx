import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { User, Mail, Lock, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export const RegisterPage = () => {
  const { register, loginWithGoogleCredential } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [googleReady, setGoogleReady] = useState(false);
  const [googleUnavailable, setGoogleUnavailable] = useState(false);
  const [verificationLink, setVerificationLink] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  const hasGoogleClientId = Boolean(googleClientId?.trim());

  useEffect(() => {
    if (!googleClientId) return;

    let disposed = false;
    const unavailableTimer = setTimeout(() => {
      if (!disposed && !window.google) setGoogleUnavailable(true);
    }, 5000);

    const initGoogle = () => {
      if (disposed || !googleBtnRef.current || !window.google) return false;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response: { credential?: string }) => {
          if (!response.credential) return;
          const result = loginWithGoogleCredential(response.credential);
          if (!result.ok) {
            toast({ title: "Google sign-up failed", description: result.error, variant: "destructive" });
            return;
          }
          toast({ title: "Signed up with Google" });
          setLocation("/account");
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        text: "signup_with",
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
  }, [googleClientId, loginWithGoogleCredential, setLocation, toast]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return;
    const result = await register(form);
    if (!result.ok) {
      toast({ title: "Could not create account", description: result.error, variant: "destructive" });
      return;
    }

    setVerificationLink(result.verificationLink);
    toast({ title: "Account created", description: "Verify your email using the link below, then sign in." });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-md">
      <div className="bg-card border border-card-border rounded-3xl p-8 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold mb-1">Create your account</h1>
        <p className="text-sm text-muted-foreground mb-6">Join Prolink and enjoy faster checkout, exclusive deals and more.</p>
        {hasGoogleClientId ? (
          <div className="mb-4">
            <div className="flex justify-center" ref={googleBtnRef} />
            {!googleReady && !googleUnavailable && (
              <p className="text-xs text-center text-muted-foreground mt-2">Loading Google sign-up...</p>
            )}
            {googleUnavailable && (
              <div className="mt-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
                Google sign-up is temporarily unavailable. Check internet or script blocking and refresh.
              </div>
            )}
          </div>
        ) : (
          <div className="mb-4 space-y-2">
            <Button type="button" variant="outline" className="w-full h-11" disabled>
              Sign up with Google
            </Button>
            <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
              Google sign-up requires `VITE_GOOGLE_CLIENT_ID` in your .env file.
            </div>
          </div>
        )}
        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-border" /><span className="text-xs text-muted-foreground">OR</span><div className="flex-1 h-px bg-border" />
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label>Full name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="pl-9 h-11" />
            </div>
          </div>
          <div>
            <Label>Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="pl-9 h-11" />
            </div>
          </div>
          <div>
            <Label>Phone</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="pl-9 h-11" placeholder="07XX XXX XXX" />
            </div>
          </div>
          <div>
            <Label>Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="pl-9 h-11" />
            </div>
          </div>
          <Button type="submit" className="w-full h-11">Create Account</Button>
        </form>
        {verificationLink && (
          <div className="mt-4 rounded-xl border bg-emerald-50 p-4 space-y-3">
            <p className="text-sm font-semibold">Verify your email to activate your account</p>
            <p className="text-xs text-muted-foreground">Click the link below to verify your email address. You will be able to sign in after verification.</p>
            <a
              href={verificationLink}
              className="inline-block text-sm text-primary font-bold underline break-all"
              target="_blank"
              rel="noopener noreferrer"
            >
              {verificationLink}
            </a>
            <div className="pt-1">
              <Link href="/login">
                <Button type="button" className="w-full h-11">Go to Sign In</Button>
              </Link>
            </div>
          </div>
        )}
        {!verificationLink && (
          <p className="text-sm text-center mt-6 text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary font-bold">Sign in</Link>
          </p>
        )}
      </div>
    </div>
  );
};
