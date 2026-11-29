import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Clock,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  UserPlus,
  Zap,
  CheckCircle2,
  Lock,
  ChevronRight,
  Info
} from 'lucide-react';

export const GuestXPGuidePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header Badge */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <Clock className="w-4 h-4" /> Guest Mode Information
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-amber-200 bg-clip-text text-transparent">
            Understanding Your Guest Pass & XP
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm leading-relaxed">
            Welcome to Hastivo! You are currently exploring in anonymous Guest Mode. Here is how your temporary pass and XP stripes work.
          </p>
        </div>

        {/* Current Guest Status Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-950/20 via-slate-900 to-slate-900 border border-amber-500/30 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> 30-Day Temporary Access
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-black text-white">{user?.xp || 0}</span>
                <span className="text-sm text-slate-400">/ 50 Max Guest XP</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02]"
            >
              <UserPlus className="w-4 h-4" />
              Upgrade to Free Member (+10 or 20 XP)
            </button>
          </div>

          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-cyan-500 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, ((user?.xp || 0) / 50) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Current Guest XP: {user?.xp || 0}</span>
              <span>Guest Ceiling: 50 XP (Level capped)</span>
            </div>
          </div>
        </div>

        {/* Guest Rules & Limitations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
              <Clock className="w-4 h-4" /> 30-Day Expiration Period
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Guest profiles are stored locally in your browser cache. After 30 days of inactivity, the session resets. Upgrading to a registered account preserves all your history forever.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5 text-rose-400 font-bold text-sm">
              <ShieldAlert className="w-4 h-4" /> 50 XP Ceiling Limitation
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Guests can earn up to 50 XP by trying out basic lessons. However, advanced features like the <strong>AI Sign Orb (150 XP)</strong> and <strong>₹100 Spatial HUD</strong> require a registered account.
            </p>
          </div>
        </div>

        {/* Feature Comparison */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> Guest Mode vs. Registered Member
          </h3>

          <div className="divide-y divide-slate-800 text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-300">Basic 3D Sign Translation</span>
              <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Both (at 20 XP)
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-300">Camera Gesture Recognition</span>
              <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Both (at 40 XP)
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-300">Max XP Accumulation</span>
              <div className="flex items-center gap-3">
                <span className="text-amber-400 font-mono">Guest: 50 XP</span>
                <span className="text-cyan-400 font-mono">Member: Unlimited</span>
              </div>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-300">AI Sign Orb Companion (150 XP)</span>
              <div className="flex items-center gap-3">
                <span className="text-rose-400 font-semibold flex items-center gap-1"><Lock className="w-3 h-3" /> Locked</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Available</span>
              </div>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-300">Spatial Translation Desktop HUD</span>
              <div className="flex items-center gap-3">
                <span className="text-rose-400 font-semibold flex items-center gap-1"><Lock className="w-3 h-3" /> Unavailable</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> ₹100 Unlockable</span>
              </div>
            </div>
          </div>
        </div>

        {/* Easy Upgrade CTA Box */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/60 via-slate-900 to-blue-950/60 border border-cyan-500/40 text-center space-y-4">
          <h3 className="text-lg font-bold text-white">Ready to Keep Your Progress?</h3>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
            Create your account in under 30 seconds. Registering with email gives you <strong>10 XP</strong>, and linking with Google immediately awards the full <strong>20 XP</strong>!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition"
            >
              Create Permanent Account <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition"
            >
              Continue as Guest
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
export default GuestXPGuidePage;
