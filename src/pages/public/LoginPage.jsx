import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';
import { loginSchema } from '../../forms/authSchemas';
import { useAuth } from '../../hooks/useAuth';
import { extractErrorMessage } from '../../services/api';
import { roleHomePath } from '../../utils/formatters';
import AlertBanner from '../../components/AlertBanner';
import BrandLogo from '../../components/BrandLogo';
import FormField, { inputClass } from '../../components/FormField';
import Modal from '../../components/Modal';

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);

  const registeredMessage = location.state?.registeredMessage;
  const fromPath = location.state?.from?.pathname;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated) {
    return <Navigate to={roleHomePath(user.role)} replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const profile = await login(values);
      if (rememberMe) {
        localStorage.setItem('hd_remember_hint', '1');
      } else {
        localStorage.removeItem('hd_remember_hint');
      }
      const target =
        fromPath && !['/login', '/register'].includes(fromPath)
          ? fromPath
          : roleHomePath(profile.role);
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Invalid email or password'));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 lg:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-white/15 bg-[#1D2025] shadow-2xl"
      >
        {/* Left Visual Panel */}
        <div className="relative lg:col-span-6 hidden lg:flex flex-col justify-between p-10 bg-[#101114] overflow-hidden">
          <img
            src="/images/cars/bmw-5-series.jpg"
            alt="MelaDrive executive sedan"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/55 to-[#101114]/40" />

          <div className="relative z-10">
            <BrandLogo size="lg" showTagline />
          </div>

          <div className="relative z-10 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
              Secure Member Access
            </p>
            <h2 className="font-display text-3xl font-extrabold text-white leading-tight">
              Discover Ethiopia with confidence and control.
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Sign in to manage bookings, view ETB payment receipts, track active trips, or access
              branch operations.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-7">
            <div className="lg:hidden mb-5">
              <BrandLogo />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00C853]/12 border border-[#00C853]/35 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#00E676] mb-3">
              <Lock className="w-3 h-3" />
              Account Sign In
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-[#A6A6A6]">
              Enter your registered email address and password to continue.
            </p>
          </div>

          <div className="space-y-3 mb-5">
            {registeredMessage && <AlertBanner variant="success" message={registeredMessage} />}
            {serverError && (
              <AlertBanner variant="error" message={serverError} onDismiss={() => setServerError('')} />
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField label="Email Address" required error={errors.email?.message}>
              <input
                type="email"
                autoComplete="email"
                placeholder="e.g. namefathername@meladrive.et"
                className={inputClass(Boolean(errors.email))}
                {...register('email')}
              />
            </FormField>

            <FormField label="Password" required error={errors.password?.message}>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`${inputClass(Boolean(errors.password))} pr-11`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A6A6A6] hover:text-white transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </FormField>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="inline-flex items-center gap-2 text-[#A6A6A6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded accent-[#00C853]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-semibold text-[#00C853] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00C853] px-4 py-3 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-60 transition shadow-[0_0_24px_rgba(0,200,83,0.25)] mt-2"
            >
              <LogIn className="w-4 h-4" />
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#A6A6A6]">
            Don&apos;t have a MelaDrive account?{' '}
            <Link to="/register" className="font-semibold text-[#00C853] hover:text-[#00E676]">
              Create an account
            </Link>
          </p>
        </div>
      </motion.div>

      <Modal open={forgotOpen} title="Password Reset Assistance" onClose={() => setForgotOpen(false)}>
        <div className="space-y-3 text-sm text-[#A6A6A6] leading-relaxed">
          <p>
            Self-service email password reset links require an external SMTP email provider, which
            is not yet configured on this server.
          </p>
          <p>
            To recover access to your MelaDrive account, please contact our administrator at{' '}
            <span className="text-white font-semibold">hello@meladrive.et</span> or call{' '}
            <span className="text-white font-semibold">+251 11 662 0190</span>.
          </p>
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114]"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
