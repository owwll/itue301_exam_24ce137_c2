import { cn } from '@/lib/utils';

/**
 * Subtle Aceternity-inspired hover highlight card tailored to the SwiftParcel palette.
 */
function HoverBorderCard({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'squircle group relative rounded-[27px] border border-[#E2E4DC] bg-white transition-all duration-200 hover:border-[#1CBC73]/60 hover:shadow-md',
        className
      )}
      {...props}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 rounded-t-[27px] bg-[#D5A34A] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
      {children}
    </div>
  );
}

export { HoverBorderCard };
