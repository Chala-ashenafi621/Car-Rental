export default function FormField({ label, error, required = false, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#A6A6A6] mb-1.5">
        {label}
        {required && <span className="text-[#00C853] ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
    </div>
  );
}

export const inputClass = (hasError) =>
  `w-full rounded-xl border bg-[#101114] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition ${
    hasError
      ? 'border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/20'
      : 'border-white/10 focus:border-[#00C853] focus:ring-[#00C853]/20'
  }`;
