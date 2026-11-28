import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, PageHero } from "@/components/page-shell";
import { api } from "@/lib/api";
import { Phone, MapPin, Clock, Mail } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Brand Zone Gonawala" },
      { name: "description", content: "Visit Brand Zone in Gonawala, Sri Lanka. Open daily until 9 PM." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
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
    } catch (err: any) {
      setError(err?.message || "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell>
      <PageHero eyebrow="Get in Touch" title="Contact" subtitle="Visit the store, give us a call, or send a note." />
      <section className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-20 grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="relative aspect-square w-full overflow-hidden border border-brand-dark/15 bg-brand-dark/5">
          <iframe
            title="Brand Zone Location on Google Maps"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.334!2d79.9400832!3d6.9763233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae257003d8b5b8f%3A0x6e00c4da1b0b9438!2sBRAND%20ZONE!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk"
            className="h-full w-full border-0"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <div className="space-y-8">
          <div className="flex gap-4">
            <MapPin className="w-5 h-5 text-brand-muted mt-1 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-muted">Location</p>
              <p className="text-xl mt-1">CK Auto Parts Pvt Ltd<br />Gonawala, Sri Lanka</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Clock className="w-5 h-5 text-brand-muted mt-1 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-muted">Hours</p>
              <p className="text-xl mt-1">Open Daily · Closes 9:00 PM</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Phone className="w-5 h-5 text-brand-muted mt-1 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-muted">Phone</p>
              <a href="tel:0755290926" className="text-3xl md:text-4xl uppercase hover:text-brand-accent">075 529 0926</a>
            </div>
          </div>
          <div className="flex gap-4">
            <Mail className="w-5 h-5 text-brand-muted mt-1 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-muted">Email</p>
              <a href="mailto:hello@brandzone.lk" className="text-lg hover:text-brand-accent">hello@brandzone.lk</a>
            </div>
          </div>
          {success ? (
            <div className="p-6 border border-brand-dark/20 bg-brand-dark/5 space-y-3">
              <h3 className="text-lg font-bold uppercase tracking-wide text-brand-dark">Thanks — we'll be in touch.</h3>
              <p className="text-sm text-muted-foreground">Your message has been received. Our team will review it and reply as soon as possible.</p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="bg-brand-dark text-background px-6 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark transition-colors"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 pt-6 border-t border-brand-dark/15">
              <input
                required
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-background border border-brand-dark/20 px-4 py-3"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-background border border-brand-dark/20 px-4 py-3"
              />
              <input
                type="tel"
                placeholder="Phone (optional)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-background border border-brand-dark/20 px-4 py-3"
              />
              <textarea
                required
                placeholder="Message"
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full bg-background border border-brand-dark/20 px-4 py-3"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-brand-dark text-background px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send Message"}
              </button>
              {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
            </form>
          )}
        </div>
      </section>
    </PageShell>
  );
}
