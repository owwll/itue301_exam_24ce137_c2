import { cn } from '@/lib/utils';

/**
 * Subtle Aceternity-inspired hover highlight card tailored to the SwiftParcel palette.
 */
function HoverBorderCard({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'squircle relative rounded-[27px] border border-[#E2E4DC] bg-white shadow-sm transition-shadow duration-200 hover:shadow-[0_6px_16px_-4px_rgba(15,23,20,0.14)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { HoverBorderCard };
