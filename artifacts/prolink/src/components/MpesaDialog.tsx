import { useState, useEffect } from "react";
import { Loader2, Check, Smartphone, Shield } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppSettings } from "@/contexts/AppSettingsContext";

export const MERCHANT_NUMBER = "0116210895";
export const MERCHANT_NAME = "Prolink Merchant";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amount: number;
  reference?: string;
  onSuccess?: (transactionCode: string) => void;
}

type Step = "phone" | "sending" | "pin" | "verifying" | "success";

export const MpesaDialog = ({ open, onOpenChange, amount, reference, onSuccess }: Props) => {
  const { formatPrice } = useAppSettings();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [txCode, setTxCode] = useState("");

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep("phone");
        setPhone("");
        setPin("");
        setTxCode("");
      }, 200);
    }
  }, [open]);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length < 9) return;
    setStep("sending");
    setTimeout(() => setStep("pin"), 1800);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) return;
    setStep("verifying");
    setTimeout(() => {
      const code = `Q${Math.random().toString(36).slice(2, 6).toUpperCase()}${Math.floor(1000 + Math.random() * 9000)}`;
      setTxCode(code);
      setStep("success");
      onSuccess?.(code);
    }, 1800);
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
            <div className="font-bold">{MERCHANT_NUMBER}</div>
            <div className="text-[11px] text-muted-foreground">{MERCHANT_NAME}</div>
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
              Send STK Push
            </Button>
            <p className="text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1">
              <Shield className="h-3 w-3" /> Simulated for demo. No real money is transferred.
            </p>
          </form>
        )}

        {step === "sending" && (
          <div className="py-8 flex flex-col items-center text-center gap-3">
            <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
            <div className="font-bold">Sending STK Push to +254 {phone}</div>
            <div className="text-xs text-muted-foreground">Pay to {MERCHANT_NUMBER} ({MERCHANT_NAME})</div>
          </div>
        )}

        {step === "pin" && (
          <form onSubmit={handlePinSubmit} className="space-y-3">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 mb-1">M-PESA Prompt</div>
              <div className="text-sm leading-relaxed">
                Pay {formatPrice(amount)} to <strong>{MERCHANT_NUMBER}</strong> ({MERCHANT_NAME}). Enter M-PESA PIN to authorise.
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Enter your M-Pesa PIN</label>
              <Input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder="● ● ● ●"
                className="text-center text-2xl tracking-[0.5em] h-12 font-bold"
                data-testid="input-mpesa-pin"
                autoFocus
              />
            </div>
            <Button type="submit" disabled={pin.length !== 4} className="w-full bg-emerald-500 hover:bg-emerald-600 h-11" data-testid="button-mpesa-confirm">
              Authorize Payment
            </Button>
          </form>
        )}

        {step === "verifying" && (
          <div className="py-8 flex flex-col items-center text-center gap-3">
            <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
            <div className="font-bold">Verifying payment...</div>
            <div className="text-xs text-muted-foreground">Please wait</div>
          </div>
        )}

        {step === "success" && (
          <div className="py-4 flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center">
              <Check className="h-8 w-8" />
            </div>
            <div className="font-display font-extrabold text-xl">Payment Successful!</div>
            <div className="text-sm text-muted-foreground">
              Confirmed. <strong>{formatPrice(amount)}</strong> sent to {MERCHANT_NAME}.
            </div>
            <div className="text-xs font-mono bg-muted/60 px-3 py-1.5 rounded">M-Pesa Code: {txCode}</div>
            <Button onClick={() => onOpenChange(false)} className="w-full mt-2 h-11" data-testid="button-mpesa-done">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
