import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { HERO_MEDIA } from '@/src/data/seedData';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { supabase } from '@/src/lib/supabase';
export function LoginPage() {
  const { loginDemoUser } = useTripFlex();
  const navigate = useNavigate();
  const [email, setEmail] = useState('aarav.sharma@tripflex.demo');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    setError(error.message);
    return;
  }

  const user = data.user;

  const name =
    user.user_metadata?.full_name ||
    email.split('@')[0].replace(/[._-]/g, ' ');

  loginDemoUser(name, user.email || email);
  navigate('/trips');
};
    
  const handleQuickDemo = () => {
    loginDemoUser('Aarav Sharma', 'aarav.sharma@tripflex.demo');
    navigate('/trips');
  };

  return (
    <SiteLayout>
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#173D32]/12 bg-white shadow-sm">
          {/* Left Editorial Visual */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[540px] bg-[#173D32]">
            <DestinationVisual
              src={HERO_MEDIA.varkala}
              alt="Varkala coastline at sunset"
              className="w-full h-full opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#173D32]/90 via-[#173D32]/30 to-transparent p-8 flex flex-col justify-end text-[#F8F7F2]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E9DDC8] mb-2">
                TripFlex Workspace
              </p>
              <h2 className="font-serif text-3xl leading-snug">
                Pick up right where your crew left off.
              </h2>
              <p className="mt-2 text-sm text-[#F8F7F2]/80">
                Access your shared itineraries, Zero Bundles cart, TripSnap albums, and future Time Capsules.
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-[#F8F7F2]">
            <div className="mb-8">
              <BrandLogo variant="full-light" className="h-12 w-auto mb-6" />
              <h1 className="font-serif text-3xl text-[#173D32]">Sign in to TripFlex</h1>
              <p className="mt-1.5 text-sm text-[#202824]/70">
                Demo authentication stored locally—ready for Supabase Auth integration.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#173D32]/20 text-sm focus:outline-none focus:border-[#287A5A]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#173D32]/20 text-sm focus:outline-none focus:border-[#287A5A]"
                />
              </div>

              {error && <p className="text-xs font-medium text-[#E06D53]">{error}</p>}

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-sm font-semibold transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-[#202824]/50">
              <span className="h-px flex-1 bg-[#173D32]/12" />
              <span>or</span>
              <span className="h-px flex-1 bg-[#173D32]/12" />
            </div>

            <button
              type="button"
              onClick={handleQuickDemo}
              className="w-full py-3 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-[#F8F7F2] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Instant Demo Login (Aarav Sharma)</span>
            </button>

            <p className="mt-6 text-center text-sm text-[#202824]/75">
              New to TripFlex?{' '}
              <Link to="/signup" className="font-semibold text-[#287A5A] hover:text-[#173D32]">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
export function SignupPage() {
  const { loginDemoUser } = useTripFlex();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');

  if (name.trim().length < 2) {
    setError('Please enter your full name.');
    return;
  }

  if (password.length < 6) {
    setError('Password must be at least 6 characters.');
    return;
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name.trim(),
      },
    },
  });

  if (error) {
    setError(error.message);
    return;
  }

  if (!data.session) {
    setError('Account created. Please check your email to continue.');
    return;
  }

  loginDemoUser(name.trim(), email);
  navigate('/trips');
};
  return (
    <SiteLayout>
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#173D32]/12 bg-white shadow-sm">
          {/* Left Visual */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[540px] bg-[#173D32]">
            <DestinationVisual
              src={HERO_MEDIA.munnar}
              alt="Munnar misty tea hills"
              className="w-full h-full opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#173D32]/90 via-[#173D32]/30 to-transparent p-8 flex flex-col justify-end text-[#F8F7F2]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E9DDC8] mb-2">
                Discover · Plan · Experience · Remember
              </p>
              <h2 className="font-serif text-3xl leading-snug">
                Travel without rigid packages.
              </h2>
              <p className="mt-2 text-sm text-[#F8F7F2]/80">
                Create your traveler workspace in seconds and invite your friends with one demo code.
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-[#F8F7F2]">
            <div className="mb-8">
              <BrandLogo variant="full-light" className="h-12 w-auto mb-6" />
              <h1 className="font-serif text-3xl text-[#173D32]">Create your account</h1>
              <p className="mt-1.5 text-sm text-[#202824]/70">
                Sets up your demo traveler profile locally in your browser.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="signup-name" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  placeholder="e.g., Sneha Reddy"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#173D32]/20 text-sm focus:outline-none focus:border-[#287A5A]"
                />
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  placeholder="sneha@university.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#173D32]/20 text-sm focus:outline-none focus:border-[#287A5A]"
                />
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  placeholder="Create a demo password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#173D32]/20 text-sm focus:outline-none focus:border-[#287A5A]"
                />
              </div>

              {error && <p className="text-xs font-medium text-[#E06D53]">{error}</p>}

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-[#F8F7F2] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Create Demo Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#202824]/75">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#287A5A] hover:text-[#173D32]">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
