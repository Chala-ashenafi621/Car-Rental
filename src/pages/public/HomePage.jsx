import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  CarFront,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { vehicleService } from '../../services/vehicleService';
import { reviewService } from '../../services/reviewService';
import { extractErrorMessage } from '../../services/api';
import { ETHIOPIAN_LOCATIONS, formatCurrency, todayIso } from '../../utils/formatters';
import VehicleCard from '../../components/VehicleCard';
import Reveal from '../../components/Reveal';
import AnimatedCounter from '../../components/AnimatedCounter';
import SkeletonCard from '../../components/SkeletonCard';
import EmptyState from '../../components/EmptyState';
import AlertBanner from '../../components/AlertBanner';

const HERO_SLIDES = [
  {
    name: 'Toyota Land Cruiser',
    category: '4x4 & Off-Road',
    tagline: 'Built for Addis Ababa to the Ethiopian Highlands',
    image: '/images/cars/toyota-land-cruiser-2023.jpg',
    rate: 18000,
  },
  {
    name: 'Hyundai Tucson',
    category: 'SUVs',
    tagline: 'Comfortable space for city drives and family weekends',
    image: '/images/cars/hyundai-tucson-2020.jpg',
    rate: 7800,
  },
  {
    name: 'Toyota Corolla',
    category: 'Sedan',
    tagline: 'A dependable everyday drive with room for five',
    image: '/images/cars/toyota-corolla-2023.jpg',
    rate: 5500,
  },
];

const DESTINATIONS = [
  {
    name: 'Addis Ababa',
    subtitle: 'Bole, Kazanchis & Old Airport',
    drive: 'Central Hub · 0 km',
    ideal: 'Sedans & Economy Cars',
    bookingLocation: 'Bole International Airport',
    accent: 'from-[#00C853]/25 via-[#1D2025] to-[#101114]',
    path: 'M0,110 L40,95 L70,100 L110,60 L150,82 L190,48 L230,75 L270,58 L320,90 L360,78 L400,110 L400,140 L0,140 Z',
  },
  {
    name: 'Bishoftu',
    subtitle: 'Crater Lakes & Weekend Resorts',
    drive: '45 min from Addis · 47 km',
    ideal: 'SUVs & Crossovers',
    bookingLocation: 'Bishoftu Resort Hub',
    accent: 'from-emerald-500/20 via-[#1D2025] to-[#101114]',
    path: 'M0,105 Q60,85 120,102 T240,96 T360,104 L400,100 L400,140 L0,140 Z',
  },
  {
    name: 'Hawassa',
    subtitle: 'Lakefront Promenade & Rift Valley',
    drive: '4 hrs South · 275 km',
    ideal: 'Land Cruisers & SUVs',
    bookingLocation: 'Hawassa Lake Branch',
    accent: 'from-teal-500/20 via-[#1D2025] to-[#101114]',
    path: 'M0,98 Q80,68 160,95 T320,88 L400,98 L400,140 L0,140 Z',
  },
  {
    name: 'Shashemene',
    subtitle: 'Rift Valley town in southern Ethiopia',
    drive: 'Southern Ethiopia',
    ideal: 'Economy Cars & SUVs',
    bookingLocation: 'Shashemene',
    image: '/images/destinations/shashemene-main-road.jpg',
    accent: 'from-[#00C853]/20 via-[#161E1A] to-[#101114]',
  },
  {
    name: 'Bahir Dar',
    subtitle: 'Lake Tana & Blue Nile Falls',
    drive: 'Regional Escape · 4x4 Route',
    ideal: 'Land Cruiser & Patrol',
    bookingLocation: 'Bahir Dar Branch',
    accent: 'from-[#00C853]/20 via-[#161E1A] to-[#101114]',
    path: 'M0,90 L60,72 L120,86 L180,55 L250,76 L310,62 L400,88 L400,140 L0,140 Z',
  },
];

