import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, ImagePlus, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { vehicleService } from '../../services/vehicleService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';

const FLEET_IMAGES = [
  { label: 'Toyota Corolla', url: '/images/cars/toyota-corolla-2023.jpg' },
  { label: 'Toyota Vitz', url: '/images/cars/toyota-vitz-xp90.jpg' },
  { label: 'Toyota RAV4', url: '/images/cars/toyota-rav4-2025.jpg' },
  { label: 'Toyota Land Cruiser', url: '/images/cars/toyota-land-cruiser-2023.jpg' },
  { label: 'Toyota Hilux', url: '/images/cars/toyota-hilux-2020.jpg' },
  { label: 'Hyundai Tucson', url: '/images/cars/hyundai-tucson-2020.jpg' },
  { label: 'Hyundai Elantra', url: '/images/cars/hyundai-elantra-2024.jpg' },
  { label: 'Nissan Patrol', url: '/images/cars/nissan-patrol-2023.jpg' },
  { label: 'Nissan Sunny', url: '/images/cars/nissan-sunny-n17.jpg' },
  { label: 'Suzuki Swift', url: '/images/cars/suzuki-swift-2024.jpg' },
  { label: 'Toyota Innova', url: '/images/cars/toyota-innova-2025.jpg' },
  { label: 'Toyota Avanza', url: '/images/cars/toyota-avanza-2022.jpg' },
  { label: 'Kia Carnival', url: '/images/cars/kia-carnival-2025.jpg' },
  { label: 'Hyundai Stargazer', url: '/images/cars/hyundai-stargazer-2023.jpg' },
  { label: 'Mitsubishi Xpander', url: '/images/cars/mitsubishi-xpander-2018.jpg' },
  { label: 'Mercedes-Benz E-Class', url: '/images/cars/mercedes-e-class-2024.jpg' },
  { label: 'BMW 5 Series', url: '/images/cars/bmw-5-series-2024.jpg' },
  { label: 'Lexus RX', url: '/images/cars/lexus-rx-2024.jpg' },
  { label: 'Range Rover Sport', url: '/images/cars/range-rover-sport-2015.jpg' },
  { label: 'Audi A6', url: '/images/cars/audi-a6-2025.jpg' },
  { label: 'Honda Fit', url: '/images/cars/honda-fit-2020.jpg' },
  { label: 'Kia Picanto', url: '/images/cars/kia-picanto-2018.jpg' },
  { label: 'Mitsubishi Mirage', url: '/images/cars/mitsubishi-mirage-2021.jpg' },
  { label: 'Toyota Camry', url: '/images/cars/toyota-camry-2018.jpg' },
  { label: 'Honda Civic', url: '/images/cars/honda-civic-2024.jpg' },
  { label: 'Kia Sportage', url: '/images/cars/kia-sportage-2025.jpg' },
  { label: 'Honda CR-V', url: '/images/cars/honda-cr-v-2024.jpg' },
  { label: 'Mazda CX-5', url: '/images/cars/mazda-cx-5-2024.jpg' },
  { label: 'Toyota Land Cruiser Prado', url: '/images/cars/toyota-prado-2024.jpg' },
  { label: 'Jeep Wrangler', url: '/images/cars/jeep-wrangler-2018.jpg' },
  { label: 'Nissan X-Terra', url: '/images/cars/nissan-xterra-2013.jpg' },
  { label: 'Isuzu D-Max', url: '/images/cars/isuzu-d-max-2025.jpg' },
  { label: 'Ford Ranger', url: '/images/cars/ford-ranger-2022.jpg' },
  { label: 'Mitsubishi L200', url: '/images/cars/mitsubishi-l200-2024.jpg' },
  { label: 'Nissan Navara', url: '/images/cars/nissan-navara-2022.jpg' },
];

