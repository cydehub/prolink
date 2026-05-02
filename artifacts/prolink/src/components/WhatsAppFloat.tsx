import { MessageCircle } from "lucide-react";
import { useStoreContent } from "@/contexts/StoreContentContext";

export const WhatsAppFloat = () => {
  const { profile } = useStoreContent();
  return (
    <a
      href={`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}?text=Hi%20${encodeURIComponent(profile.storeName)}%2C%20I%20have%20a%20question%20about%20your%20products`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-20 md:bottom-6 left-4 md:left-6 z-30 w-14 h-14 rounded-full bg-emerald-500 text-white shadow-2xl flex items-center justify-center hover:scale-105 transition-transform"
      aria-label="WhatsApp"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
};
