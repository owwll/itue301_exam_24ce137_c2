import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PackagePlus, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { bookParcel, fetchHubs } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [touched, setTouched] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      setHubsError('');
      try {
        const data = await fetchHubs();
        if (!active) return;
        const list = data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        if (!active) return;
        setHubsError(err.message || 'Unable to load dispatch hubs.');
      } finally {
        if (active) setHubsLoading(false);
      }
    };

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const markTouched = (field) => setTouched((prev) => ({ ...prev, [field]: true }));

  // Derived directly during render from controlled state (never stored in independent state)
  const numericWeight = Number(weightKg);
  const isWeightValid =
    weightKg !== '' &&
    Number.isFinite(numericWeight) &&
    numericWeight >= 0.1 &&
    numericWeight <= 30;
  const estimatedCharge =
    Number.isFinite(numericWeight) && numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const hubError = !originHubId
    ? 'Please select an operational origin hub.'
    : selectedHub && !selectedHub.isOperational
      ? 'Selected origin hub is currently offline.'
      : '';
  const cityError =
    destinationCity.trim().length < 2
      ? 'Enter a destination city (at least 2 characters).'
      : '';
  const weightError = !isWeightValid
    ? 'Weight must be between 0.1 kg and 30 kg.'
    : '';

  const isBookingValid = !hubError && !cityError && !weightError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedParcel(null);

    if (!isBookingValid) return;

    setSubmitting(true);
    try {
      const data = await bookParcel(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType
        },
        token
      );
      setBookedParcel(data.parcel);
      toast.success(`Parcel booked: ${data.parcel.trackingId}`);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
      setTouched({});
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setSubmitError(err.message || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A241F]">
          Book a Parcel
        </h1>
        <p className="mt-1 text-sm text-[#5C6660]">
          Select an operational origin hub, enter shipment details, and confirm your booking.
        </p>
      </div>

      {bookedParcel && (
        <Alert variant="success" className="squircle mb-6 rounded-[18px]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#14965B]" />
          <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
            <div>
              <AlertTitle>Shipment Booked Successfully</AlertTitle>
              <AlertDescription>
                Tracking ID:{' '}
                <span className="font-mono font-bold text-[#14965B]">{bookedParcel.trackingId}</span>{' '}
                · Final charge: <strong>₹{bookedParcel.charge}</strong>
              </AlertDescription>
            </div>
            <Link
              to="/my-parcels"
              className="squircle inline-flex items-center gap-1.5 rounded-[10px] bg-[#1CBC73] px-3 py-1.5 text-xs font-semibold text-[#092216] hover:bg-[#169E60]"
            >
              View My Parcels
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Shipment Details</CardTitle>
            <CardDescription>All charges are verified on the server upon booking.</CardDescription>
          </CardHeader>
          <CardContent>
            {hubsError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <AlertDescription>{hubsError}</AlertDescription>
              </Alert>
            )}

            {submitError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="originHub">Origin Hub</Label>
                {hubsLoading ? (
                  <Skeleton className="h-10 w-full" />
                ) : (
                  <Select
                    id="originHub"
                    value={originHubId}
                    onChange={(e) => {
                      setOriginHubId(e.target.value);
                      markTouched('originHub');
                    }}
                  >
                    <option value="">Select an origin hub</option>
                    {hubs.map((hub) => (
                      <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                        {hub.name} — {hub.city} ({hub.pincode})
                        {!hub.isOperational ? ' — Unavailable' : ''}
                      </option>
                    ))}
                  </Select>
                )}
                {touched.originHub && hubError && (
                  <p className="text-xs text-red-600">{hubError}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="destinationCity">Destination City</Label>
                <Input
                  id="destinationCity"
                  value={destinationCity}
                  onChange={(e) => {
                    setDestinationCity(e.target.value);
                    markTouched('destinationCity');
                  }}
                  onBlur={() => markTouched('destinationCity')}
                  placeholder="e.g. Mumbai"
                  aria-invalid={Boolean(touched.destinationCity && cityError)}
                />
                {touched.destinationCity && cityError && (
                  <p className="text-xs text-red-600">{cityError}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="weightKg">Weight (kg)</Label>
                  <Input
                    id="weightKg"
                    type="number"
                    min="0.1"
                    max="30"
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => {
                      setWeightKg(e.target.value);
                      markTouched('weightKg');
                    }}
                    onBlur={() => markTouched('weightKg')}
                    aria-invalid={Boolean(touched.weightKg && weightError)}
                  />
                  {touched.weightKg && weightError ? (
                    <p className="text-xs text-red-600">{weightError}</p>
                  ) : (
                    <p className="text-xs text-[#5C6660]">Allowed range: 0.1 – 30 kg</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="serviceType">Service Type</Label>
                  <Select
                    id="serviceType"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                  >
                    <option value="standard">Standard</option>
                    <option value="express">Express (1.5× priority)</option>
                  </Select>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={submitting || hubsLoading || !isBookingValid}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <PackagePlus className="h-4 w-4" />
                )}
                Confirm Booking
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit border-[#1CBC73]/30 bg-white lg:col-span-5">
          <CardHeader>
            <CardTitle>Live Booking Summary</CardTitle>
            <CardDescription>Tariff: ₹50 base + ₹20/kg (×1.5 for Express)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#5C6660]">Origin Hub</span>
              <span className="font-medium text-[#1A241F]">
                {selectedHub ? `${selectedHub.name} (${selectedHub.city})` : 'Not selected'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6660]">Destination</span>
              <span className="font-medium text-[#1A241F]">
                {destinationCity.trim() || '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6660]">Weight</span>
              <span className="font-medium text-[#1A241F]">
                {Number.isFinite(numericWeight) && numericWeight > 0 ? `${numericWeight} kg` : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6660]">Service</span>
              <span className="font-medium capitalize text-[#1A241F]">{serviceType}</span>
            </div>

            <div className="squircle mt-3 rounded-[10px] border border-[#D5A34A]/50 bg-[#FBF5E8] p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-[#8F6518]">
                Tariff Estimate
              </p>
              <p className="mt-1 font-display text-xl font-bold text-[#0B2418]">
                Estimated charge: ₹{estimatedCharge}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default BookParcelPage;
