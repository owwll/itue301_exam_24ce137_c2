import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, PlusCircle, AlertCircle, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { cancelParcel, fetchMyParcels } from '@/services/api';
import ParcelCard from '@/components/ParcelCard';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;

    const loadParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchMyParcels(token);
        if (!active) return;
        setParcels(data.parcels || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    try {
      const data = await cancelParcel(trackingId, token);
      const updated = data.parcel;
      setParcels((prev) =>
        prev.map((item) => (item.trackingId === updated.trackingId ? { ...item, ...updated } : item))
      );
      toast.success(`Parcel ${trackingId} cancelled`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      toast.error(err.message || 'Could not cancel parcel.');
    }
  };

  // Client-side filter derived at render time; full array stays in state
  const filteredParcels =
    statusFilter === 'All' ? parcels : parcels.filter((p) => p.status === statusFilter);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A241F]">
            My Parcels
          </h1>
          <p className="mt-1 text-sm text-[#5C6660]">
            Track shipment status or cancel booked parcels prior to dispatch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#5C6660]" />
            <label htmlFor="statusFilter" className="sr-only">
              Filter by status
            </label>
            <Select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-48"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All statuses' : option}
                </option>
              ))}
            </Select>
          </div>

          <Link
            to="/book"
            className="squircle inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#1CBC73] px-4 text-sm font-semibold text-[#092216] shadow-sm hover:bg-[#169E60]"
          >
            <PlusCircle className="h-4 w-4" />
            Book Parcel
          </Link>
        </div>
      </div>

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading parcels">
          {[1, 2, 3].map((n) => (
            <div key={n} className="rounded-lg border border-[#E2E4DC] bg-white p-5 space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <Alert variant="destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="squircle rounded-[27px] border border-dashed border-[#D4D8CE] bg-white px-6 py-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[#5C6660]" />
          <h2 className="mt-3 font-display text-base font-semibold text-[#1A241F]">
            {parcels.length === 0 ? 'No parcels booked yet' : `No ${statusFilter} parcels`}
          </h2>
          <p className="mt-1 text-sm text-[#5C6660]">
            {parcels.length === 0
              ? 'Book your first shipment to generate a tracking ID.'
              : 'Select another status filter to view your remaining shipments.'}
          </p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default MyParcelsPage;
