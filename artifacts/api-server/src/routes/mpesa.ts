import { Router, type IRouter } from "express";
import { logger } from "../lib/logger";

type MpesaEnv = "sandbox" | "production";

interface StkPushRequestBody {
  phone: string;
  amount: number;
  reference?: string;
  transactionDesc?: string;
}

interface TokenResponse {
  access_token?: string;
  expires_in?: string;
}

interface CallbackItem {
  Name?: string;
  Value?: string | number;
}

interface MpesaStatusRecord {
  checkoutRequestId: string;
  merchantRequestId?: string;
  status: "pending" | "success" | "failed";
  resultCode?: number;
  resultDesc?: string;
  mpesaReceiptNumber?: string;
  amount?: number;
  phoneNumber?: string;
  transactionDate?: number;
  updatedAt: string;
}

let tokenCache: { value: string; expiresAt: number } | null = null;
const statusStore = new Map<string, MpesaStatusRecord>();

const router: IRouter = Router();

const now = () => Date.now();

const getMpesaEnv = (): MpesaEnv =>
  process.env["MPESA_ENV"] === "production" ? "production" : "sandbox";

const getMpesaBaseUrl = () =>
  getMpesaEnv() === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

const normalizePhone = (value: string): string | null => {
  const cleaned = value.replace(/\D/g, "");
  if (cleaned.startsWith("254") && cleaned.length === 12) return cleaned;
  if (cleaned.startsWith("0") && cleaned.length === 10) return `254${cleaned.slice(1)}`;
  if (cleaned.length === 9) return `254${cleaned}`;
  return null;
};

const getTimestamp = () => {
  const d = new Date();
  const p = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};

const readRequired = (key: string) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`${key} is required`);
  }
  return value;
};