const FAQS = [
  {
    q: 'Are all prices displayed in Ethiopian Birr (ETB)?',
    a: 'Yes. MelaDrive quotes daily rental prices, smart multi-day discounts, late/damage charges, and receipts in ETB with zero hidden currency surprises.',
  },
  {
    q: 'Can I pick up at Bole International Airport and drop off elsewhere?',
    a: 'Yes. Choose from Bole International Airport, Kazanchis, Old Airport, Bishoftu, Hawassa, or Bahir Dar hubs when searching availability.',
  },
  {
    q: 'How does MelaDrive prevent double bookings?',
    a: 'Availability checks run against MySQL with transactional locking so overlapping confirmed or active bookings can never reserve the same vehicle.',
  },
  {
    q: 'Do you offer chauffeur-driven and corporate fleet services?',
    a: 'Yes. Select executive sedans or 4x4 SUVs and request a professional driver or corporate billing inside your booking notes.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [heroIdx, setHeroIdx] = useState(0);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingFleet, setLoadingFleet] = useState(true);
  const [fleetError, setFleetError] = useState('');
  const [featuredCategoryId, setFeaturedCategoryId] = useState('');
  const [featuredQuery, setFeaturedQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const [searchForm, setSearchForm] = useState({
    pickupLocation: ETHIOPIAN_LOCATIONS[0],
    dropOffLocation: ETHIOPIAN_LOCATIONS[0],
    pickupDate: '',
    returnDate: '',
    categoryId: '',
    q: '',
  });

  useEffect(() => {
    setLoadingFleet(true);
    Promise.all([
      vehicleService.listCategories(),
      vehicleService.listVehicles({}),
      reviewService.listRecent(3).catch(() => []),
    ])
      .then(([cats, cars, revs]) => {
        setCategories(cats);
        setFeatured(cars);
        setReviews(revs);
      })
      .catch((err) => setFleetError(extractErrorMessage(err, 'Could not load the vehicle collection')))
      .finally(() => setLoadingFleet(false));
  }, []);

  const filteredFeatured = useMemo(() => {
    const query = featuredQuery.trim().toLowerCase();
    return featured.filter((vehicle) => {
      const matchesCategory =
        !featuredCategoryId || String(vehicle.categoryId) === String(featuredCategoryId);
      const matchesQuery =
        !query || `${vehicle.make} ${vehicle.model}`.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [featured, featuredCategoryId, featuredQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.pickupLocation) params.set('pickupLocation', searchForm.pickupLocation);
    if (searchForm.dropOffLocation) params.set('dropOffLocation', searchForm.dropOffLocation);
    if (searchForm.pickupDate) params.set('pickupDate', searchForm.pickupDate);
    if (searchForm.returnDate) params.set('returnDate', searchForm.returnDate);
    if (searchForm.categoryId) params.set('categoryId', searchForm.categoryId);
    if (searchForm.q.trim()) params.set('q', searchForm.q.trim());
    navigate(`/vehicles?${params.toString()}`);
  };

  const activeSlide = HERO_SLIDES[heroIdx];

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-10 pb-16 lg:pt-14 lg:pb-24 border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[380px] w-[760px] rounded-full bg-[#00C853]/12 blur-[140px]"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2 rounded-full border border-[#00C853]/35 bg-[#00C853]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#00E676]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                MelaDrive · Ethiopia
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 }}
                className="font-display text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight text-white leading-[1.08]"
              >
                Discover Ethiopia.{' '}
                <span className="text-[#00C853]">Drive Your Way.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16 }}
                className="text-base sm:text-lg text-[#A6A6A6] max-w-xl leading-relaxed"
              >
                Experience comfort, freedom, and reliability with MelaDrive. Find the perfect
                vehicle for every journey — from Addis Ababa executive trips to highland escapes.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22 }}
                className="flex flex-wrap gap-3 pt-1"
              >
                <Link
                  to="/vehicles"
                  className="inline-flex items-center gap-2 rounded-full bg-[#00C853] px-7 py-3.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition shadow-[0_0_28px_rgba(0,200,83,0.3)]"
                >
                  Explore Our Fleet
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/vehicles"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1D2025] px-6 py-3.5 text-sm font-semibold text-white hover:border-[#00C853]/60 transition"
                >
                  Book a Vehicle
                </Link>
              </motion.div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-md">
                <div>
                  <p className="font-display text-2xl font-extrabold text-white">
                    <AnimatedCounter value={featured.length} />
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#A6A6A6]">Distinct Models</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#00C853]">
                    <AnimatedCounter value={4} suffix=" Hubs" />
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#A6A6A6]">Across Ethiopia</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-white">24/7</p>
                  <p className="text-[11px] uppercase tracking-wider text-[#A6A6A6]">Road Support</p>
                </div>
              </div>
            </div>

            {/* Hero Showcase Image */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#1D2025] shadow-[0_30px_80px_rgba(0,0,0,0.75)]">
                <div className="aspect-[16/10] relative overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeSlide.image}
                      src={activeSlide.image}
                      alt={activeSlide.name}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55 }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/cars/vehicle-placeholder.svg';
                      }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114] via-transparent to-black/20" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-[#00C853]/20 border border-[#00C853]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#00E676]">
                      {activeSlide.category}
                    </span>
                    <h2 className="mt-1.5 font-display text-xl font-bold text-white">
                      {activeSlide.name}
                    </h2>
                    <p className="text-xs text-zinc-300">{activeSlide.tagline}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="rounded-xl bg-[#101114]/85 backdrop-blur border border-white/15 px-3 py-1.5 text-right">
                      <p className="text-[10px] text-[#A6A6A6]">From</p>
                      <p className="font-display text-sm font-extrabold text-[#00C853]">
                        {formatCurrency(activeSlide.rate)}/d
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHeroIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                      className="h-9 w-9 rounded-full border border-white/20 bg-[#101114]/75 flex items-center justify-center text-white hover:border-[#00C853]"
                      aria-label="Previous vehicle"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length)}
                      className="h-9 w-9 rounded-full border border-white/20 bg-[#101114]/75 flex items-center justify-center text-white hover:border-[#00C853]"
                      aria-label="Next vehicle"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Smart Vehicle Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28 }}
            onSubmit={handleSearch}
            className="mt-10 rounded-2xl bg-[#1D2025] border border-white/15 p-4 sm:p-5 shadow-2xl"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#00C853]" /> Pickup Location
                </label>
                <select
                  value={searchForm.pickupLocation}
                  onChange={(e) => setSearchForm((p) => ({ ...p, pickupLocation: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#101114] px-3 py-2.5 text-sm text-white focus:border-[#00C853] focus:outline-none"
                >
                  {ETHIOPIAN_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#00C853]" /> Drop-off Location
                </label>
                <select
                  value={searchForm.dropOffLocation}
                  onChange={(e) => setSearchForm((p) => ({ ...p, dropOffLocation: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#101114] px-3 py-2.5 text-sm text-white focus:border-[#00C853] focus:outline-none"
                >
                  {ETHIOPIAN_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#00C853]" /> Pickup Date
                </label>
                <input
                  type="date"
                  min={todayIso()}
                  value={searchForm.pickupDate}
                  onChange={(e) => setSearchForm((p) => ({ ...p, pickupDate: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#101114] px-3 py-2.5 text-sm text-white focus:border-[#00C853] focus:outline-none"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#00C853]" /> Return Date
                </label>
                <input
                  type="date"
                  min={searchForm.pickupDate || todayIso()}
                  value={searchForm.returnDate}
                  onChange={(e) => setSearchForm((p) => ({ ...p, returnDate: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#101114] px-3 py-2.5 text-sm text-white focus:border-[#00C853] focus:outline-none"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                  <CarFront className="w-3.5 h-3.5 text-[#00C853]" /> Vehicle Category
                </label>
                <select
                  value={searchForm.categoryId}
                  onChange={(e) => setSearchForm((p) => ({ ...p, categoryId: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#101114] px-3 py-2.5 text-sm text-white focus:border-[#00C853] focus:outline-none"
                >
                  <option value="">All Vehicles</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                  <Search className="w-3.5 h-3.5 text-[#00C853]" /> Vehicle
                </label>
                <input
                  type="search"
                  value={searchForm.q}
                  onChange={(e) => setSearchForm((p) => ({ ...p, q: e.target.value }))}
                  placeholder="Name or model"
                  className="w-full rounded-xl border border-white/10 bg-[#101114] px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#00C853] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition h-[42px]"
              >
                <Search className="w-4 h-4" />
                Search Availability
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* 1. Featured Vehicles */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
                Model-Matched Photos · Live Rates in ETB
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
                Featured Vehicles
              </h2>
            </div>
            <Link
              to="/vehicles"
              className="inline-flex items-center gap-2 rounded-full border border-[#00C853]/40 bg-[#00C853]/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#00E676] hover:bg-[#00C853] hover:text-[#101114] transition"
            >
              Explore All Cars <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>

        <div className="mb-6 space-y-4">
          <label className="block max-w-md">
            <span className="sr-only">Search vehicles by make or model</span>
            <input
              type="search"
              value={featuredQuery}
              onChange={(e) => setFeaturedQuery(e.target.value)}
              placeholder="Search vehicle name or model"
              className="w-full rounded-xl border border-white/10 bg-[#1D2025] px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#00C853] focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter featured vehicles by category">
            <button
              type="button"
              aria-pressed={!featuredCategoryId}
              onClick={() => setFeaturedCategoryId('')}
              className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
                !featuredCategoryId
                  ? 'bg-[#00C853] text-[#101114] border-[#00C853]'
                  : 'bg-[#1D2025] text-[#A6A6A6] border-white/10 hover:border-[#00C853]/50 hover:text-white'
              }`}
            >
              All Vehicles
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={String(featuredCategoryId) === String(category.id)}
                onClick={() => setFeaturedCategoryId(String(category.id))}
                className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
                  String(featuredCategoryId) === String(category.id)
                    ? 'bg-[#00C853] text-[#101114] border-[#00C853]'
                    : 'bg-[#1D2025] text-[#A6A6A6] border-white/10 hover:border-[#00C853]/50 hover:text-white'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {fleetError && <AlertBanner variant="error" message={fleetError} />}

        {loadingFleet ? (
          <SkeletonCard count={3} />
        ) : filteredFeatured.length === 0 ? (
          <EmptyState
            title={featured.length === 0 ? 'No vehicles are available yet' : 'No vehicles match these filters'}
            description={
              featured.length === 0
                ? 'Please check back soon or contact MelaDrive for assistance.'
                : 'Try another category or search term to see more vehicles.'
            }
            action={
              <button
                type="button"
                onClick={() => {
                  setFeaturedCategoryId('');
                  setFeaturedQuery('');
                }}
                className="rounded-xl bg-[#00C853] px-5 py-2.5 text-sm font-bold text-[#101114]"
              >
                Show All Vehicles
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFeatured.map((vehicle, idx) => (
              <Reveal key={vehicle.id} delay={idx * 0.05}>
                <VehicleCard vehicle={vehicle} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* 2. Popular Vehicle Categories */}
      {categories.length > 0 && (
        <section className="py-14 bg-[#1D2025]/45 border-y border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <Reveal>
              <div className="text-center max-w-xl mx-auto mb-9">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
                  Tailored To Every Trip
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
                  Popular Vehicle Categories
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categories.map((cat, idx) => (
                <Reveal key={cat.id} delay={idx * 0.04}>
                  <Link
                    to={`/vehicles?categoryId=${cat.id}`}
                    className="group block h-full rounded-2xl border border-white/10 bg-[#1D2025] p-5 hover:border-[#00C853]/50 hover:-translate-y-1 transition-all"
                  >
                    <div className="h-10 w-10 rounded-xl bg-[#00C853]/15 border border-[#00C853]/30 flex items-center justify-center text-[#00C853] mb-3">
                      <CarFront className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-white group-hover:text-[#00C853] transition">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#A6A6A6] line-clamp-2">{cat.description}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3 & 4. Why Choose MelaDrive + How It Works */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 space-y-5">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
              Built For Ethiopia
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
              Why Choose MelaDrive?
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: ShieldCheck, title: 'Zero Double Bookings', text: 'Transactional availability checks keep every date locked safely.' },
              { icon: Zap, title: 'Transparent ETB Pricing', text: 'Smart calculator applies multi-day discounts before you reserve.' },
              { icon: Award, title: 'Inspected Pre-Trip', text: 'Mileage, documents, and safety checks logged by branch staff.' },
              { icon: Compass, title: 'Highland-Ready 4x4s', text: 'Prado, Land Cruiser 300, and Patrol built for regional routes.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-[#1D2025] p-5">
                <item.icon className="w-5 h-5 text-[#00C853] mb-2.5" />
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-xs text-[#A6A6A6] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
              4 Simple Steps
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
              How It Works
            </h2>
          </Reveal>
          <div className="space-y-3">
            {[
              { n: '01', t: 'Search Dates & Hub', d: 'Select pickup/drop-off points in Addis Ababa or regional cities.' },
              { n: '02', t: 'Compare & Pick Smart', d: 'Use our budget recommender and side-by-side comparison bar.' },
              { n: '03', t: 'Confirm Reservation', d: 'Submit your booking with transparent ETB duration & discount math.' },
              { n: '04', t: 'Pick Up & Drive', d: 'Fast inspection handover with documented rental agreement ref.' },
            ].map((step) => (
              <div key={step.n} className="rounded-2xl border border-white/10 bg-[#1D2025] p-4 flex items-center gap-4">
                <span className="h-11 w-11 rounded-xl bg-[#00C853]/15 border border-[#00C853]/30 flex items-center justify-center font-display font-extrabold text-[#00C853] shrink-0">
                  {step.n}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">{step.t}</h3>
                  <p className="text-xs text-[#A6A6A6]">{step.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Our Rental Services */}
      <section className="py-14 bg-[#1D2025]/45 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
                  Tailored Mobility Solutions
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
                  Our Rental Services
                </h2>
              </div>
              <Link to="/services" className="text-sm font-semibold text-[#00C853] hover:underline">
                View All Services →
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: Plane, title: 'Bole Airport Transfers', desc: 'Seamless VIP meet-and-greet arrival pickups directly from Bole International Airport.' },
              { icon: UserCheck, title: 'Executive Chauffeur Service', desc: 'Professional English- and Amharic-speaking drivers for conferences and diplomatic travel.' },
              { icon: Briefcase, title: 'Corporate & NGO Fleet', desc: 'Dedicated monthly vehicle allocation, transparent ETB invoicing, and maintenance cover.' },
            ].map((srv) => (
              <div key={srv.title} className="rounded-2xl border border-white/10 bg-[#1D2025] p-6">
                <div className="h-11 w-11 rounded-xl bg-[#00C853]/15 border border-[#00C853]/30 flex items-center justify-center text-[#00C853] mb-4">
                  <srv.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{srv.title}</h3>
                <p className="mt-2 text-sm text-[#A6A6A6] leading-relaxed">{srv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Popular Destinations in Ethiopia */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
              Explore The Country
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
              Popular Destinations in Ethiopia
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DESTINATIONS.map((dest) => (
            <Link
              key={dest.name}
              to={`/vehicles?pickupLocation=${encodeURIComponent(dest.bookingLocation)}`}
              className={`group relative rounded-2xl border border-white/10 bg-gradient-to-br ${dest.accent} p-5 overflow-hidden hover:border-[#00C853]/50 transition flex flex-col justify-between min-h-[210px]`}
            >
              {dest.image ? (
                <>
                  <img
                    src={dest.image}
                    alt={`${dest.name}, Ethiopia`}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-black/75 via-black/45 to-black/70"
                  />
                </>
              ) : (
                <svg
                  viewBox="0 0 400 140"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full opacity-35 group-hover:opacity-55 transition"
                  aria-hidden="true"
                >
                  <path d={dest.path} fill="#00C853" fillOpacity="0.22" />
                  <path d={dest.path} fill="none" stroke="#00C853" strokeWidth="1.5" />
                </svg>
              )}
              <div className="relative z-10">
                <span className="inline-block rounded-full bg-[#101114]/75 border border-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#00E676]">
                  {dest.drive}
                </span>
                <h3 className="mt-3 font-display text-xl font-extrabold text-white">{dest.name}</h3>
                <p className="text-xs text-zinc-300 mt-0.5">{dest.subtitle}</p>
              </div>
              <p className="relative z-10 mt-6 text-[11px] font-medium text-[#A6A6A6]">
                Recommended: <span className="text-white">{dest.ideal}</span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Customer Testimonials (Live Reviews API) */}
      <section className="py-14 bg-[#1D2025]/45 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
                Verified Feedback
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
                Customer Testimonials
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(reviews.length > 0
              ? reviews
              : [
                  { id: 'f1', customerName: 'Bereket Kefeni', vehicleName: 'Toyota Prado', rating: 5, comment: 'Took the Prado to Bishoftu with family. Handover at Bole Airport was effortless and spotless.' },
                  { id: 'f2', customerName: 'Kalkidan Zemene', vehicleName: 'BMW 5 Series', rating: 5, comment: 'Immaculate executive sedan for Kazanchis meetings. Clear ETB pricing and zero delays.' },
                  { id: 'f3', customerName: 'Elilta Kibru', vehicleName: 'Range Rover Autobiography', rating: 5, comment: 'MelaDrive sets a new benchmark in Ethiopia. Outstanding hospitality from pickup to return.' },
                ]
            ).map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-white/10 bg-[#1D2025] p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-[#00C853] mb-3">
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#00C853]" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-200 leading-relaxed">“{rev.comment}”</p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/10">
                  <p className="text-sm font-bold text-white">{rev.customerName}</p>
                  <p className="text-xs text-[#A6A6A6]">{rev.vehicleName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Frequently Asked Questions */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">Support</p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="rounded-2xl border border-white/10 bg-[#1D2025] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-semibold text-white">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#00C853] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-sm text-[#A6A6A6] leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Contact CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-6">
        <div className="rounded-3xl border border-[#00C853]/35 bg-gradient-to-r from-[#1D2025] via-[#132119] to-[#1D2025] p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
              Your Journey, Our Drive.
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white">
              Ready to Hit the Road in Ethiopia?
            </h2>
            <p className="mt-2 text-sm text-[#A6A6A6] max-w-xl">
              Sign up in seconds to book online or contact our Addis Ababa dispatch desk for
              multi-vehicle corporate bookings and regional 4x4 journeys.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/register"
              className="rounded-full bg-[#00C853] px-6 py-3 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
            >
              Get Started
            </Link>
            <Link
              to="/contact"
              className="rounded-full border border-white/20 bg-[#101114] px-6 py-3 text-sm font-semibold text-white hover:border-[#00C853]/60 transition"
            >
              Contact Dispatch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
