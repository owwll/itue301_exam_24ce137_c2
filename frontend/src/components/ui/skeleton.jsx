import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }) {
  return <div className={cn('animate-pulse rounded-md bg-[#E6E8E0]', className)} {...props} />;
}

export { Skeleton };