const getAccessToken = async () => {
  if (tokenCache && tokenCache.expiresAt > now() + 5_000) {
    return tokenCache.value;
  }

  const consumerKey = readRequired("MPESA_CONSUMER_KEY");
  const consumerSecret = readRequired("MPESA_CONSUMER_SECRET");
  const credentials = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

  const tokenUrl = `${getMpesaBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`;
  const response = await fetch(tokenUrl, {
    method: "GET",
    headers: {
      Authorization: `Basic ${credentials}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to get token: ${response.status} ${errorText}`);
  }

  const data = (await response.json()) as TokenResponse;
  if (!data.access_token) {
    throw new Error("No access token returned by M-Pesa API");
  }

  const ttlMs = Number(data.expires_in || "3599") * 1000;
  tokenCache = { value: data.access_token, expiresAt: now() + ttlMs };
  return data.access_token;
};

router.post("/payments/mpesa/stk-push", async (req, res) => {
  try {
    const { phone, amount, reference, transactionDesc } = req.body as StkPushRequestBody;

    const normalizedPhone = normalizePhone(phone || "");
    const numericAmount = Math.round(Number(amount));

    if (!normalizedPhone) {
      return res.status(400).json({ ok: false, error: "A valid Kenyan phone number is required." });
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ ok: false, error: "Amount must be greater than 0." });
    }

    const shortCode = readRequired("MPESA_SHORTCODE");
    const passkey = readRequired("MPESA_PASSKEY");
    const callbackUrl = readRequired("MPESA_CALLBACK_URL");
    const transactionType = process.env["MPESA_TRANSACTION_TYPE"] || "CustomerPayBillOnline";

    const token = await getAccessToken();
    const timestamp = getTimestamp();
    const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString("base64");

    const payload = {
      BusinessShortCode: shortCode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: transactionType,
      Amount: numericAmount,
      PartyA: normalizedPhone,
      PartyB: shortCode,
      PhoneNumber: normalizedPhone,
      CallBackURL: callbackUrl,
      AccountReference: (reference || "Prolink Order").slice(0, 20),
      TransactionDesc: (transactionDesc || "Prolink checkout payment").slice(0, 40),
    };

    const response = await fetch(`${getMpesaBaseUrl()}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    const data = text ? (JSON.parse(text) as Record<string, string>) : {};

    if (!response.ok) {
      logger.error({ status: response.status, body: data }, "M-Pesa STK request failed");
      return res.status(502).json({ ok: false, error: "M-Pesa request failed.", details: data });
    }

    const responseCode = data["ResponseCode"];
    if (responseCode !== "0") {
      return res.status(400).json({
        ok: false,
        error: data["errorMessage"] || data["ResponseDescription"] || "M-Pesa rejected the request.",
        details: data,
      });
    }

    const checkoutRequestId = data["CheckoutRequestID"];
    if (checkoutRequestId) {
      statusStore.set(checkoutRequestId, {
        checkoutRequestId,
        merchantRequestId: data["MerchantRequestID"],
        status: "pending",
        resultCode: 0,
        resultDesc: data["ResponseDescription"] || "STK push sent. Awaiting callback.",
        updatedAt: new Date().toISOString(),
      });
    }

    return res.json({
      ok: true,
      checkoutRequestId,
      merchantRequestId: data["MerchantRequestID"],
      customerMessage: data["CustomerMessage"],
      responseDescription: data["ResponseDescription"],
    });
  } catch (error) {
    logger.error({ err: error }, "Error processing M-Pesa STK push");
    return res.status(500).json({ ok: false, error: "Unable to process M-Pesa payment request." });
  }
});

router.post("/payments/mpesa/callback", (req, res) => {
  const callback = (req.body as { Body?: { stkCallback?: {
    CheckoutRequestID?: string;
    MerchantRequestID?: string;
    ResultCode?: number;
    ResultDesc?: string;
    CallbackMetadata?: { Item?: CallbackItem[] };
  } } })?.Body?.stkCallback;

  if (!callback?.CheckoutRequestID) {
    logger.warn({ payload: req.body }, "M-Pesa callback missing CheckoutRequestID");
    return res.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const metadata = callback.CallbackMetadata?.Item || [];
  const getField = (name: string) => metadata.find((x) => x.Name === name)?.Value;

  const record: MpesaStatusRecord = {
    checkoutRequestId: callback.CheckoutRequestID,
    merchantRequestId: callback.MerchantRequestID,
    status: callback.ResultCode === 0 ? "success" : "failed",
    resultCode: callback.ResultCode,
    resultDesc: callback.ResultDesc,
    mpesaReceiptNumber: typeof getField("MpesaReceiptNumber") === "string" ? (getField("MpesaReceiptNumber") as string) : undefined,
    amount: typeof getField("Amount") === "number" ? (getField("Amount") as number) : undefined,
    phoneNumber: typeof getField("PhoneNumber") === "number" ? String(getField("PhoneNumber")) : typeof getField("PhoneNumber") === "string" ? (getField("PhoneNumber") as string) : undefined,
    transactionDate: typeof getField("TransactionDate") === "number" ? (getField("TransactionDate") as number) : undefined,
    updatedAt: new Date().toISOString(),
  };

  statusStore.set(callback.CheckoutRequestID, record);
  logger.info({ checkoutRequestId: callback.CheckoutRequestID, resultCode: callback.ResultCode }, "M-Pesa callback received");
  return res.json({ ResultCode: 0, ResultDesc: "Accepted" });
});

router.get("/payments/mpesa/status/:checkoutRequestId", (req, res) => {
  const checkoutRequestId = req.params["checkoutRequestId"];
  if (!checkoutRequestId) {
    return res.status(400).json({ ok: false, error: "checkoutRequestId is required." });
  }

  const status = statusStore.get(checkoutRequestId);
  if (!status) {
    return res.json({
      ok: true,
      status: "pending",
      checkoutRequestId,
      resultDesc: "Awaiting callback from Safaricom.",
    });
  }

  return res.json({
    ok: true,
    checkoutRequestId,
    merchantRequestId: status.merchantRequestId,
    status: status.status,
    resultCode: status.resultCode,
    resultDesc: status.resultDesc,
    mpesaReceiptNumber: status.mpesaReceiptNumber,
    amount: status.amount,
    phoneNumber: status.phoneNumber,
    transactionDate: status.transactionDate,
    updatedAt: status.updatedAt,
  });
});

export default router;
