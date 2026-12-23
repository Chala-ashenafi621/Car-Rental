import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CarFront, RotateCcw, Search, Sparkles } from 'lucide-react';
import { vehicleService } from '../../services/vehicleService';
import { extractErrorMessage } from '../../services/api';
import { calculateSmartEstimate, formatCurrency, todayIso } from '../../utils/formatters';
import VehicleCard from '../../components/VehicleCard';
import SkeletonCard from '../../components/SkeletonCard';
import EmptyState from '../../components/EmptyState';
import AlertBanner from '../../components/AlertBanner';
import Reveal from '../../components/Reveal';

const BRAND_CHIPS = [
  'All',
  'Toyota',
  'Hyundai',
  'Kia',
  'BMW',
  'Mercedes-Benz',
  'Nissan',
  'Suzuki',
  'Range Rover',
  'Land Rover',
  'Audi',
  'Tesla',
  'Honda',
  'Mitsubishi',
  'Lexus',
  'Mazda',
  'Jeep',
  'Isuzu',
  'Ford',
];

const INITIAL_FILTERS = {
  q: '',
  categoryId: '',
  transmission: '',
  fuelType: '',
  minSeats: '',
  minRate: '',
  maxRate: '',
  pickupDate: '',
  returnDate: '',
};

export default function VehiclesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [fleetTotalCount, setFleetTotalCount] = useState(null);
  const [fleetCountError, setFleetCountError] = useState('');
  const [sortBy, setSortBy] = useState('RATE_ASC');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Smart Recommendation inputs (deterministic filtering & scoring)
  const [showRecommender, setShowRecommender] = useState(false);
  const [recBudget, setRecBudget] = useState('15000');
  const [recSeats, setRecSeats] = useState('5');
  const [recDays, setRecDays] = useState('3');
  const [recCategoryId, setRecCategoryId] = useState('');

  const [filters, setFilters] = useState(() => ({
    ...INITIAL_FILTERS,
    q: searchParams.get('q') || '',
    categoryId: searchParams.get('categoryId') || '',
    transmission: searchParams.get('transmission') || '',
    fuelType: searchParams.get('fuelType') || '',
    minSeats: searchParams.get('minSeats') || '',
    minRate: searchParams.get('minRate') || '',
    maxRate: searchParams.get('maxRate') || '',
    pickupDate: searchParams.get('pickupDate') || '',
    returnDate: searchParams.get('returnDate') || '',
  }));

  const pickupLocation = searchParams.get('pickupLocation') || '';
  const dropOffLocation = searchParams.get('dropOffLocation') || '';
  const pickupTime = searchParams.get('pickupTime') || '';

  useEffect(() => {
    vehicleService.listCategories().then(setCategories).catch(() => setCategories([]));
    vehicleService.listVehicles({})
      .then((allVehicles) => setFleetTotalCount(allVehicles.length))
      .catch((err) => setFleetCountError(extractErrorMessage(err, 'Failed to load total fleet count')));
  }, []);

  const fetchVehicles = async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await vehicleService.listVehicles(activeFilters);
      setVehicles(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load vehicles'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncParams = (nextFilters) => {
    const nextParams = new URLSearchParams();
    Object.entries(nextFilters).forEach(([k, v]) => {
      if (v) nextParams.set(k, v);
    });
    if (pickupLocation) nextParams.set('pickupLocation', pickupLocation);
    if (dropOffLocation) nextParams.set('dropOffLocation', dropOffLocation);
    if (pickupTime) nextParams.set('pickupTime', pickupTime);
    setSearchParams(nextParams);
  };

  const handleApply = (e) => {
    e.preventDefault();
    if ((filters.pickupDate && !filters.returnDate) || (!filters.pickupDate && filters.returnDate)) {
      setError('Select both pickup date and return date to check availability.');
      return;
    }
    syncParams(filters);
    fetchVehicles(filters);
  };

  const handleBrandQuickFilter = (brand) => {
    const next = { ...filters, q: brand === 'All' ? '' : brand };
    setFilters(next);
    syncParams(next);
    fetchVehicles(next);
  };

  const handleCategoryQuickFilter = (categoryId) => {
    const next = { ...filters, categoryId };
    setFilters(next);
    syncParams(next);
    fetchVehicles(next);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setSearchParams({});
    fetchVehicles(INITIAL_FILTERS);
  };

  const sortedVehicles = useMemo(() => {
    const copy = [...vehicles];
    if (sortBy === 'RATE_ASC') copy.sort((a, b) => Number(a.dailyRate) - Number(b.dailyRate));
    else if (sortBy === 'RATE_DESC') copy.sort((a, b) => Number(b.dailyRate) - Number(a.dailyRate));
    else if (sortBy === 'YEAR_DESC') copy.sort((a, b) => Number(b.year) - Number(a.year));
    else if (sortBy === 'SEATS_DESC') copy.sort((a, b) => Number(b.seatingCapacity) - Number(a.seatingCapacity));
    return copy;
  }, [vehicles, sortBy]);

  const recommendations = useMemo(() => {
    const budget = Number(recBudget || 0);
    const seats = Number(recSeats || 1);
    const days = Math.max(1, Number(recDays || 1));
    return vehicles
      .filter((v) => v.status === 'AVAILABLE')
      .filter((v) => v.seatingCapacity >= seats)
      .filter((v) => !recCategoryId || String(v.categoryId) === String(recCategoryId))
      .filter((v) => budget <= 0 || Number(v.dailyRate) <= budget)
      .map((v) => {
        const est = calculateSmartEstimate(v.dailyRate, days);
        // Deterministic match score based on seat efficiency & budget fit
        const budgetScore = budget > 0 ? Math.max(0, 1 - Math.abs(budget - Number(v.dailyRate)) / budget) : 0.7;
        const seatScore = v.seatingCapacity === seats ? 1 : 0.85;
        return { vehicle: v, est, score: Math.round((budgetScore * 0.6 + seatScore * 0.4) * 100) };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [vehicles, recBudget, recSeats, recDays, recCategoryId]);

  const detailParams = new URLSearchParams();
  if (filters.pickupDate && filters.returnDate) {
    detailParams.set('pickupDate', filters.pickupDate);
    detailParams.set('returnDate', filters.returnDate);
  }
  if (pickupLocation) detailParams.set('pickupLocation', pickupLocation);
  if (dropOffLocation) detailParams.set('dropOffLocation', dropOffLocation);
  if (pickupTime) detailParams.set('pickupTime', pickupTime);
  const queryString = detailParams.toString() ? `?${detailParams.toString()}` : '';

  const update = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }));

  const fieldCls =
    'w-full rounded-xl border border-white/10 bg-[#101114] px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#00C853] focus:outline-none focus:ring-2 focus:ring-[#00C853]/20';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
              MelaDrive Fleet · ETB
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-white">
              Explore Our Vehicles
            </h1>
            <p className="mt-1 text-sm text-[#A6A6A6]">
              Browse model-matched photos, verified specifications, and transparent daily ETB pricing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRecommender((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-[#00C853]/50 bg-[#00C853]/12 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#00E676] hover:bg-[#00C853] hover:text-[#101114] transition"
          >
            <Sparkles className="w-4 h-4" />
            {showRecommender ? 'Hide Smart Finder' : 'Smart Recommendation'}
          </button>
        </div>
      </Reveal>

      {/* Deterministic Smart Vehicle Recommendation Panel */}
      {showRecommender && (
        <div className="rounded-2xl bg-[#1D2025] border border-[#00C853]/40 p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00C853]" />
              Smart Vehicle Finder (Rule-Based Matching)
            </h2>
            <p className="text-xs text-[#A6A6A6] mt-0.5">
              Matches live available vehicles against your daily ETB budget, passenger count, category, and trip duration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                Max Budget (ETB / day)
              </label>
              <input type="number" min="1000" step="500" value={recBudget} onChange={(e) => setRecBudget(e.target.value)} className={fieldCls} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                Passengers
              </label>
              <select value={recSeats} onChange={(e) => setRecSeats(e.target.value)} className={fieldCls}>
                <option value="2">2+ passengers</option>
                <option value="5">5+ passengers</option>
                <option value="7">7+ passengers</option>
                <option value="8">8+ passengers</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                Trip Duration (Days)
              </label>
              <input type="number" min="1" max="60" value={recDays} onChange={(e) => setRecDays(e.target.value)} className={fieldCls} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                Preferred Category
              </label>
              <select value={recCategoryId} onChange={(e) => setRecCategoryId(e.target.value)} className={fieldCls}>
                <option value="">Any Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {recommendations.length === 0 ? (
            <p className="text-xs text-[#A6A6A6]">No available vehicles fit that exact combination. Try increasing your ETB budget or loosening seats.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendations.map(({ vehicle, est, score }) => (
                <div key={vehicle.id} className="rounded-xl bg-[#101114] border border-white/10 p-4 flex items-center gap-3">
                  <img
                    src={vehicle.primaryImageUrl || '/images/cars/vehicle-placeholder.svg'}
                    alt={`${vehicle.make} ${vehicle.model}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/cars/vehicle-placeholder.svg';
                    }}
                    className="h-16 w-24 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-white truncate">{vehicle.make} {vehicle.model}</p>
                      <span className="text-[10px] font-bold text-[#00C853] shrink-0">{score}% fit</span>
                    </div>
                    <p className="text-[11px] text-[#A6A6A6]">{vehicle.seatingCapacity} seats · {formatCurrency(vehicle.dailyRate)}/d</p>
                    <p className="text-xs font-semibold text-[#00E676] mt-0.5">
                      {est.days}d Est: {formatCurrency(est.total)}
                      {est.discountAmount > 0 ? ` (${Math.round(est.discountRate * 100)}% off)` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Brand Quick Chips */}
      <div className="flex flex-wrap gap-2">
        {BRAND_CHIPS.map((brand) => {
          const active =
            (brand === 'All' && !filters.q) ||
            filters.q.toLowerCase() === brand.toLowerCase();
          return (
            <button
              key={brand}
              type="button"
              onClick={() => handleBrandQuickFilter(brand)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition ${
                active
                  ? 'bg-[#00C853] text-[#101114] border-[#00C853]'
                  : 'bg-[#1D2025] text-[#A6A6A6] border-white/10 hover:border-[#00C853]/50 hover:text-white'
              }`}
            >
              {brand}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter vehicles by category">
        <button
          type="button"
          aria-pressed={!filters.categoryId}
          onClick={() => handleCategoryQuickFilter('')}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border transition ${
            !filters.categoryId
              ? 'bg-[#00C853] text-[#101114] border-[#00C853]'
              : 'bg-[#1D2025] text-[#A6A6A6] border-white/10 hover:border-[#00C853]/50 hover:text-white'
          }`}
        >
          <CarFront className="w-3.5 h-3.5" />
          All Vehicles
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={String(filters.categoryId) === String(category.id)}
            onClick={() => handleCategoryQuickFilter(String(category.id))}
            className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
              String(filters.categoryId) === String(category.id)
                ? 'bg-[#00C853] text-[#101114] border-[#00C853]'
                : 'bg-[#1D2025] text-[#A6A6A6] border-white/10 hover:border-[#00C853]/50 hover:text-white'
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <form onSubmit={handleApply} className="rounded-2xl bg-[#1D2025] border border-white/10 p-5 shadow-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Search Make / Model</label>
            <input type="text" placeholder="e.g. Corolla, Prado, Tucson" value={filters.q} onChange={update('q')} className={fieldCls} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Category</label>
            <select value={filters.categoryId} onChange={update('categoryId')} className={fieldCls}>
              <option value="">All Vehicles</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Pickup Date</label>
            <input type="date" min={todayIso()} value={filters.pickupDate} onChange={update('pickupDate')} className={fieldCls} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Return Date</label>
            <input type="date" min={filters.pickupDate || todayIso()} value={filters.returnDate} onChange={update('returnDate')} className={fieldCls} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Transmission</label>
            <select value={filters.transmission} onChange={update('transmission')} className={fieldCls}>
              <option value="">Any</option>
              <option value="AUTOMATIC">Automatic</option>
              <option value="MANUAL">Manual</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Fuel Type</label>
            <select value={filters.fuelType} onChange={update('fuelType')} className={fieldCls}>
              <option value="">Any</option>
              <option value="PETROL">Petrol</option>
              <option value="DIESEL">Diesel</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ELECTRIC">Electric</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Min Daily Rate (ETB)</label>
            <input type="number" min="0" placeholder="e.g. 3000" value={filters.minRate} onChange={update('minRate')} className={fieldCls} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Max Daily Rate (ETB)</label>
            <input type="number" min="0" placeholder="e.g. 15000" value={filters.maxRate} onChange={update('maxRate')} className={fieldCls} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={fieldCls}>
              <option value="RATE_ASC">Price: Low to High</option>
              <option value="RATE_DESC">Price: High to Low</option>
              <option value="YEAR_DESC">Newest Year First</option>
              <option value="SEATS_DESC">Most Passenger Seats</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          <p className="text-xs text-[#A6A6A6]">
            Showing <span className="font-semibold text-white">{sortedVehicles.length}</span>{' '}
            {sortedVehicles.length === 1 ? 'vehicle' : 'vehicles'}
            {fleetTotalCount !== null && ` of ${fleetTotalCount} available in the fleet`}
            {filters.pickupDate && filters.returnDate
              ? ` available from ${filters.pickupDate} to ${filters.returnDate}`
              : ''}
          </p>
          <div className="flex gap-2.5">
            <button type="button" onClick={handleReset} className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#101114] px-4 py-2 text-sm font-medium text-[#A6A6A6] hover:text-white transition">
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#00C853] px-5 py-2 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition">
              <Search className="w-4 h-4" /> Apply Filters
            </button>
          </div>
        </div>
      </form>

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}
      {fleetCountError && (
        <AlertBanner variant="error" message={fleetCountError} onDismiss={() => setFleetCountError('')} />
      )}

      {loading ? (
        <SkeletonCard count={6} />
      ) : sortedVehicles.length === 0 ? (
        <EmptyState
          title="No vehicles match your search"
          description="Try clearing a filter or selecting a higher ETB budget."
          action={
            <button onClick={handleReset} className="rounded-xl bg-[#00C853] px-5 py-2.5 text-sm font-bold text-[#101114]">
              Show All Fleet
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedVehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} queryString={queryString} />
          ))}
        </div>
      )}
    </div>
  );
}
