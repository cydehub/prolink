import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileBottomNav } from "./MobileBottomNav";
import { AIAssistant } from "@/components/AIAssistant";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

export const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <Footer />
      <MobileBottomNav />
      <AIAssistant />
      <WhatsAppFloat />
    </div>
  );
};
