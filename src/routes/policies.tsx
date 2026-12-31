import { createFileRoute } from "@tanstack/react-router";
import { PageHero, PageShell } from "@/components/page-shell";
import { useStorefrontData } from "@/lib/storefront-state";
import { ShieldCheck, Truck, RotateCcw, CreditCard, FileText, Headphones } from "lucide-react";

export const Route = createFileRoute("/policies")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.brand-zone.lk/policies" }],
    meta: [
      { title: "Delivery, Returns & Store Policies — Brand Zone" },
      {
        name: "description",
        content: "Read Brand Zone's delivery, payment, returns, and exchange policies for online orders in Sri Lanka.",
      },
    ],
  }),
  component: PoliciesPage,
});

const defaultPolicies: Record<
  string,
  { label: string; icon: typeof Truck; content: string }
> = {
  shippingInformation: {
    label: "Shipping Information",
    icon: Truck,
    content: `We offer fast, secure islandwide delivery across all provinces of Sri Lanka.

• Western Province (Colombo, Gonawala, Gampaha): Delivery within 1–2 business days.
• Outstation Provinces: Delivery within 2–4 business days via our partner couriers (Pronto, Domex).
• Standard Islandwide Delivery Fee: Flat rate of LKR 450.
• Free Islandwide Shipping: Automatically applied at checkout on qualifying orders (see live delivery rule below).
• Order Tracking: You will receive an SMS and email notification with a live tracking link as soon as your parcel is dispatched.
• Free In-Store Pickup: Order online and pick up at our flagship store in Makola at no additional charge during regular store hours.`,
  },
  returnPolicy: {
    label: "Returns & Exchanges",
    icon: RotateCcw,
    content: `We want you to love your streetwear fit. If you need a different size or style:

• 14-Day Exchange Window: Items can be exchanged within 14 calendar days of delivery.
• Condition Guidelines: Garments must be unworn, unwashed, unaltered, and returned in their original packaging with all Brand Zone tags intact.
• In-Store Exchanges: Bring your receipt or order confirmation to our Makola store for immediate, on-the-spot exchange.
• Doorstep Courier Exchange: Contact customer care via WhatsApp or email to arrange a two-way courier exchange directly at your address.
• Hygiene Exclusions: For hygiene and safety standards, caps, beanies, innerwear, socks, and items marked 'Final Sale' are non-exchangeable.`,
  },
  refundPolicy: {
    label: "Refunds Policy",
    icon: CreditCard,
    content: `• Manufacturing Defects & Damaged Goods: If your item arrives with any defect or damage, notify us within 48 hours of receipt for an immediate full refund or complimentary replacement.
• Sizing & Preference: Sizing exchanges or style changes are fulfilled via item replacement or digital store credit valid for 12 months.
• Processing Timelines: Approved bank/card payment refunds are initiated within 3–5 working days and credited back to your original payment method in accordance with your issuing bank's policies.`,
  },
  termsAndConditions: {
    label: "Terms & Conditions",
    icon: FileText,
    content: `Welcome to Brand Zone (www.brand-zone.lk). By using our website and purchasing our products, you agree to comply with and be bound by the following terms:

1. Product Availability: All products are subject to stock availability. In the rare event an item is oversold, we will notify you immediately and issue a prompt refund.
2. Pricing: All prices are displayed in Sri Lankan Rupees (LKR) and include applicable local taxes. We reserve the right to correct pricing errors and adjust rates prior to order confirmation.
3. Order Acceptance: An order confirmation email indicates receipt of your order; a legally binding contract is formed once your order is dispatched.
4. Intellectual Property: All trademarks, photography, logos, graphic tees, and streetwear artwork are the exclusive intellectual property of Brand Zone. Unauthorized reproduction or commercial use is strictly prohibited.
5. User Accounts: You are responsible for safeguarding your login credentials. Brand Zone reserves the right to terminate accounts involved in fraudulent activity or coupon exploitation.`,
  },
  privacyPolicy: {
    label: "Privacy Policy",
    icon: ShieldCheck,
    content: `Brand Zone is committed to protecting your personal data and respecting your privacy:

1. Information We Collect: When you place an order, create an account, or contact us, we collect your name, shipping address, telephone number, email, and order history.
2. Payment Security: All payment transactions are encrypted and processed through certified, PCI-DSS compliant payment gateways. Brand Zone never stores your credit/debit card numbers or CVV.
3. How We Use Information: Your information is strictly utilized to process transactions, fulfill deliveries, send shipping updates, and provide personalized support.
4. Third-Party Disclosure: We never sell, rent, or distribute customer details to third-party marketing companies. Data is shared exclusively with our logistics delivery partners to ensure your parcel reaches your address.
5. Data Rights: You have the right to review, update, or request the deletion of your personal data at any time by contacting hello@brandzone.lk.`,
  },
  supportInformation: {
    label: "Customer Support",
    icon: Headphones,
    content: `Our customer care team is here to assist you with sizing advice, order tracking, styling, and general inquiries:

• Flagship Store: Brand Zone, 74/3/3, Makola South, Makola.
• Store Opening Hours:
  – Monday to Saturday: 10:00 AM – 8:00 PM
  – Sunday: 10:00 AM – 6:00 PM
• Hotline & WhatsApp: 076 0121943
• Support Email: hello@brandzone.lk
• Average Response Time: Inquiries received via WhatsApp and email are typically addressed within 2 to 4 business hours.`,
  },
};