const vehicleSchema = z.object({
  categoryId: z.coerce.number().int().positive('Category is required'),
  make: z.string().trim().min(1, 'Make is required').max(60),
  model: z.string().trim().min(1, 'Model is required').max(60),
  year: z.coerce.number().int().min(1980).max(new Date().getFullYear() + 1),
  color: z.string().trim().min(2, 'Color is required').max(40),
  licensePlate: z.string().trim().min(2, 'Registration plate is required').max(25),
  vin: z.string().trim().min(5, 'VIN is required').max(30),
  transmission: z.enum(['AUTOMATIC', 'MANUAL']),
  fuelType: z.enum(['PETROL', 'DIESEL', 'HYBRID', 'ELECTRIC']),
  seatingCapacity: z.coerce.number().int().min(1).max(20),
  dailyRate: z.coerce.number().positive('Daily ETB rate must be > 0'),
  currentMileage: z.coerce.number().int().min(0),
  description: z.string().trim().max(1000).optional(),
});

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [imageModalVehicle, setImageModalVehicle] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [isPrimary, setIsPrimary] = useState(true);
  const [uploadingFile, setUploadingFile] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(vehicleSchema) });

  const load = async () => {
    setLoading(true);
    try {
      const [veh, cats] = await Promise.all([
        vehicleService.listVehicles({ status: 'ALL' }),
        vehicleService.listCategories(),
      ]);
      setVehicles(veh);
      setCategories(cats);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load fleet'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset({
      categoryId: categories[0]?.id || 1,
      make: '',
      model: '',
      year: new Date().getFullYear(),
      color: 'Pearl White',
      licensePlate: '',
      vin: '',
      transmission: 'AUTOMATIC',
      fuelType: 'PETROL',
      seatingCapacity: 5,
      dailyRate: 6500,
      currentMileage: 0,
      description: '',
    });
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    reset({
      categoryId: v.categoryId,
      make: v.make,
      model: v.model,
      year: v.year,
      color: v.color || 'Obsidian Black',
      licensePlate: v.licensePlate,
      vin: v.vin,
      transmission: v.transmission,
      fuelType: v.fuelType,
      seatingCapacity: v.seatingCapacity,
      dailyRate: v.dailyRate,
      currentMileage: v.currentMileage,
      description: v.description || '',
    });
    setModalOpen(true);
  };

  const onSave = async (values) => {
    setError('');
    setSuccess('');
    try {
      if (editing) {
        await vehicleService.updateVehicle(editing.id, values);
        setSuccess(`Updated ${values.make} ${values.model}.`);
      } else {
        await vehicleService.createVehicle(values);
        setSuccess(`${values.make} ${values.model} added and is waiting for approval.`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save vehicle'));
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    setError('');
    setSuccess('');
    try {
      await vehicleService.updateVehicleStatus(id, nextStatus);
      setSuccess(`Vehicle #${id} status updated to ${nextStatus}.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update status'));
    }
  };

  const handleDelete = async (v) => {
    if (!window.confirm(`Delete or mark INACTIVE ${v.year} ${v.make} ${v.model}?`)) return;
    setError('');
    setSuccess('');
    try {
      const res = await vehicleService.deleteVehicle(v.id);
      setSuccess(res.message);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete vehicle'));
    }
  };

  const openImages = async (v) => {
    try {
      const detail = await vehicleService.getVehicle(v.id);
      setImageModalVehicle(detail);
      setImageUrl('');
      setIsPrimary(true);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load vehicle images'));
    }
  };

  const handleAddImage = async (e) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;
    setError('');
    try {
      await vehicleService.addVehicleImage(imageModalVehicle.id, {
        imageUrl: imageUrl.trim(),
        isPrimary,
      });
      setImageModalVehicle(await vehicleService.getVehicle(imageModalVehicle.id));
      setImageUrl('');
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to add image'));
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    setError('');
    try {
      await vehicleService.uploadVehicleImage(imageModalVehicle.id, file, isPrimary);
      setImageModalVehicle(await vehicleService.getVehicle(imageModalVehicle.id));
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to upload image file'));
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      await vehicleService.deleteVehicleImage(imageModalVehicle.id, imageId);
      setImageModalVehicle(await vehicleService.getVehicle(imageModalVehicle.id));
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete image'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading fleet inventory…" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">Fleet Inventory</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">Vehicle Management</h1>
          <p className="text-sm text-[#A6A6A6]">Manage specs, colors, ETB rates, statuses, and photo uploads.</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
        >
          <Plus className="w-4 h-4" /> Add Vehicle
        </button>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-[#A6A6A6] border-b border-white/10">
            <tr>
              <th className="px-4 py-3.5">Vehicle</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Color / Plate</th>
              <th className="px-4 py-3.5">Daily Rate (ETB)</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {vehicles.map((v) => (
              <tr key={v.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={v.primaryImageUrl || '/images/cars/vehicle-placeholder.svg'}
                      alt={v.model}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/cars/vehicle-placeholder.svg';
                      }}
                      className="h-11 w-16 rounded-lg object-cover border border-white/10 shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-white">{v.year} {v.make} {v.model}</p>
                      <p className="text-xs text-[#A6A6A6] capitalize">{v.seatingCapacity} seats · {v.transmission.toLowerCase()} · {v.fuelType.toLowerCase()}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-zinc-200">{v.categoryName}</td>
                <td className="px-4 py-3.5 text-xs">
                  <p className="text-white">{v.color || '—'}</p>
                  <p className="font-mono text-[#A6A6A6]">{v.licensePlate}</p>
                </td>
                <td className="px-4 py-3.5 font-bold text-[#00C853]">{formatCurrency(v.dailyRate)}/d</td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={v.status} />
                    <select
                      value={v.status}
                      onChange={(e) => handleStatusChange(v.id, e.target.value)}
                      className="rounded-lg border border-white/15 bg-[#101114] px-2 py-1 text-xs text-white"
                      aria-label={`Change status for ${v.make} ${v.model}`}
                    >
                      <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
                      <option value="AVAILABLE">AVAILABLE</option>
                      <option value="MAINTENANCE">UNDER MAINTENANCE</option>
                      <option value="RETIRED">INACTIVE</option>
                    </select>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1">
                  {v.status === 'PENDING_APPROVAL' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(v.id, 'AVAILABLE')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#00C853]/15 px-2 py-1 text-xs font-semibold text-[#00E676] hover:bg-[#00C853]/25"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}
                  <button onClick={() => openImages(v)} className="rounded-lg p-2 text-[#A6A6A6] hover:text-[#00C853] hover:bg-white/5" title="Manage Photos">
                    <ImagePlus className="w-4 h-4" />
                  </button>
                  <button onClick={() => openEdit(v)} className="rounded-lg p-2 text-[#A6A6A6] hover:text-sky-400 hover:bg-white/5" title="Edit Vehicle">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(v)} className="rounded-lg p-2 text-[#A6A6A6] hover:text-rose-400 hover:bg-white/5" title="Delete / Deactivate">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        title={editing ? `Edit ${editing.make} ${editing.model}` : 'Add Vehicle'}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Category" required error={errors.categoryId?.message}>
              <select className={inputClass(Boolean(errors.categoryId))} {...register('categoryId')}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Make" required error={errors.make?.message}>
              <input type="text" placeholder="Toyota" className={inputClass(Boolean(errors.make))} {...register('make')} />
            </FormField>
            <FormField label="Model" required error={errors.model?.message}>
              <input type="text" placeholder="Corolla" className={inputClass(Boolean(errors.model))} {...register('model')} />
            </FormField>
            <FormField label="Year" required error={errors.year?.message}>
              <input type="number" className={inputClass(Boolean(errors.year))} {...register('year')} />
            </FormField>
            <FormField label="Color" required error={errors.color?.message}>
              <input type="text" placeholder="Pearl White" className={inputClass(Boolean(errors.color))} {...register('color')} />
            </FormField>
            <FormField label="Registration / Plate" required error={errors.licensePlate?.message}>
              <input type="text" placeholder="HD-ET-201" className={inputClass(Boolean(errors.licensePlate))} {...register('licensePlate')} />
            </FormField>
            <FormField label="VIN" required error={errors.vin?.message}>
              <input type="text" className={inputClass(Boolean(errors.vin))} {...register('vin')} />
            </FormField>
            <FormField label="Transmission" required error={errors.transmission?.message}>
              <select className={inputClass(Boolean(errors.transmission))} {...register('transmission')}>
                <option value="AUTOMATIC">AUTOMATIC</option>
                <option value="MANUAL">MANUAL</option>
              </select>
            </FormField>
            <FormField label="Fuel Type" required error={errors.fuelType?.message}>
              <select className={inputClass(Boolean(errors.fuelType))} {...register('fuelType')}>
                <option value="PETROL">PETROL</option>
                <option value="DIESEL">DIESEL</option>
                <option value="HYBRID">HYBRID</option>
                <option value="ELECTRIC">ELECTRIC</option>
              </select>
            </FormField>
            <FormField label="Passenger Capacity" required error={errors.seatingCapacity?.message}>
              <input type="number" className={inputClass(Boolean(errors.seatingCapacity))} {...register('seatingCapacity')} />
            </FormField>
            <FormField label="Daily Rate (ETB)" required error={errors.dailyRate?.message}>
              <input type="number" step="0.01" className={inputClass(Boolean(errors.dailyRate))} {...register('dailyRate')} />
            </FormField>
            <FormField label="Current Mileage (km)" required error={errors.currentMileage?.message}>
              <input type="number" className={inputClass(Boolean(errors.currentMileage))} {...register('currentMileage')} />
            </FormField>
          </div>
          <FormField label="Description" error={errors.description?.message}>
            <textarea rows={3} placeholder="Key features, cabin highlights, and ideal routes..." className={inputClass(Boolean(errors.description))} {...register('description')} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-[#A6A6A6]">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="rounded-xl bg-[#00C853] px-5 py-2 text-sm font-bold text-[#101114] hover:bg-[#00E676]">
              {isSubmitting ? 'Saving…' : 'Save Vehicle'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Photos & Secure File Upload Modal */}
      <Modal
        open={Boolean(imageModalVehicle)}
        title={`Photos — ${imageModalVehicle?.make} ${imageModalVehicle?.model}`}
        onClose={() => setImageModalVehicle(null)}
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {(imageModalVehicle?.images || []).map((img) => (
              <div key={img.id} className="rounded-xl overflow-hidden border border-white/15">
                <img src={img.imageUrl} alt="Vehicle" className="w-full h-32 object-cover" />
                <div className="p-2 flex items-center justify-between bg-[#101114] text-xs">
                  <span className={img.isPrimary ? 'font-bold text-[#00C853]' : 'text-[#A6A6A6]'}>
                    {img.isPrimary ? 'Primary Photo' : 'Gallery Photo'}
                  </span>
                  <button onClick={() => handleDeleteImage(img.id)} className="text-rose-400 hover:underline">Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-dashed border-[#00C853]/40 bg-[#101114] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-[#00C853]" /> Upload Photo File (JPG, PNG, WEBP · max 5MB)
              </p>
              <p className="text-[11px] text-[#A6A6A6]">Stored securely on the backend via multipart upload.</p>
            </div>
            <label className="cursor-pointer rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676] shrink-0">
              {uploadingFile ? 'Uploading…' : 'Choose File'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileUpload} disabled={uploadingFile} className="hidden" />
            </label>
          </div>

          <div className="border-t border-white/10 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A6A6A6] mb-2">Studio Presets (Matching Models)</p>
            <div className="flex flex-wrap gap-1.5">
              {FLEET_IMAGES.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className="rounded-lg border border-white/10 bg-[#101114] px-2.5 py-1 text-[11px] text-zinc-200 hover:border-[#00C853]/50 hover:text-[#00E676]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddImage} className="space-y-3 pt-2 border-t border-white/10">
            <FormField label="Or Image URL / /images/cars/... path" required>
              <input type="text" required placeholder="/images/cars/toyota-corolla.jpg" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={inputClass(false)} />
            </FormField>
            <label className="flex items-center gap-2 text-xs text-zinc-200">
              <input type="checkbox" checked={isPrimary} onChange={(e) => setIsPrimary(e.target.checked)} className="rounded accent-[#00C853]" />
              Set as primary thumbnail
            </label>
            <button type="submit" className="rounded-xl bg-[#00C853] px-4 py-2 text-sm font-bold text-[#101114]">Add Photo Path</button>
          </form>
        </div>
      </Modal>
    </div>
  );
}
