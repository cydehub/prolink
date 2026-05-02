import { useState, useRef, useEffect } from "react";
import { MessageCircle, Send, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProducts } from "@/contexts/ProductsContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useStoreContent } from "@/contexts/StoreContentContext";

interface ChatMessage {
  role: "bot" | "user";
  text: string;
  suggestions?: string[];
}

const SUGGESTED = [
  "Do you have iPhone 15?",
  "Show me laptops under 70000",
  "Where do you deliver?",
  "How do I pay?",
];

const containsAny = (text: string, words: string[]) =>
  words.some((w) => text.includes(w));

export const AIAssistant = () => {
  const { products } = useProducts();
  const { formatPrice } = useAppSettings();
  const { profile } = useStoreContent();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "bot",
      text: "Hi! I'm Prolink Assistant. Ask me about products, deals, delivery, payment or warranty.",
      suggestions: SUGGESTED,
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const analyzeIntent = (q: string) => {
    if (containsAny(q, ["deliver", "shipping", "courier", "ship to", "delivery"])) return "delivery";
    if (containsAny(q, ["pay", "payment", "how to pay", "mpesa", "m-pesa", "card", "visa"])) return "payment";
    if (containsAny(q, ["warranty", "guarantee", "return"])) return "warranty";
    if (containsAny(q, ["contact", "phone number", "call you", "whatsapp", "support"])) return "contact";
    if (containsAny(q, ["deal", "discount", "offer", "punguzo", "sale"])) return "deals";
    if (containsAny(q, ["hello", "hi", "habari", "hey", "jambo", "mambo"])) return "greeting";
    return "product";
  };

  const respond = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) return "Please type a question.";
    const intent = analyzeIntent(q);
    const analysis = `I understood your request as: ${intent}.`;

    if (containsAny(q, ["hello", "hi", "habari", "hey", "jambo", "mambo"])) {
      return `${analysis}\nHi there! How can I help you today? You can ask me about prices, stock, delivery, payment or warranty.`;
    }
    if (containsAny(q, ["thank", "asante"])) return `${analysis}\nYou're welcome. Karibu sana!`;

    if (containsAny(q, ["deliver", "shipping", "courier", "ship to", "delivery"])) {
      return `${analysis}\nWe deliver countrywide. Same-day delivery within Nairobi for orders placed before 2 PM. Major towns: 1-2 days. Other areas: 2-4 days via G4S, Wells Fargo or Modern Coast couriers.`;
    }
    if (containsAny(q, ["pay", "payment", "how to pay", "mpesa", "m-pesa", "card", "visa"])) {
      return `${analysis}\nWe accept M-Pesa STK Push (merchant ${profile.mpesaMerchant}), Visa/Mastercard, bank transfer and pay-on-delivery in Nairobi. M-Pesa is the most popular and instant.`;
    }
    if (containsAny(q, ["warranty", "guarantee", "return"])) {
      return `${analysis}\nAll products come with manufacturer warranty (typically 1 year). 7-day return policy on unopened items. Faulty items can be returned within 14 days. See our Warranty page for details.`;
    }
    if (containsAny(q, ["contact", "phone number", "call you", "whatsapp", "support"])) {
      return `${analysis}\nReach us on WhatsApp/Call: ${profile.phone}. Email: ${profile.salesEmail}. Mon-Sat 8:30 AM - 6:30 PM. Located in Nairobi, Kenya.`;
    }
    if (containsAny(q, ["deal", "discount", "offer", "punguzo", "sale"])) {
      const offers = products.filter((p) => p.badge === "Offer" || p.oldPrice).slice(0, 5);
      if (!offers.length) return `${analysis}\nCheck our Deals page for the latest offers.`;
      return `${analysis}\nHere are some current deals:\n` + offers.map((p) => `• ${p.name} — ${formatPrice(p.price)}${p.oldPrice ? ` (was ${formatPrice(p.oldPrice)})` : ""}`).join("\n");
    }

    // category browsing
    const categoryMap: Record<string, string> = {
      laptop: "laptops", laptops: "laptops", macbook: "laptops",
      phone: "smartphones", phones: "smartphones", smartphone: "smartphones", smartphones: "smartphones",
      tablet: "tablets", tablets: "tablets", ipad: "tablets",
      headphone: "audio", headphones: "audio", earbud: "audio", earbuds: "audio", speaker: "audio",
      watch: "smartwatches", smartwatch: "smartwatches", smartwatches: "smartwatches",
      gaming: "gaming", playstation: "gaming", ps5: "gaming", xbox: "gaming", console: "gaming",
      camera: "cameras", drone: "cameras",
      tv: "home-electronics", router: "home-electronics", projector: "home-electronics",
      accessory: "accessories", accessories: "accessories", charger: "accessories", powerbank: "accessories", "power bank": "accessories",
    };
    const matchedCat = Object.keys(categoryMap).find((k) => q.includes(k));
    if (matchedCat) {
      let pool = products.filter((p) => p.category === categoryMap[matchedCat]);
      const priceMatch = q.match(/under\s+(\d{1,3}(?:[,.]?\d{3})*)/);
      if (priceMatch) {
        const limit = parseInt(priceMatch[1].replace(/[,.]/g, ""), 10);
        pool = pool.filter((p) => p.price <= limit);
      }
      pool = pool.slice(0, 5);
      if (!pool.length) return `${analysis}\nSorry, no ${matchedCat}s match that. Try our search bar or browse the category.`;
      return `${analysis}\nHere are some ${matchedCat}s I found:\n` + pool.map((p) => `• ${p.name} — ${formatPrice(p.price)} (${p.stock > 0 ? "in stock" : "out of stock"})`).join("\n");
    }

    const found = products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || (p.tags?.some((t) => q.includes(t.toLowerCase())) ?? false),
    ).slice(0, 4);
    if (found.length) {
      return `${analysis}\nYes, here is what I have:\n` + found.map((p) => `• ${p.name} — ${formatPrice(p.price)} (${p.stock > 0 ? `${p.stock} in stock` : "out of stock"})`).join("\n");
    }

    return `${analysis}\nI'm not sure I understood that. Try asking about a specific product, category, delivery, payment, or warranty. Or WhatsApp us on ${profile.phone} for personal help.`;
  };

  const send = (text: string) => {
    const userMsg: ChatMessage = { role: "user", text };
    const botText = respond(text);
    setMessages((prev) => [...prev, userMsg, { role: "bot", text: botText }]);
    setInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) send(input);
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 w-14 h-14 rounded-full gradient-hero text-white shadow-2xl flex items-center justify-center hover:scale-105 transition-transform"
        aria-label="AI assistant"
        data-testid="button-ai-assistant"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div className="fixed bottom-36 md:bottom-24 right-4 md:right-6 z-40 w-[calc(100vw-2rem)] max-w-sm h-[520px] max-h-[70vh] bg-popover border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 gradient-hero text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <div>
                <div className="font-bold text-sm">Prolink Assistant</div>
                <div className="text-[10px] opacity-90">Online · Replies instantly</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="hover:bg-white/10 rounded-full p-1">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 bg-muted/30">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-card border border-border rounded-bl-sm"
                }`}>
                  {m.text}
                  {m.suggestions && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {m.suggestions.map((s) => (
                        <button
                          key={s}
                          onClick={() => send(s)}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium hover:bg-primary/20"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="border-t p-2 flex gap-2 bg-background">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="h-10"
              data-testid="input-ai-message"
            />
            <Button type="submit" size="icon" className="h-10 w-10 shrink-0" disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
};
