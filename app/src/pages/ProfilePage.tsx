import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  KeyRound,
  Trash2,
  Check,
  AlertCircle,
  LogOut,
  Smartphone,
  Laptop,
  Sparkles,
  UserCheck,
  QrCode,
  Upload,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
} from 'lucide-react';
import {
  PerCharacterRise,
  PerWordCrossfade,
  ShineText,
  ScrambleHover,
  RevealText,
} from '../components/ui/smoothui';

export const ProfilePage: React.FC = () => {
  const {
    user,
    updateProfile,
    verifyAndChangeEmail,
    changePassword,
    deactivateAccount,
    logout,
    linkGoogleAccount,
    submitHudPayment,
    submitCommunicationPayment,
  } = useAuth();
  const { theme, language, accent } = useTheme();

  // Email change state
  const [newEmail, setNewEmail] = useState('');
  const [emailStatusMsg, setEmailStatusMsg] = useState<string | null>(null);
  const [emailChangeOpen, setEmailChangeOpen] = useState(false);

  // Password change state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatusMsg, setPasswordStatusMsg] = useState<string | null>(null);
  const [passwordChangeOpen, setPasswordChangeOpen] = useState(false);

  // Editable fields
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Google Linking Feedback
  const [googleLinkMsg, setGoogleLinkMsg] = useState<string | null>(null);
  const [isLinkingGoogle, setIsLinkingGoogle] = useState(false);

  // ₹100 Spatial HUD Payment State
  const [hudTxId, setHudTxId] = useState('');
  const [hudFilePreview, setHudFilePreview] = useState<string | null>(null);
  const [hudPaymentLoading, setHudPaymentLoading] = useState(false);
  const [hudPaymentMsg, setHudPaymentMsg] = useState<string | null>(null);
  const [hudPaymentError, setHudPaymentError] = useState<string | null>(null);

  // ₹200 Realtime 2-Way Communication Payment State
  const [commTxId, setCommTxId] = useState('');
  const [commFilePreview, setCommFilePreview] = useState<string | null>(null);
  const [commPaymentLoading, setCommPaymentLoading] = useState(false);
  const [commPaymentMsg, setCommPaymentMsg] = useState<string | null>(null);
  const [commPaymentError, setCommPaymentError] = useState<string | null>(null);

  // Deactivate modal
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);

  const handleLinkGoogle = async () => {
    setIsLinkingGoogle(true);
    setGoogleLinkMsg(null);
    try {
      const res = await linkGoogleAccount();
      setGoogleLinkMsg(res.message);
    } catch (e: any) {
      setGoogleLinkMsg(e.message || 'Failed to link Google account.');
    } finally {
      setIsLinkingGoogle(false);
    }
  };

  const handleHudScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setHudFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleHudPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHudPaymentError(null);
    setHudPaymentMsg(null);
    setHudPaymentLoading(true);

    try {
      const res = await submitHudPayment(hudTxId, hudFilePreview || undefined);
      if (res.success) {
        setHudPaymentMsg(res.message);
        setHudTxId('');
      } else {
        setHudPaymentError(res.message);
      }
    } catch (err: any) {
      setHudPaymentError(err.message || 'Payment submission failed.');
    } finally {
      setHudPaymentLoading(false);
    }
  };

  const handleCommScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCommFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCommPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommPaymentError(null);
    setCommPaymentMsg(null);
    setCommPaymentLoading(true);

    try {
      const res = await submitCommunicationPayment(commTxId, commFilePreview || undefined);
      if (res.success) {
        setCommPaymentMsg(res.message);
        setCommTxId('');
      } else {
        setCommPaymentError(res.message);
      }
    } catch (err: any) {
      setCommPaymentError(err.message || 'Payment submission failed.');
    } finally {
      setCommPaymentLoading(false);
    }
  };

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, phone });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await verifyAndChangeEmail(newEmail);
    setEmailStatusMsg(res.message);
    if (res.success) {
      setTimeout(() => {
        setEmailChangeOpen(false);
        setEmailStatusMsg(null);
        setNewEmail('');
      }, 2500);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await changePassword(oldPassword, newPassword);
    if (res.success) {
      setPasswordStatusMsg(res.message || 'Password updated.');
      setTimeout(() => {
        setPasswordChangeOpen(false);
        setPasswordStatusMsg(null);
        setOldPassword('');
        setNewPassword('');
      }, 2000);
    } else {
      setPasswordStatusMsg(res.error || 'Failed to update password');
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 z-10 space-y-10">
      {/* Top Header */}
      <div className="space-y-4 hairline-border-b pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--brand-coral)] font-bold">
              <ScrambleHover duration={500}>SECURITY • USER IDENTITY</ScrambleHover>
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              <PerCharacterRise delay={100} stagger={25}>
                Account Profile
              </PerCharacterRise>
            </h1>
          </div>

          <button
            onClick={logout}
            className="px-4 py-2 border border-[var(--border)] text-xs font-mono uppercase text-[var(--brand-coral)] hover:border-[var(--brand-coral)] flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Col: Avatar & Status Badge (4 cols) */}
        <div className="md:col-span-4 p-6 bg-[var(--surface)] hairline-border space-y-6 text-center">
          <div className="w-24 h-24 mx-auto bg-[var(--surface-secondary)] border-2 border-[var(--brand-coral)] flex items-center justify-center">
            <User className="w-12 h-12 text-[var(--brand-coral)]" />
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {user?.fullName || user?.username || 'Guest Collaborator'}
            </h2>
            <span className="font-mono text-xs text-[var(--text-tertiary)] block">
              @{user?.username || 'guest'}
            </span>
          </div>

          <div className="pt-4 hairline-border-t space-y-2 text-xs font-mono text-left">
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">PLATFORM XP:</span>
              <span className="text-[var(--brand-coral)] font-bold">{user?.xp || 0} XP</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">GOOGLE LINKED:</span>
              <span className={user?.googleLinked ? 'text-emerald-500 font-bold' : 'text-amber-500 font-bold'}>
                {user?.googleLinked ? 'VERIFIED (20 XP)' : 'NOT LINKED (10 XP)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">SPATIAL HUD:</span>
              <span className={user?.hudPaymentStatus === 'APPROVED' ? 'text-emerald-500 font-bold' : user?.hudPaymentStatus === 'PENDING_VERIFICATION' ? 'text-amber-500 font-bold' : 'text-[var(--text-muted,#62666D)] font-bold'}>
                {user?.hudPaymentStatus || 'UNPAID'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">ROLE:</span>
              <span className="text-[var(--brand-blue)] font-bold uppercase">{user?.role || 'USER'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">STATUS:</span>
              <span className="text-[var(--brand-coral)] font-bold uppercase">{user?.status || 'ACTIVE'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">THEME:</span>
              <span className="text-[var(--text-primary)] uppercase">{theme}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">LANG:</span>
              <span className="text-[var(--text-primary)] uppercase">{language}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-tertiary)]">ACCENT:</span>
              <span className="text-[var(--text-primary)] uppercase">{accent}</span>
            </div>
          </div>
        </div>

        {/* Right Col: Editable Details, Verified Email Flow & Security (8 cols) */}
        <div className="md:col-span-8 space-y-6">

          {/* ================================================================= */}
          {/* GOOGLE ACCOUNT LINKING UPGRADE BANNER (10 XP -> 20 XP)           */}
          {/* ================================================================= */}
          {!user?.isAnonymous && !user?.googleLinked && (
            <div className="p-6 bg-gradient-to-r from-[var(--brand-coral,#FF6F61)]/10 via-[var(--brand-yellow,#FFC107)]/10 to-[var(--brand-blue,#6FA3EF)]/10 border-2 border-[var(--brand-coral,#FF6F61)] rounded-xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-coral,#FF6F61)] font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>MILESTONE UPGRADE &bull; +10 CREDIT STRIPES</span>
                  </span>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    Link Your Google Account to Reach Full 20 XP
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    You currently have <strong>10 XP</strong> from email registration. Linking your Google account completes your full authentication profile, awards the remaining <strong>+10 XP</strong>, and unlocks the <strong>3D Kinematics Avatar Studio</strong> immediately!
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-serif text-3xl font-extrabold text-[var(--brand-coral)] block">+10</span>
                  <span className="font-mono text-[10px] text-[var(--text-tertiary)] uppercase">XP BONUS</span>
                </div>
              </div>

              {googleLinkMsg && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-400 font-semibold rounded-md flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{googleLinkMsg}</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleLinkGoogle}
                  disabled={isLinkingGoogle}
                  className="px-5 py-2.5 bg-[var(--brand-blue,#6FA3EF)] hover:bg-[var(--brand-blue,#6FA3EF)]/90 text-white font-mono text-xs uppercase tracking-wider font-bold rounded-lg flex items-center gap-2 cursor-pointer shadow-md transition-all disabled:opacity-50"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{isLinkingGoogle ? 'Linking Google Account...' : 'Link Google Account for +10 XP'}</span>
                </button>
                <a
                  href="/xp-guide"
                  className="px-4 py-2.5 border border-[var(--border)] hover:border-[var(--brand-coral)] text-[var(--text-primary)] font-mono text-xs uppercase tracking-wider font-semibold rounded-lg text-center transition-colors"
                >
                  View XP Roadmap
                </a>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SPATIAL TRANSLATION HUD & ₹100 QR CODE PAYMENT SECTION            */}
          {/* ================================================================= */}
          {!user?.isAnonymous && (
            <div className="p-6 bg-[var(--surface)] hairline-border rounded-xl space-y-5">
              <div className="flex items-start justify-between gap-4 hairline-border-b pb-4">
                <div className="space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-coral)] font-bold flex items-center gap-1.5">
                    <Laptop className="w-3.5 h-3.5" />
                    <span>DESKTOP ACCESS &bull; SPATIAL TRANSLATION HUD</span>
                  </span>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    Cross-Platform Floating Sign Translation HUD (Windows)
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Always-on-top detachable companion HUD hovering directly over Google Meet, Zoom, and Microsoft Teams with bilateral voice-to-sign and sign-to-voice transcription.
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-serif text-2xl font-bold text-[var(--text-primary)] block">₹100</span>
                  <span className="font-mono text-[10px] text-[var(--text-tertiary)] uppercase">ONE-TIME FEE</span>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border)] font-mono text-xs">
                <span>LICENSE VERIFICATION STATUS:</span>
                <span className={`font-bold px-2.5 py-0.5 rounded text-[11px] ${
                  user?.hudPaymentStatus === 'APPROVED'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-400'
                    : user?.hudPaymentStatus === 'PENDING_VERIFICATION'
                    ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-400'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}>
                  {user?.hudPaymentStatus === 'APPROVED' ? '✓ ACTIVE & VERIFIED' : user?.hudPaymentStatus === 'PENDING_VERIFICATION' ? '⏳ PENDING ADMIN VERIFICATION' : 'UNPAID'}
                </span>
              </div>

              {/* Already Approved View */}
              {user?.hudPaymentStatus === 'APPROVED' && (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-800 rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold font-mono text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Cross-Platform Spatial HUD is Fully Activated!</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Your transaction (Ref: <code>{user?.hudTransaction?.transactionId || 'OFFICIAL-TX'}</code>) has been authoritative approved. You can launch the always-on-top floating HUD directly in your desktop workspace.
                  </p>
                </div>
              )}

              {/* Pending Review View */}
              {user?.hudPaymentStatus === 'PENDING_VERIFICATION' && (
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-800 rounded-lg space-y-2 font-mono text-xs">
                  <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold">
                    <Clock className="w-4 h-4" />
                    <span>Transaction Proof In Verification Queue</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] font-sans">
                    Submitted Reference ID: <strong>{user?.hudTransaction?.transactionId}</strong> on {user?.hudTransaction?.submittedAt ? new Date(user.hudTransaction.submittedAt).toLocaleDateString() : 'Today'}. Our administration team verifies payments within 24 hours.
                  </p>
                </div>
              )}

              {/* Payment Submission View (Unpaid) */}
              {user?.hudPaymentStatus !== 'APPROVED' && user?.hudPaymentStatus !== 'PENDING_VERIFICATION' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
                  {/* Left Column: Direct QR Code (5 cols) */}
                  <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-lg text-center space-y-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted,#62666D)] font-bold">
                      SCAN VIA ANY UPI APP (₹100)
                    </span>

                    {/* Compliant SVG / Canvas BharatQR Mock */}
                    <div className="p-3 bg-white rounded-lg shadow-sm border border-zinc-200">
                      <svg width="140" height="140" viewBox="0 0 100 100" className="w-36 h-36">
                        {/* QR Matrix Pattern */}
                        <rect x="0" y="0" width="100" height="100" fill="white" />
                        {/* Top-Left Finder */}
                        <rect x="5" y="5" width="28" height="28" fill="#2E2E2E" />
                        <rect x="9" y="9" width="20" height="20" fill="white" />
                        <rect x="13" y="13" width="12" height="12" fill="#2E2E2E" />
                        {/* Top-Right Finder */}
                        <rect x="67" y="5" width="28" height="28" fill="#2E2E2E" />
                        <rect x="71" y="9" width="20" height="20" fill="white" />
                        <rect x="75" y="13" width="12" height="12" fill="#2E2E2E" />
                        {/* Bottom-Left Finder */}
                        <rect x="5" y="67" width="28" height="28" fill="#2E2E2E" />
                        <rect x="9" y="71" width="20" height="20" fill="white" />
                        <rect x="13" y="75" width="12" height="12" fill="#2E2E2E" />
                        {/* Data Modules */}
                        <rect x="38" y="8" width="6" height="6" fill="#2E2E2E" />
                        <rect x="48" y="14" width="6" height="6" fill="#FF6F61" />
                        <rect x="40" y="24" width="8" height="8" fill="#2E2E2E" />
                        <rect x="10" y="38" width="8" height="8" fill="#2E2E2E" />
                        <rect x="22" y="44" width="6" height="6" fill="#6FA3EF" />
                        <rect x="36" y="36" width="28" height="28" fill="#2E2E2E" />
                        <rect x="42" y="42" width="16" height="16" fill="white" />
                        <rect x="46" y="46" width="8" height="8" fill="#FF6F61" />
                        <rect x="68" y="38" width="6" height="6" fill="#2E2E2E" />
                        <rect x="78" y="46" width="8" height="8" fill="#2E2E2E" />
                        <rect x="38" y="70" width="8" height="8" fill="#2E2E2E" />
                        <rect x="50" y="78" width="6" height="6" fill="#2E2E2E" />
                        <rect x="68" y="68" width="10" height="10" fill="#2E2E2E" />
                        <rect x="82" y="80" width="10" height="10" fill="#6FA3EF" />
                      </svg>
                    </div>

                    <div className="font-mono text-[10px] text-[var(--text-tertiary)] space-y-0.5">
                      <div>UPI ID: <strong>hastivo@upi</strong></div>
                      <div>Amount: <strong>₹100 INR</strong></div>
                    </div>
                  </div>

                  {/* Right Column: Transaction Proof Submission Form (7 cols) */}
                  <form onSubmit={handleHudPaymentSubmit} className="md:col-span-7 space-y-4">
                    <div>
                      <h4 className="font-serif text-lg font-bold text-[var(--text-primary)]">
                        Verify Your Transaction
                      </h4>
                      <p className="text-xs text-[var(--text-secondary)]">
                        After scanning and sending ₹100, enter your 12-digit UPI UTR number and attach a screenshot.
                      </p>
                    </div>

                    {hudPaymentError && (
                      <div className="p-2.5 bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-800 text-xs text-red-600 dark:text-red-400 rounded">
                        {hudPaymentError}
                      </div>
                    )}

                    {hudPaymentMsg && (
                      <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-600 dark:text-emerald-400 font-semibold rounded">
                        {hudPaymentMsg}
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                        Transaction UTR / Reference ID
                      </label>
                      <input
                        type="text"
                        required
                        value={hudTxId}
                        onChange={e => setHudTxId(e.target.value)}
                        placeholder="e.g. 432109876543 (12 Digits)"
                        className="w-full bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border)] px-3.5 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral)] rounded"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                        Upload Screenshot Proof
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleHudScreenshotUpload}
                        className="w-full text-xs font-mono text-[var(--text-secondary)] file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-mono file:bg-[var(--surface-secondary)] file:text-[var(--text-primary)] hover:file:bg-[var(--border)] cursor-pointer"
                      />
                      {hudFilePreview && (
                        <div className="mt-2 p-2 border border-[var(--border)] bg-white rounded max-w-xs">
                          <img src={hudFilePreview} alt="Screenshot Preview" className="h-20 object-contain mx-auto" />
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={hudPaymentLoading || !hudTxId.trim()}
                      className="w-full py-2.5 bg-[var(--brand-coral)] hover:bg-[var(--brand-coral)]/90 text-white font-mono text-xs uppercase tracking-wider font-bold rounded flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all disabled:opacity-40"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{hudPaymentLoading ? 'Submitting Verification...' : 'Submit Transaction for Verification'}</span>
                    </button>

                    <p className="text-[10px] text-[var(--text-muted,#62666D)] font-mono text-center">
                      Admin manual audit turnaround: within 24 business hours.
                    </p>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* ₹200 REALTIME TWO-WAY COMMUNICATION PAYMENT CONTAINER    */}
          {/* ======================================================== */}
          {user?.role !== 'guest' && !user?.isAnonymous && (
            <div className="p-6 bg-[var(--surface)] hairline-border space-y-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--brand-blue)]/5 rounded-full blur-2xl pointer-events-none" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 hairline-border-b pb-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded text-[11px] font-mono uppercase tracking-wider bg-[var(--brand-blue)]/10 text-[var(--brand-blue)] font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>PREMIUM ACCESS TIER</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Real-Time Two-Way Communication Studio Access
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Full bidirectional conversational studio enabling seamless real-time deaf-to-hearing and hearing-to-deaf voice and sign translation without delay.
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-serif text-2xl font-bold text-[var(--text-primary)] block">₹200</span>
                  <span className="font-mono text-[10px] text-[var(--text-tertiary)] uppercase">LIFETIME ACCESS</span>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border)] font-mono text-xs">
                <span>COMMUNICATION ACCESS STATUS:</span>
                <span className={`font-bold px-2.5 py-0.5 rounded text-[11px] ${
                  user?.communicationPaymentStatus === 'APPROVED'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-400'
                    : user?.communicationPaymentStatus === 'PENDING_VERIFICATION'
                    ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-400'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}>
                  {user?.communicationPaymentStatus === 'APPROVED' ? '✓ ACTIVE & UNLOCKED' : user?.communicationPaymentStatus === 'PENDING_VERIFICATION' ? '⏳ PENDING ADMIN VERIFICATION' : 'UNPAID'}
                </span>
              </div>

              {/* Already Approved View */}
              {user?.communicationPaymentStatus === 'APPROVED' && (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-800 rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold font-mono text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Real-Time Two-Way Communication is Fully Unlocked!</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Your payment of ₹200 (Ref: <code>{user?.communicationTransaction?.transactionId || 'OFFICIAL-TX'}</code>) has been approved. You now enjoy unrestricted live back-and-forth speech & sign dialogue.
                  </p>
                </div>
              )}

              {/* Pending Review View */}
              {user?.communicationPaymentStatus === 'PENDING_VERIFICATION' && (
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-800 rounded-lg space-y-2 font-mono text-xs">
                  <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold">
                    <Clock className="w-4 h-4" />
                    <span>Transaction Proof In Verification Queue</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] font-sans">
                    Submitted Reference ID: <strong>{user?.communicationTransaction?.transactionId}</strong> on {user?.communicationTransaction?.submittedAt ? new Date(user.communicationTransaction.submittedAt).toLocaleDateString() : 'Today'}. Our administration team verifies payments within 24 hours.
                  </p>
                </div>
              )}

              {/* Payment Submission View (Unpaid) */}
              {user?.communicationPaymentStatus !== 'APPROVED' && user?.communicationPaymentStatus !== 'PENDING_VERIFICATION' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
                  {/* Left Column: Direct QR Code (5 cols) */}
                  <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-lg text-center space-y-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted,#62666D)] font-bold">
                      SCAN VIA ANY UPI APP (₹200)
                    </span>

                    {/* Compliant SVG BharatQR Graphic */}
                    <div className="p-3 bg-white rounded-lg shadow-sm border border-zinc-200">
                      <svg width="140" height="140" viewBox="0 0 100 100" className="w-36 h-36">
                        <rect x="0" y="0" width="100" height="100" fill="white" />
                        <rect x="5" y="5" width="28" height="28" fill="#2E2E2E" />
                        <rect x="9" y="9" width="20" height="20" fill="white" />
                        <rect x="13" y="13" width="12" height="12" fill="#2E2E2E" />
                        <rect x="67" y="5" width="28" height="28" fill="#2E2E2E" />
                        <rect x="71" y="9" width="20" height="20" fill="white" />
                        <rect x="75" y="13" width="12" height="12" fill="#2E2E2E" />
                        <rect x="5" y="67" width="28" height="28" fill="#2E2E2E" />
                        <rect x="9" y="71" width="20" height="20" fill="white" />
                        <rect x="13" y="75" width="12" height="12" fill="#2E2E2E" />
                        <rect x="38" y="8" width="6" height="6" fill="#2E2E2E" />
                        <rect x="48" y="14" width="6" height="6" fill="#6FA3EF" />
                        <rect x="58" y="8" width="6" height="6" fill="#2E2E2E" />
                        <rect x="38" y="22" width="6" height="6" fill="#6FA3EF" />
                        <rect x="48" y="28" width="6" height="6" fill="#2E2E2E" />
                        <rect x="8" y="38" width="6" height="6" fill="#2E2E2E" />
                        <rect x="18" y="44" width="6" height="6" fill="#2E2E2E" />
                        <rect x="28" y="38" width="6" height="6" fill="#6FA3EF" />
                        <rect x="38" y="38" width="24" height="24" fill="#6FA3EF" rx="4" />
                        <rect x="44" y="44" width="12" height="12" fill="white" />
                        <rect x="68" y="38" width="6" height="6" fill="#2E2E2E" />
                        <rect x="78" y="44" width="6" height="6" fill="#2E2E2E" />
                        <rect x="88" y="38" width="6" height="6" fill="#2E2E2E" />
                        <rect x="38" y="68" width="6" height="6" fill="#2E2E2E" />
                        <rect x="48" y="74" width="6" height="6" fill="#6FA3EF" />
                        <rect x="58" y="68" width="6" height="6" fill="#2E2E2E" />
                        <rect x="38" y="82" width="6" height="6" fill="#6FA3EF" />
                        <rect x="48" y="88" width="6" height="6" fill="#2E2E2E" />
                        <rect x="68" y="68" width="24" height="24" fill="#2E2E2E" />
                        <rect x="74" y="74" width="12" height="12" fill="white" />
                        <rect x="78" y="78" width="4" height="4" fill="#6FA3EF" />
                      </svg>
                    </div>

                    <div className="font-mono text-[11px] text-[var(--text-secondary)] space-y-0.5">
                      <div className="font-bold text-[var(--text-primary)]">UPI ID: hastivo.comm@upi</div>
                      <div className="text-[10px] text-[var(--text-tertiary)]">Beneficiary: TheOrionGD Technologies</div>
                    </div>
                  </div>

                  {/* Right Column: Transaction ID & Screenshot Form (7 cols) */}
                  <form onSubmit={handleCommPaymentSubmit} className="md:col-span-7 flex flex-col justify-center space-y-4">
                    {commPaymentError && (
                      <div className="p-2.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400 font-semibold rounded">
                        {commPaymentError}
                      </div>
                    )}

                    {commPaymentMsg && (
                      <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-600 dark:text-emerald-400 font-semibold rounded">
                        {commPaymentMsg}
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                        Transaction UTR / Reference ID
                      </label>
                      <input
                        type="text"
                        required
                        value={commTxId}
                        onChange={e => setCommTxId(e.target.value)}
                        placeholder="e.g. 567890123456 (12 Digits)"
                        className="w-full bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border)] px-3.5 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-blue)] rounded"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                        Upload Screenshot Proof
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCommScreenshotUpload}
                        className="w-full text-xs font-mono text-[var(--text-secondary)] file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-mono file:bg-[var(--surface-secondary)] file:text-[var(--text-primary)] hover:file:bg-[var(--border)] cursor-pointer"
                      />
                      {commFilePreview && (
                        <div className="mt-2 p-2 border border-[var(--border)] bg-white rounded max-w-xs">
                          <img src={commFilePreview} alt="Screenshot Preview" className="h-20 object-contain mx-auto" />
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={commPaymentLoading || !commTxId.trim()}
                      className="w-full py-2.5 bg-[var(--brand-blue)] hover:bg-[var(--brand-blue)]/90 text-white font-mono text-xs uppercase tracking-wider font-bold rounded flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all disabled:opacity-40"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{commPaymentLoading ? 'Submitting Verification...' : 'Submit ₹200 Payment for Verification'}</span>
                    </button>

                    <p className="text-[10px] text-[var(--text-muted,#62666D)] font-mono text-center">
                      Admin manual audit turnaround: within 24 business hours.
                    </p>
                  </form>
                </div>
              )}
            </div>
          )}
          {/* Personal Details Form */}
          <div className="p-6 bg-[var(--surface)] hairline-border space-y-4">
            <div className="flex items-center justify-between hairline-border-b pb-3">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                General Profile Details
              </h3>
              {savedSuccess && (
                <span className="font-mono text-xs text-[var(--brand-blue)] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> SAVED
                </span>
              )}
            </div>

            <form onSubmit={handleSaveDetails} className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[var(--text-secondary)] uppercase block">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full bg-[var(--background)] text-[var(--text-primary)] border border-[var(--border)] px-3.5 py-2 text-xs focus:outline-none focus:border-[var(--brand-coral)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[var(--text-secondary)] uppercase block">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-[var(--background)] text-[var(--text-primary)] border border-[var(--border)] px-3.5 py-2 text-xs focus:outline-none focus:border-[var(--brand-coral)]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 bg-[var(--text-primary)] text-[var(--background)] hover:opacity-90 uppercase font-semibold cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>

          {/* Verified Email Change Flow */}
          <div className="p-6 bg-[var(--surface)] hairline-border space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Primary Email Address
                </h4>
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  Current: <strong className="text-[var(--text-primary)]">{user?.email || 'guest@signa.local'}</strong>
                </p>
              </div>
              <button
                onClick={() => setEmailChangeOpen(!emailChangeOpen)}
                className="px-3 py-1.5 border border-[var(--border)] text-xs font-mono uppercase hover:border-[var(--brand-coral)] cursor-pointer"
              >
                {emailChangeOpen ? 'Cancel' : 'Change Email'}
              </button>
            </div>

            {emailChangeOpen && (
              <form onSubmit={handleEmailSubmit} className="pt-3 border-t border-[var(--border)] space-y-3 font-mono text-xs">
                {emailStatusMsg && (
                  <div className="p-2.5 bg-[var(--brand-blue)]/10 text-[var(--brand-blue)] border border-[var(--brand-blue)]">
                    {emailStatusMsg}
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-[var(--text-secondary)] uppercase">New Email Address</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    placeholder="new.email@domain.com"
                    className="w-full bg-[var(--background)] text-[var(--text-primary)] border border-[var(--border)] p-2 focus:outline-none focus:border-[var(--brand-coral)]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--brand-coral)] text-white hover:opacity-90 uppercase font-semibold cursor-pointer"
                >
                  Verify & Update Email
                </button>
              </form>
            )}
          </div>

          {/* Password Update Flow */}
          <div className="p-6 bg-[var(--surface)] hairline-border space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Security & Password
                </h4>
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  Update your authentication credentials.
                </p>
              </div>
              <button
                onClick={() => setPasswordChangeOpen(!passwordChangeOpen)}
                className="px-3 py-1.5 border border-[var(--border)] text-xs font-mono uppercase hover:border-[var(--brand-coral)] cursor-pointer"
              >
                {passwordChangeOpen ? 'Cancel' : 'Update Password'}
              </button>
            </div>

            {passwordChangeOpen && (
              <form onSubmit={handlePasswordSubmit} className="pt-3 border-t border-[var(--border)] space-y-3 font-mono text-xs">
                {passwordStatusMsg && (
                  <div className="p-2.5 bg-[var(--brand-coral)]/10 text-[var(--brand-coral)] border border-[var(--brand-coral)]">
                    {passwordStatusMsg}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[var(--text-secondary)] uppercase">Old Password</label>
                    <input
                      type="password"
                      required
                      value={oldPassword}
                      onChange={e => setOldPassword(e.target.value)}
                      className="w-full bg-[var(--background)] text-[var(--text-primary)] border border-[var(--border)] p-2 focus:outline-none focus:border-[var(--brand-coral)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[var(--text-secondary)] uppercase">New Password (&ge; 8)</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full bg-[var(--background)] text-[var(--text-primary)] border border-[var(--border)] p-2 focus:outline-none focus:border-[var(--brand-coral)]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--text-primary)] text-[var(--background)] hover:opacity-90 uppercase font-semibold cursor-pointer"
                >
                  Confirm Password Update
                </button>
              </form>
            )}
          </div>

          {/* Active Sessions */}
          <div className="p-6 bg-[var(--surface)] hairline-border space-y-3 font-mono text-xs">
            <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
              Authorized Active Sessions
            </h4>
            <div className="p-3 bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Laptop className="w-4 h-4 text-[var(--brand-coral)]" />
                <div>
                  <div className="text-[var(--text-primary)] font-bold">Current Browser Session</div>
                  <div className="text-[var(--text-tertiary)] text-[10px]">Active Now &bull; IP: Authenticated Local</div>
                </div>
              </div>
              <span className="text-[var(--brand-blue)] text-[10px] font-bold uppercase">CURRENT DEVICE</span>
            </div>
          </div>

          {/* Account Deactivation Danger Zone */}
          <div className="p-6 bg-[var(--brand-coral)]/5 border border-[var(--brand-coral)] space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[var(--brand-coral)] font-bold uppercase block">Danger Zone</span>
                <span className="text-[var(--text-secondary)]">Deactivate or delete your personal platform data.</span>
              </div>
              <button
                onClick={() => setDeactivateModalOpen(true)}
                className="px-3 py-1.5 bg-[var(--brand-coral)] text-white hover:opacity-90 uppercase font-semibold cursor-pointer"
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Deactivate Account Modal */}
      {deactivateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[var(--surface)] hairline-border p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-[var(--brand-coral)]">
              <AlertCircle className="w-5 h-5" />
              <h3 className="font-display text-lg font-bold">Confirm Account Deactivation</h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Are you sure you want to request account deactivation? All stored local sessions and verified conversation history will be permanently cleared from your client.
            </p>
            <div className="flex justify-end gap-3 pt-2 font-mono text-xs">
              <button
                onClick={() => setDeactivateModalOpen(false)}
                className="px-4 py-2 border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setDeactivateModalOpen(false);
                  deactivateAccount();
                }}
                className="px-4 py-2 bg-[var(--brand-coral)] text-white font-semibold cursor-pointer"
              >
                Yes, Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
