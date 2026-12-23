import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { adminService } from '../../services/adminService';
import { extractErrorMessage } from '../../services/api';
import { todayIso } from '../../utils/formatters';
import AlertBanner from '../../components/AlertBanner';
import FormField, { inputClass } from '../../components/FormField';

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  phone: z.string().trim().min(5, 'Phone is required').max(25),
  driverLicenseNumber: z.string().trim().min(3, 'License number is required').max(50),
  licenseExpiryDate: z
    .string()
    .min(1, 'Expiry date is required')
    .refine((v) => v >= todayIso(), 'License must not be expired'),
  address: z.string().trim().min(5, 'Address is required').max(255),
});

export default function CustomerProfilePage() {
  const { user, setUser } = useAuth();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      driverLicenseNumber: user?.driverLicenseNumber || '',
      licenseExpiryDate: user?.licenseExpiryDate || '',
      address: user?.address || '',
    },
  });

  const onSubmit = async (values) => {
    setError('');
    setSuccess('');
    try {
      const updated = await adminService.updateProfile(values);
      setUser(updated);
      setSuccess('Account settings updated successfully.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update profile'));
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Account Settings &amp; Profile</h1>
        <p className="text-sm text-zinc-400">
          Keep your verified contact information and driver license credentials current
        </p>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl bg-[#1D2025] border border-white/10 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Email (read-only)">
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className={`${inputClass(false)} opacity-60 cursor-not-allowed`}
            />
          </FormField>
          <FormField label="Full Name" required error={errors.fullName?.message}>
            <input type="text" placeholder="e.g. Firstname Fathername" className={inputClass(Boolean(errors.fullName))} {...register('fullName')} />
          </FormField>
          <FormField label="Phone Number" required error={errors.phone?.message}>
            <input type="tel" placeholder="e.g. +2519XXXXXXXX" className={inputClass(Boolean(errors.phone))} {...register('phone')} />
          </FormField>
          <FormField label="Driver License Number" required error={errors.driverLicenseNumber?.message}>
            <input
              type="text"
              placeholder="e.g. ETH-XXXXXX"
              className={inputClass(Boolean(errors.driverLicenseNumber))}
              {...register('driverLicenseNumber')}
            />
          </FormField>
          <FormField label="License Expiry Date" required error={errors.licenseExpiryDate?.message}>
            <input
              type="date"
              min={todayIso()}
              placeholder="Select expiry date"
              className={inputClass(Boolean(errors.licenseExpiryDate))}
              {...register('licenseExpiryDate')}
            />
          </FormField>
          <FormField label="Address" required error={errors.address?.message}>
            <input type="text" placeholder="e.g. City, Subcity, Woreda" className={inputClass(Boolean(errors.address))} {...register('address')} />
          </FormField>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-5 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-60 transition"
        >
          <Save className="w-4 h-4" />
          {isSubmitting ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
