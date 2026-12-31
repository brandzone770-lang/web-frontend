import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, PageHero } from "@/components/page-shell";
import { api } from "@/lib/api";
import { useStorefrontData } from "@/lib/storefront-state";
import { Phone, MapPin, Clock, Mail, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.brand-zone.lk/contact" }],
    meta: [
      { title: "Contact — Brand Zone" },
      { name: "description", content: "Visit Brand Zone at 74/3/3, Makola South, Makola. Open daily until 9 PM." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { data: storefront } = useStorefrontData();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post<{ success: boolean; message: string }>("/api/storefront/contact", form, { auth: false });
      setSuccess(true);
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell>
      <PageHero
        eyebrow="Flagship Destination"
        title="Visit The Zone"
        subtitle="Visit our flagship retail space in Makola, connect with our style advisors, or send us an inquiry."
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Map Container */}
        <div className="relative aspect-[4/3] max-h-[420px] lg:max-h-none lg:aspect-square w-full overflow-hidden rounded-2xl border border-neutral-200/80 bg-[#F5F5F2] shadow-xs">
          <iframe
            title="Brand Zone Location on Google Maps"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.334!2d79.9400832!3d6.9763233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae257003d8b5b8f%3A0x6e00c4da1b0b9438!2sBRAND%20ZONE!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk"
            className="h-full w-full border-0"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* Contact Info & Inquiry Form */}
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-[#F5F5F2] border border-neutral-200/60">
              <div className="w-10 h-10 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center mb-3">
                <MapPin className="w-5 h-5" />
              </div>
              <p className="text-[10px] font-display font-bold uppercase tracking-[0.25em] text-neutral-500">Location</p>
              <p className="font-display font-black text-base text-[#111111] mt-1">Brand Zone</p>
              <p className="text-xs text-neutral-600 mt-0.5">{storefront?.settings?.address || "74/3/3, Makola South, Makola."}</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F5F2] border border-neutral-200/60">
              <div className="w-10 h-10 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center mb-3">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-[10px] font-display font-bold uppercase tracking-[0.25em] text-neutral-500">Store Hours</p>
              <p className="font-display font-black text-base text-[#111111] mt-1">Open Daily</p>
              <p className="text-xs text-neutral-600 mt-0.5">Closes 9:00 PM</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F5F2] border border-neutral-200/60">
              <div className="w-10 h-10 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center mb-3">
                <Phone className="w-5 h-5" />
              </div>
              <p className="text-xs font-display font-bold uppercase tracking-[0.2em] text-neutral-600">Phone Hotline</p>
              <a
                href={`tel:${(storefront?.settings?.phone || "0760121943").replace(/\s+/g, "")}`}
                className="font-display font-black text-lg text-[#111111] hover:text-neutral-600 py-1.5 inline-block"
              >
                {storefront?.settings?.phone || "076 0121943"}
              </a>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F5F2] border border-neutral-200/60">
              <div className="w-10 h-10 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center mb-3">
                <Mail className="w-5 h-5" />
              </div>
              <p className="text-xs font-display font-bold uppercase tracking-[0.2em] text-neutral-600">Electronic Mail</p>
              <a href="mailto:hello@brandzone.lk" className="font-display font-black text-base text-[#111111] hover:text-neutral-600 py-1.5 inline-block break-all">
                hello@brandzone.lk
              </a>
            </div>
          </div>

          {/* Form */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F5F5F2] border border-neutral-200/80">
            <h3 className="text-xl font-display font-black uppercase tracking-tight text-[#111111] mb-2">
              Send a Note
            </h3>
            <p className="text-xs text-neutral-500 mb-6">
              Inquire about sizing, custom orders, or personal styling appointments.
            </p>

            {success ? (
              <div role="status" className="p-6 rounded-xl bg-white border border-neutral-200 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-display font-black uppercase text-base text-[#111111]">
                  Message Dispatched
                </h4>
                <p className="text-xs text-neutral-600 max-w-sm mx-auto">
                  Your note has been received by the Makola retail team. We will get back to you promptly.
                </p>
                <button
                  type="button"
                  onClick={() => setSuccess(false)}
                  className="mt-2 min-h-11 bg-[#111111] text-white px-6 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    aria-label="Full Name"
                    autoComplete="name"
                    placeholder="Full Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-[#111111]"
                  />
                  <input
                    required
                    type="email"
                    aria-label="Email Address"
                    autoComplete="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <input
                  type="tel"
                  aria-label="Phone Number"
                  autoComplete="tel"
                  placeholder="Phone Number (Optional)"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
                <textarea
                  required
                  aria-label="Your message or inquiry"
                  rows={4}
                  placeholder="Your message or inquiry *"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-[#111111]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#FFD000] text-[#111111] py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Submit Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
