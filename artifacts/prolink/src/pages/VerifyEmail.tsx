import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export const VerifyEmailPage = () => {
  const { verifyEmail } = useAuth();
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<"checking" | "success" | "error">("checking");
  const [message, setMessage] = useState("Verifying your email...");

  const token = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("token") || "";
  }, []);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Verification token is missing.");
      return;
    }

    const result = verifyEmail(token);
    if (!result.ok) {
      setStatus("error");
      setMessage(result.error);
      return;
    }

    setStatus("success");
    setMessage("Your email is verified successfully.");
  }, [token, verifyEmail]);

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <div className="bg-card border border-card-border rounded-3xl p-8 shadow-sm text-center space-y-4">
        {status === "checking" && <div className="text-sm text-muted-foreground">Verifying...</div>}
        {status === "success" && <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />}
        {status === "error" && <XCircle className="h-10 w-10 text-red-500 mx-auto" />}

        <h1 className="font-display text-2xl font-extrabold">
          {status === "success" ? "Email verified" : status === "error" ? "Verification failed" : "Email verification"}
        </h1>
        <p className="text-sm text-muted-foreground">{message}</p>

        {status === "success" ? (
          <Button className="w-full" onClick={() => setLocation("/account")}>
            Continue to my account
          </Button>
        ) : (
          <Link href="/login" className="inline-block w-full">
            <Button className="w-full" variant="outline">
              Back to sign in
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};
