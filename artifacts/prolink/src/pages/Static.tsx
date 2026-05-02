import { Link } from "wouter";
import { MapPin, Phone, Mail, Clock, Truck, Shield, RefreshCw, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useStoreContent } from "@/contexts/StoreContentContext";

export const AboutPage = () => (
  <div className="container mx-auto px-4 py-8 max-w-4xl">
    <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight mb-6">About Prolink</h1>
    <div className="prose prose-sm max-w-none text-foreground space-y-4">
      <p className="lead text-lg text-muted-foreground">Prolink is Kenya's premier electronics destination, bringing you 100% genuine smartphones, laptops, audio gear, gaming consoles and accessories at prices you'll love.</p>
      <h2 className="font-display text-xl font-extrabold mt-6">Our Mission</h2>
      <p>To make world-class technology accessible to every Kenyan, with honest pricing, fast delivery and warm, expert customer service.</p>
      <h2 className="font-display text-xl font-extrabold mt-6">Why Shop With Us</h2>
      <ul className="space-y-2">
        <li><strong>Genuine products:</strong> We are authorized resellers for Apple, Samsung, HP, Dell, Lenovo, Sony, JBL and more.</li>
        <li><strong>Fast delivery:</strong> Same-day delivery in Nairobi, 1-4 days countrywide.</li>
        <li><strong>Easy payments:</strong> M-Pesa STK Push, cards, bank transfer or pay-on-delivery.</li>
        <li><strong>Warranty support:</strong> Local service centre in Nairobi with manufacturer-trained technicians.</li>
      </ul>
      <h2 className="font-display text-xl font-extrabold mt-6">Visit Us</h2>
      <p>We are located in the heart of Nairobi CBD. Walk in to test, compare and pick up your gadgets the same day.</p>
    </div>
  </div>
);

export const ContactPage = () => {
  const { toast } = useToast();
  const { profile } = useStoreContent();
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Contact Us</h1>
      <p className="text-muted-foreground mb-8">We'd love to hear from you. Reach out via any channel below.</p>
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-3">
          {[
            { icon: MapPin, title: "Visit our shop", v: profile.address },
            { icon: Phone, title: "Call or WhatsApp", v: profile.phone },
            { icon: Mail, title: "Email us", v: profile.salesEmail },
            { icon: Clock, title: "Opening hours", v: "Mon-Sat 8:30 AM - 6:30 PM · Sun 10 AM - 4 PM" },
          ].map(({ icon: Icon, title, v }) => (
            <div key={title} className="flex items-start gap-3 p-4 bg-card border rounded-2xl">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0"><Icon className="h-5 w-5" /></div>
              <div><div className="font-bold text-sm">{title}</div><div className="text-sm text-muted-foreground">{v}</div></div>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); toast({ title: "Message sent!", description: "We'll get back to you within 24 hours." }); (e.target as HTMLFormElement).reset(); }}
          className="bg-card border rounded-2xl p-6 space-y-3"
        >
          <h2 className="font-bold text-lg mb-2">Send us a message</h2>
          <div><Label>Name</Label><Input required /></div>
          <div><Label>Email</Label><Input type="email" required /></div>
          <div><Label>Phone</Label><Input type="tel" /></div>
          <div><Label>Message</Label><Textarea rows={4} required /></div>
          <Button type="submit" className="w-full">Send Message</Button>
        </form>
      </div>
    </div>
  );
};

const SimplePage = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="container mx-auto px-4 py-8 max-w-3xl">
    <Link href="/" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1 mb-4"><ChevronRight className="h-3 w-3 rotate-180" /> Home</Link>
    <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight mb-6">{title}</h1>
    <div className="prose prose-sm max-w-none text-foreground space-y-4 leading-relaxed">{children}</div>
  </div>
);

export const ShippingPage = () => (
  <ShippingContent />
);

const ShippingContent = () => {
  const { profile } = useStoreContent();
  return (
  <SimplePage title="Shipping & Delivery">
    <div className="grid sm:grid-cols-3 gap-3 not-prose mb-6">
      <div className="p-4 bg-card border rounded-xl"><Truck className="h-5 w-5 text-primary mb-2" /><div className="font-bold">Same-day Nairobi</div><div className="text-sm text-muted-foreground">Order before 2 PM</div></div>
      <div className="p-4 bg-card border rounded-xl"><Truck className="h-5 w-5 text-primary mb-2" /><div className="font-bold">1-2 days major towns</div><div className="text-sm text-muted-foreground">Mombasa, Kisumu, Nakuru</div></div>
      <div className="p-4 bg-card border rounded-xl"><Truck className="h-5 w-5 text-primary mb-2" /><div className="font-bold">2-4 days countrywide</div><div className="text-sm text-muted-foreground">All 47 counties</div></div>
    </div>
    <h2>Delivery rates</h2>
    <ul>
      <li><strong>Within Nairobi:</strong> Free for orders over KSh 50,000, otherwise KSh 300.</li>
      <li><strong>Major towns:</strong> KSh 600 flat rate.</li>
      <li><strong>Other counties:</strong> KSh 600-1,200 depending on courier.</li>
    </ul>
    <h2>Couriers we use</h2>
    <p>G4S Courier, Wells Fargo, Modern Coast Courier, Sendy and selected boda boda partners for last-mile in Nairobi.</p>
    <h2>Order tracking</h2>
    <p>You will receive an SMS with tracking details once your order is dispatched. Reach our team on WhatsApp {profile.phone} for live updates.</p>
  </SimplePage>
);
};

