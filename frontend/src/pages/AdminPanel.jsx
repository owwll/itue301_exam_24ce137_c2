import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  Package,
  PlusCircle,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import {
  createHub,
  fetchAllParcels,
  fetchHubs,
  fetchUsers,
  toggleHubOperational,
  updateUserRole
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

const STATUS_COLOUR_MAP = {
  booked: 'bg-blue-100 text-blue-800 border-blue-200',
  'in-transit': 'bg-orange-100 text-orange-800 border-orange-200',
  'out-for-delivery': 'bg-purple-100 text-purple-800 border-purple-200',
  delivered: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-gray-100 text-gray-700 border-gray-200'
};

function AdminPanel() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [hubName, setHubName] = useState('');
  const [hubCity, setHubCity] = useState('');
  const [hubPincode, setHubPincode] = useState('');
  const [hubTouched, setHubTouched] = useState({});
  const [creatingHub, setCreatingHub] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState(null);

  useEffect(() => {
    if (role !== 'admin') return;
    let active = true;

    const loadAdminData = async () => {
      setLoading(true);
      setError('');
      try {
        const [hubRes, parcelRes, userRes] = await Promise.all([
          fetchHubs(),
          fetchAllParcels(token),
          fetchUsers(token)
        ]);
        if (!active) return;
        setHubs(hubRes.hubs || []);
        setParcels(parcelRes.parcels || []);
        setUsers(userRes.users || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(err.message || 'Unable to load admin console data.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAdminData();
    return () => {
      active = false;
    };
  }, [role, token, logout, navigate]);

  if (role !== 'admin') {
    return <Navigate to="/my-parcels" replace />;
  }

  const markHubTouched = (field) => setHubTouched((prev) => ({ ...prev, [field]: true }));

  const hubNameError = hubName.trim().length < 2 ? 'Hub name must be at least 2 characters.' : '';
  const hubCityError = hubCity.trim().length < 2 ? 'City must be at least 2 characters.' : '';
  const hubPincodeError = !/^\d{6}$/.test(hubPincode)
    ? 'Pincode must be exactly 6 digits.'
    : '';
  const isHubFormValid = !hubNameError && !hubCityError && !hubPincodeError;

  const handleCreateHub = async (e) => {
    e.preventDefault();
    if (!isHubFormValid) return;

    setCreatingHub(true);
    try {
      const data = await createHub(
        {
          name: hubName.trim(),
          city: hubCity.trim(),
          pincode: hubPincode,
          isOperational: true
        },
        token
      );
      setHubs((prev) => [...prev, data.hub]);
      setHubName('');
      setHubCity('');
      setHubPincode('');
      setHubTouched({});
      toast.success(`Hub "${data.hub.name}" added`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      toast.error(err.message || 'Unable to create hub.');
    } finally {
      setCreatingHub(false);
    }
  };

  const handleToggleHub = async (hubId) => {
    setTogglingId(hubId);
    try {
      const data = await toggleHubOperational(hubId, token);
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      toast.success(
        `${data.hub.name} is now ${data.hub.isOperational ? 'operational' : 'offline'}`
      );
    } catch (err) {
      toast.error(err.message || 'Failed to update hub.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    setUpdatingUserId(userId);
    try {
      const data = await updateUserRole(userId, nextRole, token);
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      toast.success(`Updated ${data.user.name} to ${data.user.role}`);
    } catch (err) {
      toast.error(err.message || 'Failed to update user role.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="squircle flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#1CBC73] text-[#092216]">
          <LayoutDashboard className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A241F]">
            Admin Operations Console
          </h1>
          <p className="text-sm text-[#5C6660]">
            Manage regional hubs, user roles, and system-wide parcel activity.
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#14965B]" />
              Add Dispatch Hub
            </CardTitle>
            <CardDescription>Register a new regional hub in MongoDB Atlas.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateHub} className="space-y-3" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="hubName">Hub Name</Label>
                <Input
                  id="hubName"
                  value={hubName}
                  onChange={(e) => {
                    setHubName(e.target.value);
                    markHubTouched('name');
                  }}
                  onBlur={() => markHubTouched('name')}
                  placeholder="Rajkot Main Hub"
                  aria-invalid={Boolean(hubTouched.name && hubNameError)}
                />
                {hubTouched.name && hubNameError && (
                  <p className="text-xs text-red-600">{hubNameError}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="hubCity">City</Label>
                  <Input
                    id="hubCity"
                    value={hubCity}
                    onChange={(e) => {
                      setHubCity(e.target.value);
                      markHubTouched('city');
                    }}
                    onBlur={() => markHubTouched('city')}
                    placeholder="Rajkot"
                    aria-invalid={Boolean(hubTouched.city && hubCityError)}
                  />
                  {hubTouched.city && hubCityError && (
                    <p className="text-xs text-red-600">{hubCityError}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="hubPincode">Pincode</Label>
                  <Input
                    id="hubPincode"
                    inputMode="numeric"
                    value={hubPincode}
                    onChange={(e) => {
                      setHubPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                      markHubTouched('pincode');
                    }}
                    onBlur={() => markHubTouched('pincode')}
                    placeholder="360001"
                    maxLength={6}
                    aria-invalid={Boolean(hubTouched.pincode && hubPincodeError)}
                  />
                  {hubTouched.pincode && hubPincodeError && (
                    <p className="text-xs text-red-600">{hubPincodeError}</p>
                  )}
                </div>
              </div>
              <Button type="submit" disabled={creatingHub || !isHubFormValid} className="w-full">
                {creatingHub ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <PlusCircle className="h-4 w-4" />
                )}
                Add Hub
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit lg:col-span-7">
          <CardHeader>
            <CardTitle>Regional Hubs ({hubs.length})</CardTitle>
            <CardDescription>Enable or pause regional dispatch hubs.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <div className="divide-y divide-[#EEF0E9]">
                {hubs.map((hub) => (
                  <div
                    key={hub._id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#1A241F]">{hub.name}</p>
                      <p className="text-xs text-[#5C6660]">
                        {hub.city} · {hub.pincode}
                      </p>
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

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#14965B]" />
              User Accounts &amp; Roles ({users.length})
            </CardTitle>
            <CardDescription>Assign customer, agent, or admin access.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <div className="divide-y divide-[#EEF0E9]">
                {users.map((u) => (
                  <div
                    key={u._id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#1A241F]">{u.name}</p>
                      <p className="text-xs text-[#5C6660]">{u.email}</p>
                    </div>
                    <Select
                      aria-label={`Role for ${u.email}`}
                      value={u.role}
                      disabled={updatingUserId === u._id || u._id === customer?.id}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="w-32"
                    >
                      <option value="customer">customer</option>
                      <option value="agent">agent</option>
                      <option value="admin">admin</option>
                    </Select>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#14965B]" />
              All Shipments ({parcels.length})
            </CardTitle>
            <CardDescription>Read-only overview across all customers.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : parcels.length === 0 ? (
              <p className="text-sm text-[#5C6660]">No parcels recorded yet.</p>
            ) : (
              <div className="divide-y divide-[#EEF0E9]">
                {parcels.map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#1A241F]">
                        {p.trackingId}
                      </p>
                      <p className="text-xs text-[#5C6660]">
                        {p.customerId?.name || 'Customer'} · {p.originHubId?.city || 'Hub'} →{' '}
                        {p.destinationCity} · ₹{p.charge}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize',
                        STATUS_COLOUR_MAP[p.status] || 'bg-gray-100 text-gray-700 border-gray-200'
                      )}
                    >
                      {p.status}
                    </span>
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

export default AdminPanel;
