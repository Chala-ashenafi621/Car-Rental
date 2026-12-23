import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { registerSchema } from '../../forms/authSchemas';
import { useAuth } from '../../hooks/useAuth';
import { extractErrorMessage } from '../../services/api';
import { roleHomePath, todayIso } from '../../utils/formatters';
import AlertBanner from '../../components/AlertBanner';
import FormField, { inputClass } from '../../components/FormField';

export default function RegisterPage() {
  const { user, isAuthenticated, register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      fatherName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      driverLicenseNumber: '',
      licenseExpiryDate: '',
      address: '',
    },
  });

  if (isAuthenticated) {
    return <Navigate to={roleHomePath(user.role)} replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const { confirmPassword: _ignored, ...rest } = values;
      const payload = {
        ...rest,
        fullName: `${rest.firstName.trim()} ${rest.fatherName.trim()}`.trim(),
        email: rest.email.trim().toLowerCase(),
      };
      await registerAccount(payload);
      navigate('/login', {
        replace: true,
        state: { registeredMessage: 'Your MelaDrive account is ready. Please sign in.' },
      });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Registration failed'));
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl bg-[#1D2025] border border-white/15 shadow-2xl p-8"
      >
        <div className="text-center mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            MelaDrive Membership
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white">
            Create Your Account
          </h1>
        </div>

        {serverError && (
          <div className="mb-5">
            <AlertBanner variant="error" message={serverError} onDismiss={() => setServerError('')} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="First Name" required error={errors.firstName?.message}>
              <input type="text" placeholder="Enter your first name" className={inputClass(Boolean(errors.firstName))} {...register('firstName')} />
            </FormField>
            <FormField label="Father's Name" required error={errors.fatherName?.message}>
              <input type="text" placeholder="Enter your father's name" className={inputClass(Boolean(errors.fatherName))} {...register('fatherName')} />
            </FormField>

            <div className="sm:col-span-2">
              <FormField label="Email Address" required error={errors.email?.message}>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className={inputClass(Boolean(errors.email))}
                  {...register('email')}
                />
              </FormField>
            </div>

            <FormField label="Password" required error={errors.password?.message}>
              <input type="password" placeholder="Create your password" className={inputClass(Boolean(errors.password))} {...register('password')} />
            </FormField>
            <FormField label="Confirm Password" required error={errors.confirmPassword?.message}>
              <input type="password" placeholder="Confirm your password" className={inputClass(Boolean(errors.confirmPassword))} {...register('confirmPassword')} />
            </FormField>
            <FormField label="Phone Number" required error={errors.phone?.message}>
              <input type="tel" placeholder="Enter your phone number" className={inputClass(Boolean(errors.phone))} {...register('phone')} />
            </FormField>
            <FormField label="Driving Licence Number" required error={errors.driverLicenseNumber?.message}>
              <input type="text" placeholder="Enter your driving licence number" className={inputClass(Boolean(errors.driverLicenseNumber))} {...register('driverLicenseNumber')} />
            </FormField>
            <FormField label="Licence Expiration Date" required error={errors.licenseExpiryDate?.message}>
              <input type="date" min={todayIso()} className={inputClass(Boolean(errors.licenseExpiryDate))} {...register('licenseExpiryDate')} />
            </FormField>
            <FormField label="Address" required error={errors.address?.message}>
              <input type="text" placeholder="Enter your address" className={inputClass(Boolean(errors.address))} {...register('address')} />
            </FormField>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00C853] px-4 py-3 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-60 transition mt-2 shadow-[0_0_24px_rgba(0,200,83,0.25)]"
          >
            <UserPlus className="w-4 h-4" />
            {isSubmitting ? 'Creating account…' : 'Create MelaDrive Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#A6A6A6]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#00C853] hover:text-[#00E676]">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
