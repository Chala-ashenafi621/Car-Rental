import { Link } from 'react-router-dom';
import { ArrowUpRight, Fuel, Gauge, GitCompareArrows, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/formatters';
import { useCompare } from '../context/CompareContext';
import StatusBadge from './StatusBadge';

const FALLBACK_CAR_IMAGE = '/images/cars/vehicle-placeholder.svg';

export default function VehicleCard({ vehicle, queryString = '', showCompare = true }) {
  const { isSelected, toggleVehicle } = useCompare();
  const imgUrl = vehicle.primaryImageUrl || FALLBACK_CAR_IMAGE;
  const comparing = isSelected(vehicle.id);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`group rounded-2xl bg-[#1D2025] border overflow-hidden transition-all flex flex-col ${
        comparing
          ? 'border-[#00C853] shadow-[0_0_24px_rgba(0,200,83,0.18)]'
          : 'border-white/10 hover:border-[#00C853]/50 hover:shadow-[0_18px_40px_rgba(0,0,0,0.55)]'
      }`}
    >
      <div className="relative aspect-[16/10] bg-[#101114] overflow-hidden">
        <img
          src={imgUrl}
          alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
          loading="lazy"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallbackApplied) {
              e.currentTarget.dataset.fallbackApplied = '1';
              e.currentTarget.src = FALLBACK_CAR_IMAGE;
            }
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500 ease-out"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D2025] via-transparent to-black/25 opacity-80" />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="rounded-full bg-[#101114]/85 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-white">
            {vehicle.categoryName}
          </span>
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <StatusBadge status={vehicle.status || 'AVAILABLE'} />
        </div>

        {showCompare && (
          <button
            type="button"
            onClick={() => toggleVehicle(vehicle)}
            className={`absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md border transition ${
              comparing
                ? 'bg-[#00C853] text-[#101114] border-[#00C853]'
                : 'bg-[#101114]/80 text-[#A6A6A6] border-white/15 hover:text-white hover:border-[#00C853]/60'
            }`}
            title="Compare side-by-side"
          >
            <GitCompareArrows className="w-3 h-3" />
            {comparing ? 'Added' : 'Compare'}
          </button>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#00C853]">
              {vehicle.make} · {vehicle.year}
            </p>
            <h3 className="mt-0.5 font-display text-lg font-bold text-white leading-snug truncate">
              {vehicle.model}
            </h3>
            <p className="text-[11px] text-[#A6A6A6] mt-0.5">
              {vehicle.color ? `${vehicle.color} · ` : ''}
              <span className="font-mono">{vehicle.licensePlate}</span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-display text-lg font-extrabold text-[#00C853]">
              {formatCurrency(vehicle.dailyRate)}
            </p>
            <p className="text-[11px] text-[#A6A6A6]">per day</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#101114] border border-white/5 px-3 py-2.5 text-xs text-zinc-200 mb-5 mt-auto">
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#00C853] shrink-0" />
            <span>{vehicle.seatingCapacity} seats</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-[#00C853] shrink-0" />
            <span className="capitalize truncate">{String(vehicle.transmission || '').toLowerCase()}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Fuel className="w-3.5 h-3.5 text-[#00C853] shrink-0" />
            <span className="capitalize truncate">{String(vehicle.fuelType || '').toLowerCase()}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link
            to={`/vehicles/${vehicle.id}${queryString}`}
            className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-[#101114] px-3 py-2.5 text-xs font-semibold text-white hover:border-[#00C853]/60 transition"
          >
            View Details
          </Link>
          <Link
            to={`/vehicles/${vehicle.id}${queryString}`}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#00C853] px-3 py-2.5 text-xs font-bold text-[#101114] hover:bg-[#00E676] transition"
          >
            Book Now
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
