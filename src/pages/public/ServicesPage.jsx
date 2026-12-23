import { Link } from 'react-router-dom';
import { Briefcase, Compass, Plane, ShieldCheck, UserCheck, Wrench } from 'lucide-react';
import Reveal from '../../components/Reveal';

const SERVICES = [
  {
    icon: Plane,
    title: 'Bole Airport Meet & Greet',
    desc: 'Direct curbside vehicle handover at Bole International Airport terminal arrivals with flight-aware scheduling.',
  },
  {
    icon: UserCheck,
    title: 'Chauffeur-Driven Travel',
    desc: 'Experienced bilingual drivers available for diplomatic visits, business summits, weddings, and private city tours.',
  },
  {
    icon: Briefcase,
    title: 'Corporate & NGO Fleets',
    desc: 'Long-term monthly leases with dedicated maintenance coverage, ETB invoicing, and priority replacement vehicles.',
  },
  {
    icon: Compass,
    title: 'Regional 4x4 Expeditions',
    desc: 'Trail-ready Land Cruiser 300, Prado, and Nissan Patrol SUVs inspected for trips to Bishoftu, Hawassa, and Bahir Dar.',
  },
  {
    icon: ShieldCheck,
    title: 'Safety & Agreement Records',
    desc: 'Digital pre-pickup and return inspection logs with odometer records and reference-tracked rental agreements.',
  },
  {
    icon: Wrench,
    title: 'Proactive Maintenance Tracking',
    desc: 'Vehicles scheduled for service are automatically removed from availability to protect driver safety.',
  },
];

export default function ServicesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      <Reveal>
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            MelaDrive Services
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-white">
            Smart Mobility Services Built For Ethiopia
          </h1>
          <p className="mt-3 text-base text-[#A6A6A6] leading-relaxed">
            Whether you need an economical hybrid for city errands in Addis Ababa or a 7-seat 4x4
            for regional fieldwork, MelaDrive delivers transparent, reliable mobility.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((s, idx) => (
          <Reveal key={s.title} delay={idx * 0.05}>
            <div className="h-full rounded-2xl border border-white/10 bg-[#1D2025] p-6">
              <div className="h-11 w-11 rounded-xl bg-[#00C853]/15 border border-[#00C853]/30 flex items-center justify-center text-[#00C853] mb-4">
                <s.icon className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-white">{s.title}</h2>
              <p className="mt-2 text-sm text-[#A6A6A6] leading-relaxed">{s.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="rounded-2xl border border-[#00C853]/35 bg-[#1D2025] p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Need a custom rental package?</h2>
          <p className="text-sm text-[#A6A6A6] mt-1">Talk with our Addis Ababa dispatch desk for multi-week ETB pricing.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/vehicles" className="rounded-full bg-[#00C853] px-6 py-3 text-sm font-bold text-[#101114] hover:bg-[#00E676]">
            Explore Fleet
          </Link>
          <Link to="/contact" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
