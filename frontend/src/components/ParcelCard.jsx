import { MapPin, Scale, IndianRupee, Truck, Zap, XCircle } from 'lucide-react';
import { HoverBorderCard } from '@/components/ui/hover-border-card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const STATUS_COLOUR_MAP = {
  booked: 'bg-blue-100 text-blue-800 border-blue-200',
  'in-transit': 'bg-orange-100 text-orange-800 border-orange-200',
  'out-for-delivery': 'bg-purple-100 text-purple-800 border-purple-200',
  delivered: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-gray-100 text-gray-700 border-gray-200'
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  const statusStyle = STATUS_COLOUR_MAP[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  const isExpress = serviceType === 'express';
  const isBooked = status === 'booked';

  return (
    <HoverBorderCard className="flex flex-col p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EEF0E9] pb-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6660]">
            Tracking ID
          </p>
          <p className="mt-0.5 truncate font-mono text-sm font-semibold text-[#1A241F]">
            {trackingId}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isExpress && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#BC1C68]/35 bg-[#FDF2F7] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#BC1C68]">
              <Zap className="h-3 w-3" />
              EXPRESS
            </span>
          )}
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize',
              statusStyle
            )}
          >
            {status}
          </span>
        </div>
      </div>

      <div
        className={cn(
          'grid flex-1 grid-cols-2 gap-2.5 text-sm',
          isBooked ? 'pt-3.5' : 'content-center py-3.5'
        )}
      >
        <div className="squircle flex min-w-0 items-start gap-2 rounded-[10px] border border-[#EEF0E9] bg-[#F7F7F2]/70 px-3 py-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#BC1C68]" />
          <div className="min-w-0">
            <p className="text-[11px] text-[#5C6660]">Destination</p>
            <p className="truncate font-medium text-[#1A241F]">{destinationCity}</p>
          </div>
        </div>

        <div className="squircle flex min-w-0 items-start gap-2 rounded-[10px] border border-[#EEF0E9] bg-[#F7F7F2]/70 px-3 py-2">
          <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[#BC1C68]" />
          <div className="min-w-0">
            <p className="text-[11px] text-[#5C6660]">Weight</p>
            <p className="truncate font-medium text-[#1A241F]">{weightKg} kg</p>
          </div>
        </div>

        <div className="squircle flex min-w-0 items-start gap-2 rounded-[10px] border border-[#EEF0E9] bg-[#F7F7F2]/70 px-3 py-2">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#BC1C68]" />
          <div className="min-w-0">
            <p className="text-[11px] text-[#5C6660]">Service Type</p>
            <p className="truncate font-medium capitalize text-[#1A241F]">{serviceType}</p>
          </div>
        </div>

        <div className="squircle flex min-w-0 items-start gap-2 rounded-[10px] border border-[#EEF0E9] bg-[#F7F7F2]/70 px-3 py-2">
          <IndianRupee className="mt-0.5 h-4 w-4 shrink-0 text-[#BC1C68]" />
          <div className="min-w-0">
            <p className="text-[11px] text-[#5C6660]">Charge</p>
            <p className="truncate font-semibold text-[#BC1C68]">₹{charge}</p>
          </div>
        </div>
      </div>

      {isBooked && (
        <div className="mt-3.5 border-t border-[#EEF0E9] pt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCancel && onCancel(trackingId)}
            className="w-full border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel
          </Button>
        </div>
      )}
    </HoverBorderCard>
  );
}

export default ParcelCard;
