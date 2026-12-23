import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import Reveal from '../../components/Reveal';
import AlertBanner from '../../components/AlertBanner';
import { inputClass } from '../../components/FormField';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
      <Reveal>
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Contact MelaDrive
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-white">
            Reach Our Ethiopian Dispatch Desk
          </h1>
          <p className="mt-3 text-sm text-[#A6A6A6]">
            Questions about airport delivery, chauffeur packages, regional 4x4 routes, or corporate
            fleet quotes? Send us a message anytime.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          {[
            { icon: MapPin, title: 'Main Office & Airport Hub', detail: 'Bole International Airport & Kazanchis District, Addis Ababa' },
            { icon: Phone, title: '24/7 Dispatch Line', detail: '+251 11 662 0190 · Priority Support' },
            { icon: Mail, title: 'Email', detail: 'hello@meladrive.et' },
            { icon: Clock, title: 'Service Hours', detail: 'Open 24/7 for scheduled pickups & returns' },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-[#1D2025] p-5 flex items-start gap-4">
              <div className="h-10 w-10 rounded-xl bg-[#00C853]/15 border border-[#00C853]/30 flex items-center justify-center text-[#00C853] shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">{item.title}</h2>
                <p className="mt-1 text-sm text-[#A6A6A6]">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-[#1D2025] p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-white mb-5">Send an Inquiry</h2>
            {submitted && (
              <div className="mb-5">
                <AlertBanner
                  variant="success"
                  message="Note: This contact form is recorded locally in the browser because an external email/SMTP service is not configured. Call +251 11 662 0190 or email hello@meladrive.et for immediate dispatch."
                  onDismiss={() => setSubmitted(false)}
                />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your full name"
                    className={inputClass(false)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className={inputClass(false)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Subject</label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="Airport Pickup / Corporate Inquiry / Regional Tour"
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Message</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Share your preferred dates, pickup hub, and vehicle category..."
                  className={inputClass(false)}
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-6 py-3 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
              >
                {submitted ? <CheckCircle2 className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                Submit Inquiry
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
