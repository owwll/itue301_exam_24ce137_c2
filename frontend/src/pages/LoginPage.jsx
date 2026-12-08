import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Package, Eye, EyeOff, Loader2, ShieldCheck, Truck, MapPin, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { loginUser, registerUser } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';

function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    const target = role === 'agent' ? '/agent' : role === 'admin' ? '/admin' : '/my-parcels';
    return <Navigate to={target} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await registerUser({
          name: name.trim(),
          email: trimmedEmail,
          password,
          phone: phone.trim() || undefined
        });
        toast.success('Account created. Sign in with your credentials.');
        setMode('login');
        setPassword('');
      } else {
        const data = await loginUser({ email: trimmedEmail, password });
        login(data.customer, data.token);
        toast.success(`Signed in as ${data.customer.name}`);
        const target =
          data.customer.role === 'agent'
            ? '/agent'
            : data.customer.role === 'admin'
              ? '/admin'
              : '/my-parcels';
        navigate(target);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F2] lg:grid lg:grid-cols-12">
      <aside className="flex flex-col justify-between bg-[#253D32] px-6 py-10 text-white lg:col-span-5 lg:px-12 lg:py-14">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#D5A34A] text-[#1A241F]">
              <Package className="h-5 w-5" />
            </span>
            <div>
              <span className="font-display text-xl font-bold tracking-tight">SwiftParcel</span>
              <span className="block text-xs text-white/75">Regional Courier Platform</span>
            </div>
          </div>

          <div className="mt-12 max-w-md">
            <h1 className="font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
              Reliable parcel booking and live dispatch tracking.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Book shipments from operational regional hubs, calculate transparent charges upfront,
              and follow every stage from pickup to delivery.
            </p>
          </div>

          <ul className="mt-10 space-y-4 text-sm text-white/90">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D5A34A]" />
              <span>Real-time hub availability before booking dispatch</span>
            </li>
            <li className="flex items-start gap-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#D5A34A]" />
              <span>Standard and Express service options with upfront pricing</span>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D5A34A]" />
              <span>Role-protected workflows for customers and delivery agents</span>
            </li>
          </ul>
        </div>

        <p className="mt-10 border-t border-white/15 pt-6 text-xs text-white/65">
          SwiftParcel Operations · Gujarat Regional Network
        </p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <Card className="w-full max-w-md border-[#E2E4DC] bg-white shadow-sm">
          <CardHeader className="space-y-2 pb-4">
            <div className="grid grid-cols-2 rounded-md bg-[#F7F7F2] p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-sm py-2 text-sm font-medium transition-colors ${
                  mode === 'login'
                    ? 'bg-white text-[#253D32] shadow-sm'
                    : 'text-[#5C6660] hover:text-[#1A241F]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-sm py-2 text-sm font-medium transition-colors ${
                  mode === 'register'
                    ? 'bg-white text-[#253D32] shadow-sm'
                    : 'text-[#5C6660] hover:text-[#1A241F]'
                }`}
              >
                Register
              </button>
            </div>
            <CardTitle className="pt-2">
              {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create a customer account'}
            </CardTitle>
            <CardDescription>
              {mode === 'login'
                ? 'Enter your registered email and password to continue.'
                : 'Register to book parcels and track dispatch status.'}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Patel"
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              {mode === 'register' && (
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    autoComplete="tel"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#5C6660] hover:text-[#1A241F]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default LoginPage;
