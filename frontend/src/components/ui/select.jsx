import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const Select = React.forwardRef(({ className, children, ...props }, ref) => (
  <div className={cn('relative w-full', className)}>
    <select
      ref={ref}
      className="flex h-10 w-full appearance-none rounded-md border border-[#D4D8CE] bg-white pl-3 pr-9 py-2 text-sm text-[#1A241F] transition-colors hover:border-[#253D32]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#253D32] focus-visible:border-[#253D32] disabled:cursor-not-allowed disabled:bg-[#F7F7F2] disabled:opacity-60"
      {...props}
    >
      {children}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6660]" />
  </div>
));
Select.displayName = 'Select';

export { Select };
