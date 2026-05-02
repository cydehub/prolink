import { useState, useEffect } from "react";
import { Loader2, Check, Smartphone, Shield, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useStoreContent } from "@/contexts/StoreContentContext";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amount: number;
  reference?: string;
  onSuccess?: (transactionCode: string) => void;
}

type Step = "phone" | "sending" | "success" | "failed";

export const MpesaDialog = ({ open, onOpenChange, amount, reference, onSuccess }: Props) => {
  const { formatPrice } = useAppSettings();
  const { profile } = useStoreContent();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [txCode, setTxCode] = useState("");
  const [error, setError] = useState("");
  const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:8080";

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep("phone");
        setPhone("");
        setTxCode("");
        setError("");
      }, 200);
    }
  }, [open]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length < 9) return;

    setError("");
    setStep("sending");

    try {
      const response = await fetch(`${apiBase}/payments/mpesa/stk-push`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: cleaned,
          amount,
          reference,
          transactionDesc: `Payment to ${profile.storeName}`,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        checkoutRequestId?: string;
      };

      if (!response.ok || !payload.ok || !payload.checkoutRequestId) {
        setError(payload.error || "Failed to send STK push request.");
        setStep("failed");
        return;
      }

      setTxCode(payload.checkoutRequestId);
      setStep("success");
      onSuccess?.(payload.checkoutRequestId);
    } catch {
      setError("Could not reach payment server. Confirm API server is running.");
      setStep("failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-extrabold font-display">
              M
            </div>
            <div>
              <DialogTitle className="text-lg">M-Pesa STK Push</DialogTitle>
              <DialogDescription className="text-xs">Pay safely via Safaricom M-Pesa</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-xl bg-muted/60 border p-3 text-sm flex justify-between">
          <div>
            <div className="text-[11px] text-muted-foreground uppercase tracking-wide font-bold">Amount</div>
            <div className="font-display font-extrabold text-xl text-emerald-600">{formatPrice(amount)}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-muted-foreground uppercase tracking-wide font-bold">Pay to</div>
            <div className="font-bold">{profile.mpesaMerchant}</div>
            <div className="text-[11px] text-muted-foreground">{profile.mpesaName}</div>
          </div>
        </div>

        {step === "phone" && (
          <form onSubmit={handlePhoneSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">M-Pesa phone number</label>
              <div className="flex items-center gap-2 border rounded-lg pl-3 pr-1 h-11 bg-background">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">+254</span>
                <Input
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="712 345 678"
                  className="border-0 focus-visible:ring-0 h-9 px-1"
                  data-testid="input-mpesa-phone"
                  required
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                You will receive a prompt on your phone. Enter your PIN to authorize the payment.
              </p>
            </div>
            {reference && (
              <div className="text-xs text-muted-foreground">Reference: <span className="font-mono">{reference}</span></div>
            )}
            <Button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 h-11" data-testid="button-mpesa-send">
              Send Real STK Push
            </Button>
            <p className="text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1">
              <Shield className="h-3 w-3" /> Your PIN is entered on your phone prompt, not on this website.
            </p>
          </form>
        )}

        {step === "sending" && (
          <div className="py-8 flex flex-col items-center text-center gap-3">
            <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
            <div className="font-bold">Sending STK Push to +254 {phone.replace(/^0/, "")}</div>
            <div className="text-xs text-muted-foreground">Pay to {profile.mpesaMerchant} ({profile.mpesaName})</div>
          </div>
        )}

        {step === "failed" && (
          <div className="py-4 flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-red-500 text-white flex items-center justify-center">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <div className="font-display font-extrabold text-xl">STK Request Failed</div>
            <div className="text-sm text-muted-foreground">{error}</div>
            <Button variant="outline" onClick={() => setStep("phone")} className="w-full mt-2 h-11">
              Try Again
            </Button>
          </div>
        )}

        {step === "success" && (
          <div className="py-4 flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center">
              <Check className="h-8 w-8" />
            </div>
            <div className="font-display font-extrabold text-xl">Payment Successful!</div>
            <div className="text-sm text-muted-foreground">
              STK request accepted for <strong>{formatPrice(amount)}</strong> to {profile.mpesaName}. Complete on your phone.
            </div>
            <div className="text-xs font-mono bg-muted/60 px-3 py-1.5 rounded">Checkout Request ID: {txCode}</div>
            <Button onClick={() => onOpenChange(false)} className="w-full mt-2 h-11" data-testid="button-mpesa-done">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
