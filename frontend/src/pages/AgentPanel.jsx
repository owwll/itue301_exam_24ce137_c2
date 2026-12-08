import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  Building2,
  Loader2,
  AlertCircle,
  Search,
  Package
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import {
  advanceParcelStatus,
  fetchAllParcels,
  fetchHubs,
  toggleHubOperational
} from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered'
};

const STATUS_COLOUR_MAP = {
  booked: 'bg-blue-100 text-blue-800 border-blue-200',
  'in-transit': 'bg-orange-100 text-orange-800 border-orange-200',
  'out-for-delivery': 'bg-purple-100 text-purple-800 border-purple-200',
  delivered: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-gray-100 text-gray-700 border-gray-200'
};

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const [parcels, setParcels] = useState([]);
  const [parcelsLoading, setParcelsLoading] = useState(true);
  const [parcelsError, setParcelsError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [advancingId, setAdvancingId] = useState(null);

  const [trackingIdInput, setTrackingIdInput] = useState('');
  const [trackingTouched, setTrackingTouched] = useState(false);
  const [updatingManual, setUpdatingManual] = useState(false);
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;
    let active = true;

    const loadAgentData = async () => {
      setHubsLoading(true);
      setParcelsLoading(true);
      setParcelsError('');

      try {
        const [hubRes, parcelRes] = await Promise.all([fetchHubs(), fetchAllParcels(token)]);
        if (!active) return;
        setHubs(hubRes.hubs || []);
        setParcels(parcelRes.parcels || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setParcelsError(err.message || 'Unable to load dispatch queue.');
      } finally {
        if (active) {
          setHubsLoading(false);
          setParcelsLoading(false);
        }
      }
    };

    loadAgentData();
    return () => {
      active = false;
    };
  }, [role, token, logout, navigate]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleToggleHub = async (hubId) => {
    setTogglingId(hubId);
    try {
      const data = await toggleHubOperational(hubId, token);
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      toast.success(
        `${data.hub.name} is now ${data.hub.isOperational ? 'operational' : 'offline'}`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      toast.error(err.message || 'Failed to update hub.');
    } finally {
      setTogglingId(null);
    }
  };

  const applyParcelUpdate = (updatedParcel) => {
    setParcels((prev) =>
      prev.map((item) =>
        item._id === updatedParcel._id || item.trackingId === updatedParcel.trackingId
          ? { ...item, status: updatedParcel.status }
          : item
      )
    );
  };

  const handleAdvanceRow = async (parcel) => {
    const nextStatus = NEXT_STATUS_MAP[parcel.status];
    if (!nextStatus) return;

    setAdvancingId(parcel._id);
    try {
      const data = await advanceParcelStatus(parcel._id, token, nextStatus);
      applyParcelUpdate(data.parcel);
      toast.success(`${data.parcel.trackingId} moved to ${data.parcel.status}`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      toast.error(err.message || 'Unable to update parcel status.');
    } finally {
      setAdvancingId(null);
    }
  };

  const trimmedTracking = trackingIdInput.trim();
  const trackingFieldError =
    trimmedTracking.length < 4 ? 'Enter a valid tracking ID or parcel ObjectId.' : '';
  const isManualValid = !trackingFieldError;

  const handleManualAdvance = async (e) => {
    e.preventDefault();
    setStatusError('');

    if (!isManualValid) return;

    setUpdatingManual(true);
    try {
      const data = await advanceParcelStatus(trimmedTracking, token);
      applyParcelUpdate(data.parcel);
      toast.success(`Parcel ${data.parcel.trackingId} moved to ${data.parcel.status}`);
      setTrackingIdInput('');
      setTrackingTouched(false);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setStatusError(err.message || 'Unable to update parcel status.');
    } finally {
      setUpdatingManual(false);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredParcels = parcels.filter((p) => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesSearch =
      !normalizedQuery ||
      p.trackingId?.toLowerCase().includes(normalizedQuery) ||
      p.destinationCity?.toLowerCase().includes(normalizedQuery) ||
      p.customerId?.name?.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesSearch;
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="squircle flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#1CBC73] text-[#092216]">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A241F]">
            Agent Operations Panel
          </h1>
          <p className="text-sm text-[#5C6660]">
            Manage the dispatch parcel queue, advance delivery stages, and toggle regional hubs.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-5">
          <CardHeader>
            <CardTitle>Quick Status Update</CardTitle>
            <CardDescription>
              Forward-only progression: booked → in-transit → out-for-delivery → delivered.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusError && (
              <Alert variant="destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <AlertDescription>{statusError}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleManualAdvance} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="trackingIdInput">Parcel Tracking ID or ID</Label>
                <Input
                  id="trackingIdInput"
                  value={trackingIdInput}
                  onChange={(e) => {
                    setTrackingIdInput(e.target.value);
                    setTrackingTouched(true);
                  }}
                  onBlur={() => setTrackingTouched(true)}
                  placeholder="e.g. SP1796717521755308"
                  aria-invalid={Boolean(trackingTouched && trackingFieldError)}
                />
                {trackingTouched && trackingFieldError && (
                  <p className="text-xs text-red-600">{trackingFieldError}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={updatingManual || !isManualValid}
                className="w-full"
              >
                {updatingManual ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                Advance to Next Status
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit lg:col-span-7">
          <CardHeader>
            <CardTitle>Regional Hub Operations</CardTitle>
            <CardDescription>
              Toggle hub operational state to control new parcel bookings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {hubsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : hubs.length === 0 ? (
              <p className="text-sm text-[#5C6660]">No hubs found in database.</p>
            ) : (
              <div className="divide-y divide-[#EEF0E9]">
                {hubs.map((hub) => (
                  <div
                    key={hub._id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start gap-2.5">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14965B]" />
                      <div>
                        <p className="text-sm font-medium text-[#1A241F]">{hub.name}</p>
                        <p className="text-xs text-[#5C6660]">
                          {hub.city} · {hub.pincode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge variant={hub.isOperational ? 'default' : 'outline'}>
                        {hub.isOperational ? 'Operational' : 'Offline'}
                      </Badge>
                      <Switch
                        checked={Boolean(hub.isOperational)}
                        disabled={togglingId === hub._id}
                        onCheckedChange={() => handleToggleHub(hub._id)}
                        aria-label={`Toggle ${hub.name} operational status`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>All Parcels Dispatch Queue</CardTitle>
            <CardDescription>
              Inspect customer shipments and advance active parcels to their next delivery stage.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6660]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, city, customer..."
                className="w-56 pl-9"
              />
            </div>

            <Select
              aria-label="Filter queue by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-44"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All statuses' : opt}
                </option>
              ))}
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {parcelsLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : parcelsError ? (
            <Alert variant="destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <AlertDescription>{parcelsError}</AlertDescription>
            </Alert>
          ) : filteredParcels.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4D8CE] py-10 text-center">
              <Package className="mx-auto h-8 w-8 text-[#5C6660]" />
              <p className="mt-2 text-sm font-medium text-[#1A241F]">
                No parcels match the current filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E4DC] text-xs uppercase tracking-wider text-[#5C6660]">
                    <th className="py-3 pr-4">Tracking ID</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Route</th>
                    <th className="py-3 pr-4">Weight / Service</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0E9]">
                  {filteredParcels.map((parcel) => {
                    const nextStatus = NEXT_STATUS_MAP[parcel.status];
                    const statusStyle =
                      STATUS_COLOUR_MAP[parcel.status] ||
                      'bg-gray-100 text-gray-700 border-gray-200';
                    return (
                      <tr key={parcel._id} className="align-middle">
                        <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#1A241F]">
                          {parcel.trackingId}
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-[#1A241F]">
                            {parcel.customerId?.name || 'Customer'}
                          </p>
                          <p className="text-xs text-[#5C6660]">{parcel.customerId?.email || ''}</p>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="text-[#1A241F]">
                            {parcel.originHubId?.city || 'Hub'} → {parcel.destinationCity}
                          </p>
                          <p className="text-xs text-[#5C6660]">{parcel.originHubId?.name || ''}</p>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="text-[#1A241F]">{parcel.weightKg} kg</span>
                          <span className="ml-2 text-xs capitalize text-[#5C6660]">
                            ({parcel.serviceType})
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize',
                              statusStyle
                            )}
                          >
                            {parcel.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {nextStatus ? (
                            <Button
                              size="sm"
                              disabled={advancingId === parcel._id}
                              onClick={() => handleAdvanceRow(parcel)}
                            >
                              {advancingId === parcel._id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <ArrowRight className="h-3.5 w-3.5" />
                              )}
                              Move to {nextStatus}
                            </Button>
                          ) : (
                            <span className="text-xs text-[#5C6660]">Terminal state</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default AgentPanel;
