import { Link } from 'react-router-dom';
import { Award, CarFront, MapPin, ShieldCheck } from 'lucide-react';
import Reveal from '../../components/Reveal';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-14">
      <Reveal>
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            About MelaDrive
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold text-white leading-tight">
            Ethiopian Hospitality. International Standards.
          </h1>
          <p className="mt-4 text-base text-[#A6A6A6] leading-relaxed">
            MelaDrive Car Rental serves Ethiopian drivers, business teams, diplomats, and
            international visitors with a carefully maintained fleet — from efficient compact
            cars and family MPVs to commanding Land Cruiser and Range Rover models — backed by
            conflict-free online reservations and transparent ETB pricing.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            icon: CarFront,
            title: 'Model-Matched Fleet',
            desc: 'Every listed vehicle has its own model-matched photo, specifications, and ETB daily rate.',
          },
          {
            icon: ShieldCheck,
            title: 'Strict Inspection Cycle',
            desc: 'Odometer readings, condition checklists, and next service dates are tracked across every trip.',
          },
          {
            icon: MapPin,
            title: 'Nationwide Reach',
            desc: 'Operating around Bole International Airport, Kazanchis, Bishoftu, Hawassa, and Bahir Dar.',
          },
          {
            icon: Award,
            title: 'Honest Transactions',
            desc: 'Zero hidden fees, clear weekly discounts, and staff-verified payment ledgers in Ethiopian Birr.',
          },
        ].map((card, idx) => (
          <Reveal key={card.title} delay={idx * 0.05}>
            <div className="h-full rounded-2xl border border-white/10 bg-[#1D2025] p-6">
              <div className="h-10 w-10 rounded-xl bg-[#00C853]/15 border border-[#00C853]/30 flex items-center justify-center text-[#00C853] mb-4">
                <card.icon className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-white">{card.title}</h2>
              <p className="mt-2 text-sm text-[#A6A6A6] leading-relaxed">{card.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#1D2025] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Your Journey, Our Drive.</h2>
          <p className="mt-1 text-sm text-[#A6A6A6]">Explore live availability across Addis Ababa and regional hubs.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/vehicles" className="rounded-full bg-[#00C853] px-6 py-3 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition">
            Explore Our Fleet
          </Link>
          <Link to="/contact" className="rounded-full border border-white/15 bg-[#101114] px-6 py-3 text-sm font-semibold text-white">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
