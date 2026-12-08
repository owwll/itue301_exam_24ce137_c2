import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Building2, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { advanceParcelStatus, fetchHubs, toggleHubOperational } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';

function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const [trackingIdInput, setTrackingIdInput] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [lastUpdatedParcel, setLastUpdatedParcel] = useState(null);

  useEffect(() => {
    if (role !== 'agent') return;
    let active = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      try {
        const data = await fetchHubs();
        if (active) setHubs(data.hubs || []);
      } catch (err) {
        toast.error(err.message || 'Unable to load hubs.');
      } finally {
        if (active) setHubsLoading(false);
      }
    };

    loadHubs();
    return () => {
      active = false;
    };
  }, [role]);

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

  const handleAdvanceStatus = async (e) => {
    e.preventDefault();
    setStatusError('');
    setLastUpdatedParcel(null);

    const id = trackingIdInput.trim();
    if (!id) {
      setStatusError('Enter a parcel tracking ID or ObjectId.');
      return;
    }

    setUpdatingStatus(true);
    try {
      const data = await advanceParcelStatus(id, token);
      setLastUpdatedParcel(data.parcel);
      toast.success(`Parcel ${data.parcel.trackingId} moved to ${data.parcel.status}`);
      setTrackingIdInput('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setStatusError(err.message || 'Unable to update parcel status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#253D32] text-[#D5A34A]">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A241F]">
            Agent Operations Panel
          </h1>
          <p className="text-sm text-[#5C6660]">
            Advance shipment status updates and manage regional hub availability.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Parcel Status Updates</CardTitle>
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

            <form onSubmit={handleAdvanceStatus} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="trackingIdInput">Parcel Tracking ID or ID</Label>
                <Input
                  id="trackingIdInput"
                  value={trackingIdInput}
                  onChange={(e) => setTrackingIdInput(e.target.value)}
                  placeholder="e.g. SP1796717521755308"
                />
              </div>

              <Button type="submit" disabled={updatingStatus} className="w-full">
                {updatingStatus ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                Advance to Next Status
              </Button>
            </form>

            {lastUpdatedParcel && (
              <div className="rounded-md border border-[#253D32]/20 bg-[#EFF5F1] p-3 text-sm text-[#1B2E25]">
                Updated <span className="font-mono font-semibold">{lastUpdatedParcel.trackingId}</span>{' '}
                to <strong className="capitalize">{lastUpdatedParcel.status}</strong>.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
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
                  <div key={hub._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-2.5">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#253D32]" />
                      <div>
                        <p className="text-sm font-medium text-[#1A241F]">{hub.name}</p>
                        <p className="text-xs text-[#5C6660]">
                          {hub.city} · {hub.pincode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Badge variant={hub.isOperational ? 'default' : 'outline'}>
                        {hub.isOperational ? 'Operational' : 'Offline'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={togglingId === hub._id}
                        onClick={() => handleToggleHub(hub._id)}
                      >
                        {togglingId === hub._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          'Toggle'
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default AgentPanel;
