import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { RippleButton } from '../animations/LiquidEffects';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Authentication failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen fluid-gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-ivory text-obsidian p-8 sm:p-10 shadow-luxury border border-gold/35">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-grotesk uppercase tracking-[0.16em] text-forest hover:text-gold mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Website
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-2xl bg-forest text-gold flex items-center justify-center shadow-md">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-grotesk font-bold text-xl tracking-[0.08em] text-obsidian">
              LAXMI MOTORS
            </h1>
            <p className="text-xs font-grotesk uppercase tracking-[0.18em] text-racing">
              Owner Admin Portal
            </p>
          </div>
        </div>

        <p className="text-sm text-obsidian/65 mb-6">
          Sign in with your administrator credentials configured in the server environment to manage products, pricing, gallery, and enquiries.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-grotesk uppercase tracking-[0.16em] text-forest mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              className="w-full rounded-xl border border-forest/20 bg-white px-4 py-3 text-sm focus:outline-none focus:border-racing focus:ring-2 focus:ring-racing/15"
            />
          </div>

          <div>
            <label className="block text-xs font-grotesk uppercase tracking-[0.16em] text-forest mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-forest/20 bg-white px-4 py-3 text-sm focus:outline-none focus:border-racing focus:ring-2 focus:ring-racing/15"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-balmerol/10 border border-balmerol/30 px-4 py-2.5 text-xs text-balmerol font-medium">
              {error}
            </div>
          )}

          <RippleButton type="submit" disabled={submitting} variant="forest" className="w-full py-3.5 mt-2">
            <Lock className="h-4 w-4" />
            {submitting ? 'Signing In...' : 'Sign In Securely'}
          </RippleButton>
        </form>
      </div>
    </div>
  );
}