export const WarrantyPage = () => (
  <WarrantyContent />
);

const WarrantyContent = () => {
  const { profile } = useStoreContent();
  return (
  <SimplePage title="Warranty & Returns">
    <div className="grid sm:grid-cols-3 gap-3 not-prose mb-6">
      <div className="p-4 bg-card border rounded-xl"><Shield className="h-5 w-5 text-primary mb-2" /><div className="font-bold">Manufacturer warranty</div><div className="text-sm text-muted-foreground">Typically 12 months</div></div>
      <div className="p-4 bg-card border rounded-xl"><RefreshCw className="h-5 w-5 text-primary mb-2" /><div className="font-bold">7-day returns</div><div className="text-sm text-muted-foreground">Unopened items</div></div>
      <div className="p-4 bg-card border rounded-xl"><RefreshCw className="h-5 w-5 text-primary mb-2" /><div className="font-bold">14-day faulty</div><div className="text-sm text-muted-foreground">Defective items</div></div>
    </div>
    <h2>Warranty coverage</h2>
    <p>All products sold by Prolink are 100% genuine and come with manufacturer warranty (typically 12 months unless stated otherwise). Warranty covers manufacturing defects but not physical damage, water damage or unauthorized modifications.</p>
    <h2>How to claim</h2>
    <ol>
      <li>Contact us on WhatsApp {profile.phone} with your order number and a description of the issue.</li>
      <li>We will book a slot at our Nairobi service centre or arrange courier collection.</li>
      <li>Diagnosis: 24-48 hours. Repair or replacement: 1-7 days depending on parts.</li>
    </ol>
    <h2>Returns policy</h2>
    <p>Items can be returned within 7 days if unopened and in original packaging. Faulty items can be returned within 14 days. Refunds are processed via M-Pesa or bank transfer within 3-5 business days.</p>
  </SimplePage>
);
};

export const PrivacyPage = () => (
  <PrivacyContent />
);

const PrivacyContent = () => {
  const { profile } = useStoreContent();
  return (
  <SimplePage title="Privacy Policy">
    <p>Last updated: April 28, 2026.</p>
    <p>Prolink respects your privacy and is committed to protecting your personal data. This policy explains how we collect, use and safeguard your information when you use our website.</p>
    <h2>Information we collect</h2>
    <ul>
      <li>Personal details: name, email, phone, delivery address.</li>
      <li>Payment details: handled by M-Pesa, card processors and banks (we do not store card numbers).</li>
      <li>Browsing data: pages visited, search queries (anonymized).</li>
    </ul>
    <h2>How we use it</h2>
    <p>To process orders, deliver products, provide customer support, send order updates and (with your consent) marketing emails.</p>
    <h2>Sharing</h2>
    <p>We share data only with delivery couriers, payment processors and as required by Kenyan law.</p>
    <h2>Your rights</h2>
    <p>You can request access, correction or deletion of your data by emailing {profile.salesEmail}.</p>
  </SimplePage>
);
};

export const TermsPage = () => (
  <SimplePage title="Terms of Service">
    <p>By using Prolink you agree to the following terms.</p>
    <h2>Orders</h2>
    <p>All orders are subject to product availability. We reserve the right to cancel any order at our discretion (with full refund).</p>
    <h2>Pricing</h2>
    <p>Prices are in Kenyan Shillings (KSh) and include VAT where applicable. We may change prices at any time without notice.</p>
    <h2>Payment</h2>
    <p>We accept M-Pesa, Visa, Mastercard, bank transfer and cash-on-delivery (Nairobi only). Orders must be paid in full before dispatch unless agreed otherwise.</p>
    <h2>Liability</h2>
    <p>Our liability is limited to the value of the product purchased. We are not liable for indirect or consequential losses.</p>
    <h2>Governing law</h2>
    <p>These terms are governed by the laws of Kenya. Any disputes shall be resolved in Nairobi courts.</p>
  </SimplePage>
);
