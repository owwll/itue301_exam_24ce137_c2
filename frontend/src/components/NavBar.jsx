import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  ClipboardList,
  ShieldCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import SwiftParcelLogo from '@/components/SwiftParcelLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!token) return null;

  const homeRoute =
    role === 'agent' ? '/agent' : role === 'admin' ? '/admin' : '/my-parcels';

  const navItems =
    role === 'agent'
      ? [{ to: '/agent', label: 'Agent Panel', icon: ShieldCheck }]
      : role === 'admin'
        ? [{ to: '/admin', label: 'Admin Panel', icon: LayoutDashboard }]
        : [
            { to: '/book', label: 'Book Parcel', icon: PlusCircle },
            { to: '/my-parcels', label: 'My Parcels', icon: ClipboardList }
          ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E4DC] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            to={homeRoute}
            className="flex items-center gap-2.5 text-[#1A241F] transition-opacity hover:opacity-90"
          >
            <SwiftParcelLogo className="h-9 w-9" />
            <div className="leading-tight">
              <span className="font-display text-base font-bold tracking-tight text-[#1A241F]">
                SwiftParcel
              </span>
              <span className="block text-[11px] font-medium text-[#5C6660]">
                Courier Dispatch
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={cn(
                    'squircle inline-flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#1CBC73] font-semibold text-[#092216]'
                      : 'text-[#435049] hover:bg-[#F7F7F2] hover:text-[#14965B]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <div className="text-right">
            <p className="text-sm font-medium text-[#1A241F]">{customer?.name || 'User'}</p>
          </div>
          <Badge variant={role === 'customer' ? 'outline' : 'amber'} className="capitalize">
            {role}
          </Badge>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="squircle inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E2E4DC] text-[#14965B] md:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2E4DC] bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'squircle flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-medium',
                    active
                      ? 'bg-[#1CBC73] font-semibold text-[#092216]'
                      : 'text-[#435049] hover:bg-[#F7F7F2]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[#E2E4DC] pt-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-[#1A241F]">{customer?.name || 'User'}</span>
              <Badge variant={role === 'customer' ? 'outline' : 'amber'} className="capitalize">
                {role}
              </Badge>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}

export default NavBar;
