import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Fuel,
  Gauge,
  GitCompareArrows,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  XCircle,
} from 'lucide-react';
import { vehicleService } from '../../services/vehicleService';
import { reservationService } from '../../services/reservationService';
import { paymentService } from '../../services/paymentService';
import { reviewService } from '../../services/reviewService';
import { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useCompare } from '../../context/CompareContext';
import {
  ETHIOPIAN_LOCATIONS,
  calculateDays,
  calculateSmartEstimate,
  formatCurrency,
  formatDateTime,
  todayIso,
} from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import { inputClass } from '../../components/FormField';

const PICKUP_TIMES = ['08:00', '09:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
const FALLBACK_IMAGE = '/images/cars/vehicle-placeholder.svg';

export default function VehicleDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { isSelected, toggleVehicle } = useCompare();

  const [vehicle, setVehicle] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pickupLocation, setPickupLocation] = useState(
    searchParams.get('pickupLocation') || ETHIOPIAN_LOCATIONS[0]
  );
  const [dropOffLocation, setDropOffLocation] = useState(
    searchParams.get('dropOffLocation') || ETHIOPIAN_LOCATIONS[0]
  );
  const [pickupDate, setPickupDate] = useState(searchParams.get('pickupDate') || '');
  const [returnDate, setReturnDate] = useState(searchParams.get('returnDate') || '');
  const [pickupTime, setPickupTime] = useState(searchParams.get('pickupTime') || '10:00');
  const [notes, setNotes] = useState('');

  const [availability, setAvailability] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [paying, setPaying] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [postingReview, setPostingReview] = useState(false);
  const [reviewNotice, setReviewNotice] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      vehicleService.getVehicle(id),
      reviewService.listByVehicle(id).catch(() => []),
    ])
      .then(([v, revs]) => {
        setVehicle(v);
        setSelectedImage(v.primaryImageUrl || v.images?.[0]?.imageUrl || FALLBACK_IMAGE);
        setReviews(revs);
      })
      .catch((err) => setError(extractErrorMessage(err, 'Vehicle not found')))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!pickupDate || !returnDate || returnDate <= pickupDate) {
      setAvailability(null);
      return;
    }
    let cancelled = false;
    setChecking(true);
    setError('');
    reservationService
      .checkAvailability({ vehicleId: id, pickupDate, returnDate })
      .then((res) => {
        if (!cancelled) setAvailability(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setAvailability(null);
          setError(extractErrorMessage(err, 'Failed to check availability'));
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, pickupDate, returnDate]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (user.role !== 'CUSTOMER') {
      setError('Only customer accounts can submit vehicle reservations.');
      return;
    }
    setSubmitting(true);
    setError('');
    setCreatedBooking(null);
    setPaymentReceipt(null);
    try {
      const created = await reservationService.createReservation({
        vehicleId: Number(id),
        pickupLocation,
        dropOffLocation,
        pickupDate,
        returnDate,
        pickupTime,
        notes: notes.trim() || null,
      });
      setCreatedBooking(created);
      setAvailability(null);
      setNotes('');
    } catch (err) {
      setError(extractErrorMessage(err, 'Reservation submission failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayNow = async () => {
    if (!createdBooking) return;
    setPaying(true);
    setError('');
    try {
      const payment = await paymentService.createPayment({
        reservationId: createdBooking.id,
        paymentMethod,
        amount: createdBooking.totalEstimatedCost,
      });
      setPaymentReceipt(payment);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to submit payment record'));
    } finally {
      setPaying(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setPostingReview(true);
    setReviewNotice('');
    setError('');
    try {
      await reviewService.submitReview({ vehicleId: Number(id), rating, comment: comment.trim() });
      const updated = await reviewService.listByVehicle(id);
      setReviews(updated);
      setComment('');
      setRating(5);
      setReviewNotice('Thank you! Your review has been published.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to submit review'));
    } finally {
      setPostingReview(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading vehicle showcase…" />;
  if (!vehicle) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <AlertBanner variant="error" message={error || 'Vehicle not found'} />
        <Link to="/vehicles" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#00C853]">
          <ArrowLeft className="w-4 h-4" /> Back to Explore Cars
        </Link>
      </div>
    );
  }

  const days = calculateDays(pickupDate, returnDate);
  const estimate = calculateSmartEstimate(vehicle.dailyRate, days);
  const isSuspended = isAuthenticated && user?.accountStatus === 'SUSPENDED';
  const isLicenseExpired =
    isAuthenticated &&
    user?.role === 'CUSTOMER' &&
    Boolean(user?.licenseExpiryDate && user.licenseExpiryDate < todayIso());
  const isUnderMaintenance = ['MAINTENANCE', 'PENDING_APPROVAL', 'RETIRED'].includes(vehicle.status);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link to="/vehicles" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A6A6A6] hover:text-[#00C853] transition">
          <ArrowLeft className="w-4 h-4" /> Back to Explore Cars
        </Link>
        <button
          type="button"
          onClick={() => toggleVehicle(vehicle)}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold border transition ${
            isSelected(vehicle.id)
              ? 'bg-[#00C853] text-[#101114] border-[#00C853]'
              : 'bg-[#1D2025] text-white border-white/15 hover:border-[#00C853]/50'
          }`}
        >
          <GitCompareArrows className="w-3.5 h-3.5" />
          {isSelected(vehicle.id) ? 'Added to Compare' : 'Compare Vehicle'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Vehicle Gallery, Specs & Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl overflow-hidden bg-[#1D2025] border border-white/10 shadow-2xl">
            <div className="aspect-[16/10] bg-[#101114]">
              <img
                src={selectedImage || FALLBACK_IMAGE}
                alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallbackApplied) {
                    e.currentTarget.dataset.fallbackApplied = '1';
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }
                }}
                className="w-full h-full object-cover"
              />
            </div>
            {vehicle.images?.length > 1 && (
              <div className="flex gap-2.5 p-3.5 overflow-x-auto border-t border-white/10 bg-[#101114]">
                {vehicle.images.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImage(img.imageUrl)}
                    className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                      selectedImage === img.imageUrl ? 'border-[#00C853]' : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.imageUrl} alt="Vehicle angle" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="rounded-full bg-[#00C853]/15 border border-[#00C853]/35 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#00E676]">
                    {vehicle.categoryName}
                  </span>
                  <StatusBadge status={vehicle.status} />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </h1>
                <p className="mt-1 text-xs text-[#A6A6A6] font-mono">
                  Color: {vehicle.color || 'Standard'} · Plate: {vehicle.licensePlate} · Odometer:{' '}
                  {Number(vehicle.currentMileage || 0).toLocaleString()} km
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-3xl font-extrabold text-[#00C853]">
                  {formatCurrency(vehicle.dailyRate)}
                </p>
                <p className="text-xs text-[#A6A6A6]">per day</p>
              </div>
            </div>

            {vehicle.description && (
              <p className="mt-5 text-sm text-zinc-200 leading-relaxed">{vehicle.description}</p>
            )}

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#101114] border border-white/10 p-4">
                <Users className="w-4 h-4 text-[#00C853] mb-1.5" />
                <p className="text-[11px] uppercase tracking-wider text-[#A6A6A6]">Seating</p>
                <p className="text-sm font-bold text-white">{vehicle.seatingCapacity} Passengers</p>
              </div>
              <div className="rounded-xl bg-[#101114] border border-white/10 p-4">
                <Gauge className="w-4 h-4 text-[#00C853] mb-1.5" />
                <p className="text-[11px] uppercase tracking-wider text-[#A6A6A6]">Transmission</p>
                <p className="text-sm font-bold text-white capitalize">{String(vehicle.transmission || '').toLowerCase()}</p>
              </div>
              <div className="rounded-xl bg-[#101114] border border-white/10 p-4">
                <Fuel className="w-4 h-4 text-[#00C853] mb-1.5" />
                <p className="text-[11px] uppercase tracking-wider text-[#A6A6A6]">Fuel Type</p>
                <p className="text-sm font-bold text-white capitalize">{String(vehicle.fuelType || '').toLowerCase()}</p>
              </div>
            </div>
          </div>

          {/* Customer Reviews & Feedback */}
          <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">Customer Reviews ({reviews.length})</h2>
              {reviews.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00C853]/15 px-3 py-1 text-xs font-bold text-[#00E676]">
                  <Star className="w-3.5 h-3.5 fill-[#00C853]" />
                  {(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)} / 5
                </span>
              )}
            </div>

            {reviewNotice && <AlertBanner variant="success" message={reviewNotice} onDismiss={() => setReviewNotice('')} />}

            {isAuthenticated && user?.role === 'CUSTOMER' && (
              <form onSubmit={handleReviewSubmit} className="rounded-xl bg-[#101114] border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-white">Leave your rating</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} type="button" onClick={() => setRating(s)} aria-label={`Rate ${s} stars`}>
                        <Star className={`w-4 h-4 ${s <= rating ? 'fill-[#00C853] text-[#00C853]' : 'text-zinc-600'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your driving experience with MelaDrive..."
                  className={inputClass(false)}
                />
                <button
                  type="submit"
                  disabled={postingReview}
                  className="rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50"
                >
                  {postingReview ? 'Submitting…' : 'Submit Review'}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-xs text-[#A6A6A6]">No reviews yet for this vehicle.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl bg-[#101114] border border-white/5 p-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-sm font-semibold text-white">{rev.customerName}</p>
                      <div className="flex gap-0.5 text-[#00C853]">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#00C853]" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">{rev.comment}</p>
                    <p className="mt-1.5 text-[10px] text-[#A6A6A6]">{formatDateTime(rev.createdAt)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Smart Calculator & Reservation Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-[#1D2025] border border-white/15 p-6 shadow-2xl sticky top-24 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">
                Instant Reservation · ETB
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-white">Book This Vehicle</h2>
            </div>

            {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

            {isSuspended && (
              <AlertBanner
                variant="error"
                message="Your account is SUSPENDED due to an overdue return or policy issue. New bookings are blocked until an administrator reviews and reactivates your account. You can still submit a return request from My Rentals."
              />
            )}

            {isLicenseExpired && (
              <AlertBanner
                variant="error"
                message={`Your driving licence expired on ${user.licenseExpiryDate}. Update your licence details before booking a vehicle.`}
              />
            )}

            {isUnderMaintenance && (
              <AlertBanner
                variant="warning"
                message={`This vehicle is currently ${
                  vehicle.status === 'MAINTENANCE'
                    ? 'under maintenance'
                    : vehicle.status === 'PENDING_APPROVAL'
                      ? 'awaiting admin approval'
                      : 'inactive'
                } and cannot be booked.`}
              />
            )}

            {!isAuthenticated && (
              <div className="rounded-xl bg-[#101114] border border-amber-500/30 p-3.5 text-xs text-amber-200 flex items-start justify-between gap-3">
                <span>Only registered, logged-in customers can reserve vehicles.</span>
                <Link to="/register" className="font-bold text-[#00C853] hover:underline shrink-0">
                  Register
                </Link>
              </div>
            )}

            {createdBooking && (
              <div className="rounded-2xl border border-[#00C853]/40 bg-[#00C853]/10 p-4 space-y-3">
                <div className="flex items-start gap-2.5 text-[#00E676]">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-bold">Reservation #{createdBooking.id} Submitted</p>
                    <p className="text-xs text-emerald-100/80 mt-0.5">
                      {createdBooking.rentalDays} day(s) · Total {formatCurrency(createdBooking.totalEstimatedCost)} · {createdBooking.pickupLocation}
                    </p>
                  </div>
                </div>

                {!paymentReceipt ? (
                  <div className="pt-3 border-t border-[#00C853]/25 space-y-2">
                    <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-[#00C853]" />
                      Record Payment Intent (Pending Staff Verification)
                    </p>
                    <p className="text-[11px] text-[#A6A6A6]">
                      No live external card gateway is configured; staff verify bank transfers and cash receipts manually.
                    </p>
                    <div className="flex gap-2">
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="flex-1 rounded-xl border border-white/15 bg-[#101114] px-3 py-2 text-xs text-white"
                      >
                        <option value="BANK_TRANSFER">Bank Transfer</option>
                        <option value="CASH">Cash at Handover</option>
                        <option value="CARD">Card POS at Desk</option>
                      </select>
                      <button
                        type="button"
                        onClick={handlePayNow}
                        disabled={paying}
                        className="rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50"
                      >
                        {paying ? 'Saving…' : 'Submit'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#00E676] font-medium">
                    Payment record {paymentReceipt.transactionReference} saved with status <strong>{paymentReceipt.status}</strong>.
                  </p>
                )}

                <Link to="/customer/reservations" className="inline-block text-xs font-bold text-[#00E676] underline">
                  Track in My Reservations →
                </Link>
              </div>
            )}

            <form onSubmit={handleBook} noValidate={!isAuthenticated} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#00C853]" /> Pickup Location
                  </label>
                  <select value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} className={inputClass(false)}>
                    {ETHIOPIAN_LOCATIONS.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#00C853]" /> Drop-off Location
                  </label>
                  <select value={dropOffLocation} onChange={(e) => setDropOffLocation(e.target.value)} className={inputClass(false)}>
                    {ETHIOPIAN_LOCATIONS.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Pickup Date</label>
                  <input type="date" min={todayIso()} required value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} className={inputClass(false)} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Return Date</label>
                  <input type="date" min={pickupDate || todayIso()} required value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className={inputClass(false)} />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#00C853]" /> Time
                  </label>
                  <select value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} className={inputClass(false)}>
                    {PICKUP_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {checking && <p className="text-xs text-[#A6A6A6]">Checking live availability…</p>}

              {availability && (
                <div
                  className={`rounded-xl border p-3.5 text-xs ${
                    availability.available
                      ? 'bg-[#00C853]/12 border-[#00C853]/40 text-[#00E676]'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {availability.available ? (
                      <><CheckCircle2 className="w-4 h-4" /> Vehicle available for selected dates</>
                    ) : (
                      <><XCircle className="w-4 h-4" /> Unavailable ({availability.reason})</>
                    )}
                  </div>
                </div>
              )}

              {/* Smart Rental Price Calculator Breakdown */}
              {days > 0 && (
                <div className="rounded-xl bg-[#101114] border border-white/10 p-4 space-y-2 text-xs">
                  <p className="font-bold uppercase tracking-wider text-[#00C853] flex items-center gap-1.5 mb-2">
                    <Calculator className="w-3.5 h-3.5" /> Smart Rental Cost Calculator
                  </p>
                  <div className="flex justify-between text-[#A6A6A6]">
                    <span>{formatCurrency(vehicle.dailyRate)} × {estimate.days} day(s)</span>
                    <span className="text-white">{formatCurrency(estimate.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#A6A6A6]">
                    <span>Multi-day discount {estimate.discountAmount > 0 ? `(${Math.round(estimate.discountRate * 100)}%)` : '(3+ days = 5%, 7+ = 10%)'}</span>
                    <span className="text-[#00C853]">- {formatCurrency(estimate.discountAmount)}</span>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-bold">
                    <span className="text-white">Estimated Display Total</span>
                    <span className="text-[#00C853]">{formatCurrency(estimate.total)}</span>
                  </div>
                  <p className="text-[10px] text-[#A6A6A6] pt-1">
                    Note: Server-side reservation records base rate × days ({formatCurrency(availability?.estimatedCost ?? estimate.subtotal)}); multi-day discounts are confirmed on final invoicing.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">Notes / Chauffeur Request</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Flight number, chauffeur request, child seat…"
                  className={inputClass(false)}
                />
              </div>

              <button
                type="submit"
                disabled={
                  submitting ||
                  isSuspended ||
                  isLicenseExpired ||
                  isUnderMaintenance ||
                  (availability && !availability.available)
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00C853] px-5 py-3 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50 transition shadow-[0_0_24px_rgba(0,200,83,0.28)]"
              >
                <CalendarCheck className="w-4 h-4" />
                {!isAuthenticated
                  ? 'Sign In to Book'
                  : isSuspended
                  ? 'Account Suspended'
                  : isLicenseExpired
                  ? 'Licence Expired'
                  : isUnderMaintenance
                  ? 'Unavailable'
                  : submitting
                  ? 'Submitting…'
                  : 'Submit Reservation Request'}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#A6A6A6]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00C853]" />
                Server-validated availability &amp; zero double-booking lock
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
