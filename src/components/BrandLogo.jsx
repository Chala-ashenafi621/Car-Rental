import { motion } from 'framer-motion';

export default function BrandLogo({ size = 'md', showTagline = false }) {
  const boxSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleClass =
    size === 'sm'
      ? 'text-sm tracking-[0.14em]'
      : size === 'lg'
      ? 'text-xl tracking-[0.18em]'
      : 'text-base tracking-[0.16em]';

  return (
    <span className="inline-flex items-center gap-3 select-none group">
      <motion.span
        whileHover={{ scale: 1.06 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        className={`relative ${boxSize} rounded-xl bg-[#00C853] p-[1.5px] shadow-[0_0_20px_rgba(0,200,83,0.3)] flex items-center justify-center`}
      >
        <span className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#101114]">
          {/* Modern automotive speed-road emblem with subtle Ethiopian highland chevron */}
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M4 17.5L9.5 6.5H14.5L20 17.5"
              stroke="#00C853"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8.5 14.5L12 9L15.5 14.5"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="17.5" r="1.4" fill="#00C853" />
          </svg>
        </span>
      </motion.span>
      <span className="flex flex-col leading-none">
        <span className={`font-display font-extrabold uppercase text-white ${titleClass}`}>
          MELA<span className="text-[#00C853]">DRIVE</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#A6A6A6]">
            Your Journey, Our Drive.
          </span>
        )}
      </span>
    </span>
  );
}