const policyOrder = [
  "shippingInformation",
  "returnPolicy",
  "refundPolicy",
  "termsAndConditions",
  "privacyPolicy",
  "supportInformation",
] as const;

function formatLiveShippingPolicy(policies: NonNullable<ReturnType<typeof useStorefrontData>["data"]>["settings"] | undefined) {
  if (policies?.shippingInformation?.trim()) return policies.shippingInformation.trim();
  const fee = policies?.deliveryFee ?? 450;
  const spendFree = policies?.freeDeliveryThreshold ?? 0;
  const itemFree = policies?.freeDeliveryItemThreshold ?? 0;
  const minOrder = policies?.minimumOrderValue ?? 0;
  const lines = [
    "We offer fast, secure islandwide delivery across all provinces of Sri Lanka.",
    "",
    `• Standard Islandwide Delivery Fee: LKR ${fee}.`,
  ];
  if (spendFree > 0) {
    lines.push(`• Free Islandwide Shipping (Spend): Orders of LKR ${spendFree.toLocaleString()} or above ship free at checkout.`);
  }
  if (itemFree > 0) {
    lines.push(`• Free Islandwide Shipping (Items): Orders of more than ${itemFree} item(s) ship free automatically at checkout.`);
  }
  if (minOrder > 0) {
    lines.push(`• Minimum Online Order: LKR ${minOrder.toLocaleString()}.`);
  }
  lines.push(
    "• Western Province: Delivery typically within 1–2 business days; Outstation Provinces within 2–4 business days.",
    "• In-Store Collection & Inquiries: Brand Zone, 74/3/3, Makola South, Makola.",
  );
  return lines.join("\n");
}

function PoliciesPage() {
  const { data } = useStorefrontData();
  const policies = data?.settings;

  return (
    <PageShell>
      <PageHero
        eyebrow="Guidelines & Support"
        title="Store Policies"
        subtitle={policies?.storeName || "Brand Zone Makola"}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-16 md:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Quick Jump Navigation */}
          <nav aria-label="Policy sections" className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-[#E5E5E0]">
            {policyOrder.map((key) => {
              const def = defaultPolicies[key];
              return (
                <a
                  key={key}
                  href={`#${key}`}
                  className="inline-flex min-h-11 items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F5F5F2] text-[#111111] hover:bg-[#FFD000] hover:text-[#111111] transition-colors border border-[#E5E5E0]"
                >
                  <span>{def.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Policy Sections */}
          <div className="space-y-8">
            {policyOrder.map((key) => {
              const def = defaultPolicies[key];
              const Icon = def.icon;
              const content =
                key === "shippingInformation"
                  ? formatLiveShippingPolicy(policies)
                  : policies?.[key]?.trim() || def.content;

              return (
                <section
                  key={key}
                  id={key}
                  className="scroll-mt-28 rounded-2xl bg-[#F5F5F2] border border-[#E5E5E0] p-6 sm:p-8 transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0 shadow-xs">
                      <Icon className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div>
                      <div className="w-6 h-[2px] bg-[#FFD000] mb-1" />
                      <h2 className="text-xl font-black uppercase tracking-tight text-[#111111]">
                        {def.label}
                      </h2>
                    </div>
                  </div>
                  <div className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#333333] font-sans">
                    {content}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
