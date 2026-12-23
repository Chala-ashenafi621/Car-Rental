import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-[#A6A6A6]">
      <Loader2 className="w-7 h-7 animate-spin text-[#00C853] mb-2.5" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
