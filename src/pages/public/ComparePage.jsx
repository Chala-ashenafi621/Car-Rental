import { Link } from 'react-router-dom';
import { ArrowLeft, GitCompareArrows, Trash2 } from 'lucide-react';
import { useCompare } from '../../context/CompareContext';
import { calculateSmartEstimate, formatCurrency } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function ComparePage() {
  const { selected, removeVehicle, clearCompare } = useCompare();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/vehicles" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A6A6A6] hover:text-[#00C853] mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Explore Cars
          </Link>
          <h1 className="font-display text-3xl font-extrabold text-white flex items-center gap-3">
            <GitCompareArrows className="w-7 h-7 text-[#00C853]" />
            Side-by-Side Vehicle Comparison
          </h1>
          <p className="text-sm text-[#A6A6A6] mt-1">
            Compare specifications, daily ETB rates, and 7-day estimates for up to 3 vehicles.
          </p>
        </div>

        {selected.length > 0 && (
          <button
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1D2025] px-4 py-2 text-xs font-semibold text-[#A6A6A6] hover:text-white"
          >
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        )}
      </div>

      {selected.length === 0 ? (
        <EmptyState
          title="No vehicles selected for comparison"
          description="Click the 'Compare' button on any vehicle card in Explore Cars to compare up to 3 models side by side."
          action={
            <Link to="/vehicles" className="inline-block rounded-xl bg-[#00C853] px-5 py-2.5 text-sm font-bold text-[#101114]">
              Explore Cars
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[680px]">
            <thead>
              <tr className="border-b border-white/10 bg-[#101114]">
                <th className="p-5 text-xs uppercase tracking-wider text-[#A6A6A6] w-48">Specification</th>
                {selected.map((v) => (
                  <th key={v.id} className="p-5 align-top">
                    <div className="space-y-3">
                      <img
                        src={v.primaryImageUrl || '/images/cars/toyota-prado.jpg'}
                        alt={`${v.make} ${v.model}`}
                        className="w-full h-36 object-cover rounded-xl border border-white/10"
                      />
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#00C853]">{v.make} · {v.year}</p>
                          <p className="font-display text-base font-bold text-white">{v.model}</p>
                        </div>
                        <button
                          onClick={() => removeVehicle(v.id)}
                          className="text-xs text-rose-400 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {[
                { label: 'Category', render: (v) => v.categoryName },
                { label: 'Status', render: (v) => <StatusBadge status={v.status} /> },
                { label: 'Daily Rate (ETB)', render: (v) => <span className="font-bold text-[#00C853]">{formatCurrency(v.dailyRate)}</span> },
                {
                  label: '7-Day Est. (10% Off)',
                  render: (v) => {
                    const est = calculateSmartEstimate(v.dailyRate, 7);
                    return <span className="font-semibold text-white">{formatCurrency(est.total)}</span>;
                  },
                },
                { label: 'Color', render: (v) => v.color || '—' },
                { label: 'Transmission', render: (v) => String(v.transmission || '').toLowerCase() },
                { label: 'Fuel Type', render: (v) => String(v.fuelType || '').toLowerCase() },
                { label: 'Passenger Capacity', render: (v) => `${v.seatingCapacity} passengers` },
                { label: 'Odometer', render: (v) => `${Number(v.currentMileage || 0).toLocaleString()} km` },
                {
                  label: 'Action',
                  render: (v) => (
                    <Link
                      to={`/vehicles/${v.id}`}
                      className="inline-block rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676]"
                    >
                      Book Now
                    </Link>
                  ),
                },
              ].map((row) => (
                <tr key={row.label} className="hover:bg-white/[0.02]">
                  <td className="p-4 text-xs font-semibold uppercase tracking-wider text-[#A6A6A6]">{row.label}</td>
                  {selected.map((v) => (
                    <td key={v.id} className="p-4 text-zinc-200 capitalize">{row.render(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
