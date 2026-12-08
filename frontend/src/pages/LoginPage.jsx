import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ShieldCheck, Truck, MapPin, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { loginUser, registerUser } from '@/services/api';
import SwiftParcelLogo from '@/components/SwiftParcelLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import PasswordStrengthMeter, { evaluatePassword } from '@/components/ui/password-strength';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  if (token) {
    const target = role === 'agent' ? '/agent' : role === 'admin' ? '/admin' : '/my-parcels';
    return <Navigate to={target} replace />;
  }

  const markTouched = (field) => setTouched((prev) => ({ ...prev, [field]: true }));

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setServerError('');
    setTouched({});
  };

  // Real-time field validation
  const nameError =
    mode === 'register' && name.trim().length < 2
      ? 'Full name must be at least 2 characters.'
      : '';

  const emailError = !EMAIL_REGEX.test(email.trim())
    ? 'Enter a valid email address.'
    : '';

  const phoneError =
    mode === 'register' && !PHONE_REGEX.test(phone)
      ? 'Enter a valid 10-digit mobile number.'
      : '';

  const passwordEval = evaluatePassword(password);
  const passwordError =
    mode === 'register'
      ? !passwordEval.isStrong
        ? 'Use 8+ chars with uppercase, lowercase, number, and symbol.'
        : ''
      : password.length === 0
        ? 'Password is required.'
        : '';

  const isFormValid =
    mode === 'register'
      ? !nameError && !emailError && !phoneError && !passwordError
      : !emailError && !passwordError;

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(digitsOnly);
    markTouched('phone');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!isFormValid) return;

    setLoading(true);
    try {
      if (mode === 'register') {
        await registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: `+91${phone}`
        });
        toast.success('Account created. Sign in with your credentials.');
        setMode('login');
        setPassword('');
        setTouched({});
      } else {
        const data = await loginUser({ email: email.trim(), password });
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
      setServerError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F2] lg:grid lg:grid-cols-12">
      <aside className="flex flex-col justify-between border-b border-[#E2E4DC] bg-white px-6 py-10 text-[#1A241F] lg:col-span-5 lg:border-b-0 lg:border-r lg:px-12 lg:py-14">
        <div>
          <div className="flex items-center gap-3">
            <SwiftParcelLogo className="h-10 w-10 shadow-sm" />
            <div>
              <span className="font-display text-xl font-bold tracking-tight text-[#1A241F]">
                SwiftParcel
              </span>
              <span className="block text-xs font-medium text-[#5C6660]">
                Regional Courier Platform
              </span>
            </div>
          </div>

          <div className="mt-10 max-w-md">
            <h1 className="font-display text-2xl font-bold leading-snug text-[#1A241F] sm:text-3xl">
              Reliable parcel booking and live dispatch tracking.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5C6660]">
              Book shipments from operational regional hubs, calculate transparent charges upfront,
              and follow every stage from pickup to delivery.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-[#1A241F]">
            <li className="squircle flex items-center gap-3 rounded-[12px] border border-[#EEF0E9] bg-[#F7F7F2]/70 px-3.5 py-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-[#BC1C68]" />
              <span>Real-time hub availability before booking dispatch</span>
            </li>
            <li className="squircle flex items-center gap-3 rounded-[12px] border border-[#EEF0E9] bg-[#F7F7F2]/70 px-3.5 py-2.5">
              <Truck className="h-4 w-4 shrink-0 text-[#BC1C68]" />
              <span>Standard and Express service options with upfront pricing</span>
            </li>
            <li className="squircle flex items-center gap-3 rounded-[12px] border border-[#EEF0E9] bg-[#F7F7F2]/70 px-3.5 py-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#BC1C68]" />
              <span>Role-protected workflows for customers, delivery agents, and admins</span>
            </li>
          </ul>
        </div>

        <p className="mt-10 border-t border-[#EEF0E9] pt-5 text-xs font-medium text-[#5C6660]">
          SwiftParcel Operations · Gujarat Regional Network
        </p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <Card className="w-full max-w-md border-[#E2E4DC] bg-white shadow-sm">
          <CardHeader className="space-y-2 pb-4">
            <div className="squircle grid grid-cols-2 rounded-[10px] bg-[#F7F7F2] p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`squircle rounded-[8px] py-2 text-sm font-medium transition-colors ${
                  mode === 'login'
                    ? 'bg-white text-[#BC1C68] shadow-sm'
                    : 'text-[#5C6660] hover:text-[#1A241F]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`squircle rounded-[8px] py-2 text-sm font-medium transition-colors ${
                  mode === 'register'
                    ? 'bg-white text-[#BC1C68] shadow-sm'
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
            {serverError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      markTouched('name');
                    }}
                    onBlur={() => markTouched('name')}
                    placeholder="Aarav Patel"
                    autoComplete="name"
                    aria-invalid={Boolean(touched.name && nameError)}
                  />
                  {touched.name && nameError && (
                    <p className="text-xs text-red-600">{nameError}</p>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    markTouched('email');
                  }}
                  onBlur={() => markTouched('email')}
                  placeholder="name@example.com"
                  autoComplete="email"
                  aria-invalid={Boolean(touched.email && emailError)}
                />
                {touched.email && emailError && (
                  <p className="text-xs text-red-600">{emailError}</p>
                )}
              </div>

              {mode === 'register' && (
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="flex items-stretch">
                    <span className="squircle inline-flex items-center rounded-l-[10px] border border-r-0 border-[#D4D8CE] bg-[#F7F7F2] px-3 text-sm font-medium text-[#BC1C68] select-none">
                      +91
                    </span>
                    <Input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={handlePhoneChange}
                      onBlur={() => markTouched('phone')}
                      placeholder="9876543210"
                      autoComplete="tel-national"
                      maxLength={10}
                      className="rounded-l-none"
                      aria-invalid={Boolean(touched.phone && phoneError)}
                    />
                  </div>
                  {touched.phone && phoneError && (
                    <p className="text-xs text-red-600">{phoneError}</p>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      markTouched('password');
                    }}
                    onBlur={() => markTouched('password')}
                    placeholder="Enter your password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="pr-10"
                    aria-invalid={Boolean(touched.password && passwordError)}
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
                {touched.password && passwordError && (
                  <p className="text-xs text-red-600">{passwordError}</p>
                )}
                <PasswordStrengthMeter
                  password={password}
                  showChecklist={mode === 'register'}
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading || !isFormValid}>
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
