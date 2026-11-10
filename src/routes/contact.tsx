import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import mapImg from "@/assets/map.jpg";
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
  return (
    <PageShell>
      <PageHero eyebrow="Get in Touch" title="Contact" subtitle="Visit the store, give us a call, or send a note." />
      <section className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-20 grid grid-cols-1 md:grid-cols-2 gap-12">
        <div>
          <img src={mapImg} alt="Map to Brand Zone" className="w-full aspect-square object-cover grayscale border border-brand-dark/15" />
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
          <form onSubmit={(e) => { e.preventDefault(); alert("Thanks — we'll be in touch."); }} className="space-y-3 pt-6 border-t border-brand-dark/15">
            <input required placeholder="Name" className="w-full bg-background border border-brand-dark/20 px-4 py-3" />
            <input required type="email" placeholder="Email" className="w-full bg-background border border-brand-dark/20 px-4 py-3" />
            <textarea required placeholder="Message" rows={4} className="w-full bg-background border border-brand-dark/20 px-4 py-3" />
            <button className="bg-brand-dark text-background px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark">Send Message</button>
          </form>
        </div>
      </section>
    </PageShell>
  );
}
