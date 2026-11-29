import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Zap,
  Award,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldCheck,
  Globe2,
  Flame,
  Camera,
  Bot,
  MessageSquare,
  HelpCircle,
  ExternalLink
} from 'lucide-react';

export const XPTutorialPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, linkGoogleAccount } = useAuth();

  const milestones = [
    {
      xp: 10,
      title: 'Member Welcome Tier',
      description: 'Your starting stripe upon filling your profile and credentials.',
      unlocked: (user?.xp || 0) >= 10,
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
      features: ['Personalized Profile', 'Basic Sign Dictionary', 'Save Favorites'],
    },
    {
      xp: 20,
      title: 'Full 3D Sign Translation',
      description: 'Unlocked immediately by linking your Google account or completing initial learning drills.',
      unlocked: (user?.xp || 0) >= 20,
      icon: <Globe2 className="w-5 h-5 text-cyan-400" />,
      features: ['Text-to-3D Sign Avatar', 'Speed & Pitch adjustment', 'Full Indian Sign Language library'],
    },
    {
      xp: 40,
      title: 'Camera Sign-to-Text Recognition',
      description: 'Translate your real-time webcam signs into live text and voice.',
      unlocked: (user?.xp || 0) >= 40,
      icon: <Camera className="w-5 h-5 text-purple-400" />,
      features: ['Live Webcam Detection', 'Hand & Pose Tracking', 'Speech Synthesis Output'],
    },
    {
      xp: 60,
      title: 'Live 2-Way Conversation Studio',
      description: 'Break dialogue barriers with real-time bidirectional deaf-hearing translation.',
      unlocked: (user?.xp || 0) >= 60,
      icon: <MessageSquare className="w-5 h-5 text-amber-400" />,
      features: ['Dual-screen Split View', 'Audio-to-Sign + Sign-to-Speech', 'Transcript export'],
    },
    {
      xp: 150,
      title: 'Intelligent AI Sign Orb Assistant',
      description: 'Smart conversational companion with contextual sign generation and comprehension.',
      unlocked: (user?.xp || 0) >= 150,
      icon: <Bot className="w-5 h-5 text-rose-400" />,
      features: ['Interactive Sign Q&A', 'Contextual Sentence Suggestions', 'Deep Grammar Corrector'],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Header Banner */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> Hastivo Credit Stripes (XP) Guide
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            How XP Unlocks Your Translation Powers
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Hastivo uses an energy-based Credit Stripe (XP) system instead of expensive subscriptions. 
            Earn XP effortlessly by completing your profile, practicing daily, and contributing to the community.
          </p>
        </div>

        {/* Current User Status Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800/80 border border-slate-700/80 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Your Balance</span>
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <span className="text-4xl font-black text-cyan-400">{user?.xp || 0}</span>
              <span className="text-lg text-slate-300 font-medium">Credit Stripes (XP)</span>
            </div>
            <p className="text-xs text-slate-400">
              Account status: <span className="text-emerald-400 font-semibold">{user?.role === 'guest' ? '30-Day Guest' : 'Registered Member'}</span>
            </p>
          </div>

          {!user?.googleLinked && user?.role !== 'guest' && (
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <button
                onClick={linkGoogleAccount}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20 transition-all hover:scale-[1.02]"
              >
                <Zap className="w-4 h-4 fill-current" />
                Link Google Account (+10 XP)
              </button>
            </div>
          )}
        </div>

        {/* Tier Accumulation Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold">
                10
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Standard Email Registration</h3>
                <p className="text-xs text-slate-400">Basic credential verification</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              When you first create your account with your username, email, and password, you receive an initial starter stripe of <strong>10 XP</strong>. This grants access to your profile dashboard and dictionary lookups.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-cyan-950/40 to-slate-900/60 border border-cyan-500/30 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-bold">
                20
              </div>
              <div>
                <h3 className="font-bold text-cyan-300 text-base">Google Account Link Bonus</h3>
                <p className="text-xs text-cyan-400/80">Full verified account status</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Linking your Google Account verifies your identity and awards a direct <strong>+10 XP bonus</strong>, bringing your total to <strong>20 XP</strong>. This instantly unlocks the complete 3D Sign Language avatar translation studio!
            </p>
          </div>
        </div>

        {/* Ways to Earn More XP */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" /> Everyday Ways to Accumulate XP
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-2">
              <div className="text-amber-400 font-bold text-sm">+5 XP / Daily Login</div>
              <p className="text-xs text-slate-400">Keep your practice streak alive by launching Hastivo every day.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-2">
              <div className="text-cyan-400 font-bold text-sm">+10 XP / Practice Module</div>
              <p className="text-xs text-slate-400">Complete an alphabet or phrase recognition lesson in the Sign Studio.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-2">
              <div className="text-purple-400 font-bold text-sm">+25 XP / Community Contribution</div>
              <p className="text-xs text-slate-400">Submit and verify custom regional signs in the community dictionary.</p>
            </div>
          </div>
        </div>

        {/* Milestone Progression Map */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-cyan-400" /> Feature Unlock Roadmap
          </h2>
          <div className="space-y-3">
            {milestones.map((milestone) => (
              <div
                key={milestone.xp}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  milestone.unlocked
                    ? 'bg-slate-900/80 border-cyan-500/30 shadow-md'
                    : 'bg-slate-950/60 border-slate-800 opacity-60'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl border mt-0.5 sm:mt-0 ${
                    milestone.unlocked ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-slate-900 border-slate-800'
                  }`}>
                    {milestone.icon}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {milestone.xp} XP Required
                      </span>
                      {milestone.unlocked ? (
                        <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5" /> Locked
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-white text-base">{milestone.title}</h3>
                    <p className="text-xs text-slate-400">{milestone.description}</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {milestone.features.map((feat) => (
                        <span key={feat} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-slate-300">
                          {feat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="self-end sm:self-center">
                  {milestone.unlocked ? (
                    <button
                      onClick={() => navigate('/dashboard')}
                      className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 border border-slate-700 transition"
                    >
                      Open Studio <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400 font-mono">
                      Needs {milestone.xp - (user?.xp || 0)} more XP
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Bottom */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => navigate('/profile')}
            className="text-xs text-slate-400 hover:text-slate-200 transition"
          >
            ← Back to Profile Settings
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition"
          >
            Go to Translation Dashboard <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
export default XPTutorialPage;
