import { useState } from "react";
import { Link, useLocation } from "wouter";
import { User, Mail, Lock, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export const RegisterPage = () => {
  const { register, loginWithGoogle } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return;
    register(form);
    toast({ title: "Account created!", description: "Welcome to Prolink." });
    setLocation("/account");
  };

  const google = () => {
    loginWithGoogle();
    toast({ title: "Signed up with Google" });
    setLocation("/account");
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-md">
      <div className="bg-card border border-card-border rounded-3xl p-8 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold mb-1">Create your account</h1>
        <p className="text-sm text-muted-foreground mb-6">Join Prolink and enjoy faster checkout, exclusive deals and more.</p>
        <button
          onClick={google}
          className="w-full flex items-center justify-center gap-3 border border-border h-11 rounded-lg font-medium hover-elevate mb-4"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Sign up with Google
        </button>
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
        <p className="text-sm text-center mt-6 text-muted-foreground">
          Already have an account? <Link href="/login" className="text-primary font-bold">Sign in</Link>
        </p>
      </div>
    </div>
  );
};
