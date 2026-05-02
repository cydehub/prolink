import { useEffect, useState } from "react";
import { Truck, Phone, Shield } from "lucide-react";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useStoreContent } from "@/contexts/StoreContentContext";

const messages = [
  { icon: Truck, key: "promo.deliveryNairobi" as const },
  { icon: Phone, key: "promo.mpesa" as const },
  { icon: Shield, key: "promo.warranty" as const },
];

export const AnnouncementBar = () => {
  const { t } = useAppSettings();
  const { profile } = useStoreContent();
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setIdx((p) => (p + 1) % messages.length), 4500);
    return () => clearInterval(i);
  }, []);
  const Active = messages[idx];
  const Icon = Active.icon;
  return (
    <div className="bg-primary text-primary-foreground text-xs">
      <div className="container mx-auto px-4 h-9 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 truncate">
          <Icon className="h-3.5 w-3.5" />
          <span className="truncate font-medium">{t(Active.key)}</span>
        </div>
        <div className="hidden md:flex items-center gap-5 text-primary-foreground/80">
          <a href={`tel:${profile.whatsapp}`} className="hover:text-white">Call: {profile.phone}</a>
          <a href={`mailto:${profile.salesEmail}`} className="hover:text-white">{profile.salesEmail}</a>
          <a href="/blog" className="hover:text-white">Blog</a>
        </div>
      </div>
    </div>
  );
};
