import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus } from 'lucide-react';
import { EMAIL_REGEX } from '../../forms/authSchemas';
import { adminService } from '../../services/adminService';
import { extractErrorMessage } from '../../services/api';
import { formatDate, todayIso } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';

const staffSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(120, 'Must not exceed 120 characters'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .max(150, 'Must not exceed 150 characters')
    .regex(EMAIL_REGEX, 'Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Must be at least 8 characters')
    .max(72, 'Must not exceed 72 characters'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .max(25, 'Must not exceed 25 characters'),
  employeeCode: z
    .string()
    .trim()
    .min(1, 'Employee code is required')
    .max(30, 'Must not exceed 30 characters'),
  branchLocation: z
    .string()
    .trim()
    .min(1, 'Branch location is required')
    .max(100, 'Must not exceed 100 characters'),
  hireDate: z.string().min(1, 'Hire date required'),
});

export default function AdminStaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: { hireDate: todayIso() },
  });

  const load = async () => {
    setLoading(true);
    try {
      setStaff(await adminService.listStaff());
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load staff accounts'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (values) => {
    setError('');
    setSuccess('');
    try {
      await adminService.createStaff(values);
      setSuccess(`Staff account created for ${values.fullName}.`);
      setModalOpen(false);
      reset({ hireDate: todayIso() });
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create staff account'));
    }
  };

  const toggleStatus = async (s) => {
    setError('');
    setSuccess('');
    try {
      await adminService.updateUserStatus(s.userId, !s.active);
      setSuccess(`${s.fullName} is now ${!s.active ? 'active' : 'deactivated'}.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update staff status'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading rental staff directory…" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Operations Team
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">Rental Staff</h1>
          <p className="text-sm text-zinc-400">
            Onboard specialists who review bookings, inspect vehicles, and manage handovers
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
        >
          <Plus className="w-4 h-4" />
          Add Staff Account
        </button>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-white/10">
            <tr>
              <th className="px-5 py-3.5">Staff Member</th>
              <th className="px-5 py-3.5">Employee Code</th>
              <th className="px-5 py-3.5">Branch</th>
              <th className="px-5 py-3.5">Hire Date</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {staff.map((s) => (
              <tr key={s.staffId} className="hover:bg-white/[0.02]">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-white">{s.fullName}</p>
                  <p className="text-xs text-zinc-400">
                    {s.email} · {s.phone}
                  </p>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#00E676]">{s.employeeCode}</td>
                <td className="px-5 py-3.5 text-zinc-300">{s.branchLocation}</td>
                <td className="px-5 py-3.5 text-zinc-400">{formatDate(s.hireDate)}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={s.active ? 'ACTIVE' : 'INACTIVE'} />
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => toggleStatus(s)}
                    className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                      s.active
                        ? 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                        : 'border-[#00C853]/40 bg-[#00C853]/10 text-[#00E676] hover:bg-[#00C853]/20'
                    }`}
                  >
                    {s.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title="Add Rental Staff Member" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit(onCreate)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Full Name" required error={errors.fullName?.message}>
              <input type="text" placeholder="Enter the full name" className={inputClass(Boolean(errors.fullName))} {...register('fullName')} />
            </FormField>
            <FormField label="Email" required error={errors.email?.message}>
              <input type="email" placeholder="Enter the email address" className={inputClass(Boolean(errors.email))} {...register('email')} />
            </FormField>
            <FormField label="Password" required error={errors.password?.message}>
              <input type="password" placeholder="Create a password" className={inputClass(Boolean(errors.password))} {...register('password')} />
            </FormField>
            <FormField label="Phone" required error={errors.phone?.message}>
              <input type="tel" placeholder="Enter the phone number" className={inputClass(Boolean(errors.phone))} {...register('phone')} />
            </FormField>
            <FormField label="Employee Code" required error={errors.employeeCode?.message}>
              <input type="text" placeholder="Enter the employee code" className={inputClass(Boolean(errors.employeeCode))} {...register('employeeCode')} />
            </FormField>
            <FormField label="Branch Location" required error={errors.branchLocation?.message}>
              <input type="text" placeholder="Enter the branch location" className={inputClass(Boolean(errors.branchLocation))} {...register('branchLocation')} />
            </FormField>
          </div>
          <FormField label="Hire Date" required error={errors.hireDate?.message}>
            <input type="date" className={inputClass(Boolean(errors.hireDate))} {...register('hireDate')} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#00C853] px-5 py-2 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50"
            >
              {isSubmitting ? 'Creating…' : 'Create Staff Account'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
