import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Clock,
  UserCheck,
  Lock,
  Mail,
  User,
  Phone,
  Calendar,
  MapPin,
  ChevronRight,
  Layers,
  Info,
  KeyRound,
  X
} from 'lucide-react';
import {
  PerCharacterRise,
  PerWordCrossfade,
  ShineText,
  ScrambleHover,
  RevealText,
} from '../components/ui/smoothui';

// Boundary Value Analysis (BVA) for Date of Birth & Age (14 <= age <= 80)
export const validateAgeBVA = (dobString: string): { valid: boolean; age: number; error?: string } => {
  if (!dobString) {
    return { valid: false, age: 0, error: 'Date of birth is required.' };
  }
  const dob = new Date(dobString);
  if (isNaN(dob.getTime())) {
    return { valid: false, age: 0, error: 'Please enter a valid calendar date.' };
  }

  const today = new Date();
  let calculatedAge = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    calculatedAge--;
  }

  // Boundary checks: Min boundary 14, Max boundary 80
  if (calculatedAge < 14) {
    return {
      valid: false,
      age: calculatedAge,
      error: `Access requires a minimum age of 14 years (Current: ${calculatedAge}).`
    };
  }
  if (calculatedAge > 80) {
    return {
      valid: false,
      age: calculatedAge,
      error: `Registration is supported up to 80 years (Current: ${calculatedAge}).`
    };
  }

  return { valid: true, age: calculatedAge };
};

// Password Complexity Criteria:
// - Total length >= 8
// - At least 3 numbers
// - At least 2 uppercase letters
// - At least 2 lowercase letters
// - At least 1 special character
export const validatePasswordRules = (pass: string) => {
  const numCount = (pass.match(/\d/g) || []).length;
  const upperCount = (pass.match(/[A-Z]/g) || []).length;
  const lowerCount = (pass.match(/[a-z]/g) || []).length;
  const specialCount = (pass.match(/[^A-Za-z0-9]/g) || []).length;
  const isLengthOk = pass.length >= 8;

  return {
    isLengthOk,
    hasNumbers: numCount >= 3,
    hasUpper: upperCount >= 2,
    hasLower: lowerCount >= 2,
    hasSpecial: specialCount >= 1,
    isValid: isLengthOk && numCount >= 3 && upperCount >= 2 && lowerCount >= 2 && specialCount >= 1,
    counts: { numCount, upperCount, lowerCount, specialCount, length: pass.length }
  };
};

export const LoginPage: React.FC = () => {
  const { login, register, loginWithGoogle, loginAnonymous, linkGoogleAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Active Auth Method Selection: 'credentials' | 'guest' | 'google'
  const [selectedMethod, setSelectedMethod] = useState<'credentials' | 'guest' | 'google'>('credentials');

  // Primary Input States
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);

  // Progressive Registration / New User Disclosure States
  const [isNewUserFlow, setIsNewUserFlow] = useState(false);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [location, setLocation] = useState('');
  const [gender, setGender] = useState<'not-specified' | 'female' | 'male' | 'non-binary'>('not-specified');
  const [referral, setReferral] = useState('Community / Social');
  const [userThemePref, setUserThemePref] = useState<'light' | 'dark'>(theme);

  // Post-Registration XP Container Modal States
  const [xpRewardModalOpen, setXpRewardModalOpen] = useState(false);
  const [rewardDetails, setRewardDetails] = useState<{ xp: number; googleLinked: boolean; message: string }>({
    xp: 10,
    googleLinked: false,
    message: '',
  });

  // Google First-Time Account Password Prompt Modal
  const [googlePromptOpen, setGooglePromptOpen] = useState(false);
  const [googlePassword, setGooglePassword] = useState('');
  const [googleRePassword, setGoogleRePassword] = useState('');
  const [showGooglePass, setShowGooglePass] = useState(false);

  // Status & Feedback States
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [guestNoticeAcknowledged, setGuestNoticeAcknowledged] = useState(false);

  // Pre-fill username/email when switching into new user flow
  useEffect(() => {
    if (isNewUserFlow) {
      if (identifier.includes('@')) {
        setEmail(identifier);
        if (!username) setUsername(identifier.split('@')[0].replace(/[^a-zA-Z0-9_]/g, ''));
      } else {
        setUsername(identifier);
        if (!email) setEmail(`${identifier}@user.local`);
      }
    }
  }, [isNewUserFlow, identifier]);

  // Real-time evaluation of password complexity
  const passwordCheck = useMemo(() => validatePasswordRules(password), [password]);
  const googlePasswordCheck = useMemo(() => validatePasswordRules(googlePassword), [googlePassword]);

  // Triple-equality per-character comparison for confirmation password
  const rePasswordComparison = useMemo(() => {
    return rePassword.split('').map((char, index) => {
      const targetChar = password[index];
      const isMatch = char === targetChar; // Strict triple equality
      return {
        char,
        isMatch,
        index
      };
    });
  }, [password, rePassword]);

  const googleRePasswordComparison = useMemo(() => {
    return googleRePassword.split('').map((char, index) => {
      const targetChar = googlePassword[index];
      const isMatch = char === targetChar;
      return {
        char,
        isMatch,
        index
      };
    });
  }, [googlePassword, googleRePassword]);

  // 1. Primary Sign-In / Progressive Check Handler
  const handlePrimarySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!identifier.trim()) {
      setErrorMsg('Please enter your email or username.');
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setIsLoading(true);

    try {
      // Step A: Attempt standard login
      const res = await login(identifier.trim(), password);
      if (res.success) {
        navigate('/dashboard');
        return;
      }

      // Step B: If credentials not found or account doesn't exist, activate progressive flow
      if (!isNewUserFlow) {
        setIsNewUserFlow(true);
        setErrorMsg('No existing account found with these credentials. Please complete your registration details below.');
        setIsLoading(false);
        return;
      }

      // Step C: Validate Progressive Registration Form
      if (!passwordCheck.isValid) {
        setErrorMsg('Password must satisfy all minimum security conditions.');
        setIsLoading(false);
        return;
      }

      if (password !== rePassword) {
        setErrorMsg('Passwords do not match. Check the character comparison dots below.');
        setIsLoading(false);
        return;
      }

      const ageCheck = validateAgeBVA(dob);
      if (!ageCheck.valid) {
        setErrorMsg(ageCheck.error || 'Date of birth does not satisfy boundary age criteria (14 - 80).');
        setIsLoading(false);
        return;
      }

      const regRes = await register({
        username: username.trim() || identifier.trim(),
        fullName: fullName.trim() || username.trim() || 'Hastivo Member',
        email: email.trim(),
        phone: phone.trim() || '+1 555-0100',
        password,
        linkGoogle: false, // Default registration without Google linking gives 10 XP
      });

      if (regRes.success) {
        setRewardDetails({
          xp: 10,
          googleLinked: false,
          message: 'Profile registered! You received 10 Credit XP. Link your Google account to receive your full 20 XP and unlock 3D Kinematics Avatar Studio.',
        });
        setXpRewardModalOpen(true);
      } else {
        setErrorMsg(regRes.error || 'Registration failed. Please check your information.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Google OAuth with First-Time Password Verification
  const handleGoogleSignInFlow = async () => {
    setErrorMsg(null);
    setIsLoading(true);

    try {
      // Check existing Google accounts in local persistence
      const registered = JSON.parse(localStorage.getItem('signa_registered_users') || '[]');
      const googleUserMatch = registered.find((u: any) => u.email === 'user@google.com');

      if (!googleUserMatch || !googleUserMatch.password) {
        // First-time creation for this Google account: prompt for password
        setGooglePromptOpen(true);
        setIsLoading(false);
        return;
      }

      await loginWithGoogle();
      navigate('/dashboard');
    } catch (e: any) {
      setErrorMsg(e.message || 'Google authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteGooglePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!googlePasswordCheck.isValid) {
      setErrorMsg('Google account password must satisfy all security requirements.');
      return;
    }
    if (googlePassword !== googleRePassword) {
      setErrorMsg('Confirmation password does not match.');
      return;
    }

    setIsLoading(true);
    try {
      await loginWithGoogle();
      const registered = JSON.parse(localStorage.getItem('signa_registered_users') || '[]');
      registered.push({
        id: 'usr_google_' + Date.now().toString(36),
        username: 'google_user',
        fullName: 'Verified Google User',
        email: 'user@google.com',
        phone: '+1 800-555-0199',
        role: 'user',
        createdAt: new Date().toISOString(),
        status: 'active',
        password: googlePassword
      });
      localStorage.setItem('signa_registered_users', JSON.stringify(registered));
      setGooglePromptOpen(false);
      setRewardDetails({
        xp: 20,
        googleLinked: true,
        message: 'Google Account successfully linked! You have unlocked your full 20 XP bonus and activated 3D Kinematics Avatar Studio.',
      });
      setXpRewardModalOpen(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to finalize Google account password.');
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Guest Collaborator Flow (Firebase Anonymous + 30-Day Storage Notice)
  const handleGuestSignIn = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await loginAnonymous();
      navigate('/dashboard');
    } catch (e: any) {
      setErrorMsg(e.message || 'Guest sign-in failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-[var(--background,#ffffff)] text-[var(--text-primary,#2E2E2E)] transition-colors overflow-x-hidden font-sans">
      {/* CARDLESS EDITORIAL THREE-COLUMN CANVAS */}
      <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 min-h-screen">
        
        {/* ========================================================================= */}
        {/* COLUMN 1: LEFT EDITORIAL PANEL (Image & Typographic Overflow, No Avatars) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 relative flex flex-col justify-between p-8 sm:p-14 lg:p-16 border-b lg:border-b-0 lg:border-r border-[var(--border,#D1CFCF)] bg-[var(--surface-elevated,#F5F6F8)] overflow-hidden">
          
          {/* Custom Architectural Wave & Trajectory Canvas (Cardless Artwork, No Avatars) */}
          <div className="absolute inset-0 pointer-events-none opacity-40">
            <svg
              className="w-full h-full object-cover"
              viewBox="0 0 700 900"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="coralGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--brand-coral, #FF6F61)" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="var(--brand-yellow, #FFC107)" stopOpacity="0.1" />
                </linearGradient>
                <linearGradient id="blueGlow" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--brand-blue, #6FA3EF)" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="var(--brand-coral, #FF6F61)" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              {/* Harmonic Spatial Wave Paths */}
              <path
                d="M-50 720 C 180 520, 320 840, 520 620 S 680 440, 780 500"
                stroke="url(#coralGlow)"
                strokeWidth="2.5"
                strokeDasharray="4 6"
              />
              <path
                d="M-40 780 C 140 640, 380 920, 580 700 S 740 540, 820 620"
                stroke="url(#blueGlow)"
                strokeWidth="2"
              />
              <path
                d="M50 300 C 220 180, 420 380, 620 220"
                stroke="var(--brand-coral, #FF6F61)"
                strokeWidth="1.25"
                opacity="0.25"
              />
              {/* Concentric Architectural Disc Accents */}
              <circle cx="580" cy="220" r="160" stroke="var(--brand-coral, #FF6F61)" strokeWidth="1" opacity="0.15" />
              <circle cx="580" cy="220" r="90" stroke="var(--brand-blue, #6FA3EF)" strokeWidth="1" opacity="0.2" />
              <circle cx="580" cy="220" r="24" fill="var(--brand-coral, #FF6F61)" opacity="0.1" />
            </svg>
          </div>

          {/* Top Brand Identity */}
          <div className="relative z-10 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <span className="w-3.5 h-3.5 bg-[var(--brand-coral,#FF6F61)] inline-block transition-transform group-hover:scale-110" />
              <span className="font-serif text-2xl font-bold tracking-tight text-[var(--text-primary,#2E2E2E)]">
                HASTIVO
              </span>
            </Link>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted,#62666D)] border border-[var(--border,#D1CFCF)] px-2.5 py-1 bg-[var(--surface,#ffffff)]">
              RELEASE 2.1
            </span>
          </div>

          {/* Central Editorial Narrative & Typographic Overflow */}
          <div className="relative z-10 my-auto py-12 space-y-6">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--brand-coral,#FF6F61)] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[var(--brand-coral,#FF6F61)] animate-ping" />
              <span>THE PORTAL OF HUMAN CONNECTION</span>
            </div>

            <h1
              className="text-4xl sm:text-5xl xl:text-6xl font-normal tracking-tight text-[var(--text-primary,#2E2E2E)] leading-[1.05]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              <PerWordCrossfade delay={100} stagger={30}>
                Communication without barriers.
              </PerWordCrossfade>
            </h1>

            <div className="text-base sm:text-lg text-[var(--text-secondary,#62666D)] leading-relaxed max-w-md font-sans">
              <RevealText delay={200} direction="up">
                Step into a unified workspace where spoken words, written text, and natural sign language interact spontaneously in authentic real time.
              </RevealText>
            </div>

            {/* Overflowing Key Focus Metrics */}
            <div className="pt-6 border-t border-[var(--border,#D1CFCF)] grid grid-cols-2 gap-4">
              <div>
                <span className="font-serif text-2xl font-bold text-[var(--text-primary,#2E2E2E)] block">
                  7 Languages
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted,#62666D)]">
                  Native Regional Voices
                </span>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-[var(--brand-coral,#FF6F61)] block">
                  Zero Gear
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted,#62666D)]">
                  Everyday Standard Cameras
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Trust & Security Banner */}
          <div className="relative z-10 pt-4 border-t border-[var(--border,#D1CFCF)] flex items-center justify-between font-mono text-xs text-[var(--text-muted,#62666D)]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--brand-coral,#FF6F61)]" />
              <span>SECURE END-TO-END VERIFICATION</span>
            </div>
            <span>CLIENT-FIRST</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT PANEL: COLUMNS 2 & 3 (Interactive Dual-Column Authentication Core)  */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 bg-[var(--surface,#ffffff)]/80 backdrop-blur-md">
          
          {/* ----------------------------------------------------------------------- */}
          {/* COLUMN 2 (md:col-span-5): AUTH PATH & METHOD SELECTION                   */}
          {/* ----------------------------------------------------------------------- */}
          <div className="md:col-span-5 p-8 sm:p-10 border-b md:border-b-0 md:border-r border-[var(--border,#D1CFCF)] flex flex-col justify-between space-y-8 bg-[var(--surface-elevated,#F5F6F8)]/40">
            <div className="space-y-6">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted,#62666D)] block font-bold">
                  STEP 01 / CHOOSE ENTRY
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--text-primary,#2E2E2E)] mt-1">
                  How would you like to enter?
                </h3>
                <p className="text-xs text-[var(--text-secondary,#62666D)] mt-1">
                  Pick your preferred access path. No separate registration screens needed.
                </p>
              </div>

              {/* Selection Options List */}
              <div className="space-y-3">
                {/* 1. Email & Password Choice */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMethod('credentials');
                    setErrorMsg(null);
                  }}
                  className={`w-full text-left p-4 border transition-all cursor-pointer ${
                    selectedMethod === 'credentials'
                      ? 'border-[var(--brand-coral,#FF6F61)] bg-[var(--surface,#ffffff)] shadow-sm'
                      : 'border-[var(--border,#D1CFCF)] hover:border-[var(--text-primary,#2E2E2E)] bg-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <KeyRound className="w-4 h-4 text-[var(--brand-coral,#FF6F61)]" />
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary,#2E2E2E)]">
                        Email & Password
                      </span>
                    </div>
                    {selectedMethod === 'credentials' && <CheckCircle2 className="w-4 h-4 text-[var(--brand-coral,#FF6F61)]" />}
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary,#62666D)] mt-2 font-sans">
                    Log in instantly or auto-create your unified account if visiting for the first time.
                  </p>
                </button>

                {/* 2. Google OAuth Choice */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMethod('google');
                    setErrorMsg(null);
                  }}
                  className={`w-full text-left p-4 border transition-all cursor-pointer ${
                    selectedMethod === 'google'
                      ? 'border-[var(--brand-blue,#6FA3EF)] bg-[var(--surface,#ffffff)] shadow-sm'
                      : 'border-[var(--border,#D1CFCF)] hover:border-[var(--brand-blue,#6FA3EF)] bg-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <UserCheck className="w-4 h-4 text-[var(--brand-blue,#6FA3EF)]" />
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary,#2E2E2E)]">
                        Google Sign-In
                      </span>
                    </div>
                    {selectedMethod === 'google' && <CheckCircle2 className="w-4 h-4 text-[var(--brand-blue,#6FA3EF)]" />}
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary,#62666D)] mt-2 font-sans">
                    Fast single-click authentication through your verified Google profile.
                  </p>
                </button>

                {/* 3. Guest Collaborator Choice with 30-Day Policy */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMethod('guest');
                    setErrorMsg(null);
                  }}
                  className={`w-full text-left p-4 border transition-all cursor-pointer ${
                    selectedMethod === 'guest'
                      ? 'border-[var(--brand-yellow,#FFC107)] bg-[var(--surface,#ffffff)] shadow-sm'
                      : 'border-[var(--border,#D1CFCF)] hover:border-[var(--brand-yellow,#FFC107)] bg-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[var(--brand-yellow,#FFC107)]" />
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary,#2E2E2E)]">
                        Guest Account
                      </span>
                    </div>
                    {selectedMethod === 'guest' && <CheckCircle2 className="w-4 h-4 text-[var(--brand-yellow,#FFC107)]" />}
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary,#62666D)] mt-2 font-sans">
                    Anonymous session stored locally for 30 days without entering credentials.
                  </p>
                </button>
              </div>
            </div>

            {/* Column 2 Footer Info */}
            <div className="p-3 border border-dashed border-[var(--border,#D1CFCF)] bg-[var(--surface,#ffffff)] text-[11px] text-[var(--text-secondary,#62666D)] space-y-1">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-muted,#62666D)] uppercase font-semibold">
                <Info className="w-3.5 h-3.5 text-[var(--brand-blue,#6FA3EF)]" />
                <span>Single Unified System</span>
              </div>
              <p>
                You never need to hop between sign-in and register forms. Simply enter your credentials and we handle the rest.
              </p>
            </div>
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* COLUMN 3 (md:col-span-7): UNIFIED CREDENTIAL & PROGRESSIVE FORM         */}
          {/* ----------------------------------------------------------------------- */}
          <div className="md:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
            
            {/* Header Status */}
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-coral,#FF6F61)] font-bold">
                  {isNewUserFlow ? 'PROGRESSIVE REGISTRATION' : 'STEP 02 / AUTHENTICATION'}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted,#62666D)] uppercase">
                  {selectedMethod.toUpperCase()} MODE
                </span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text-primary,#2E2E2E)] mt-1">
                {selectedMethod === 'guest'
                  ? '30-Day Guest Pass'
                  : selectedMethod === 'google'
                  ? 'Google Verification'
                  : isNewUserFlow
                  ? 'Complete Your Profile'
                  : 'Welcome Back'}
              </h2>
              <p className="text-xs text-[var(--text-secondary,#62666D)] mt-1">
                {isNewUserFlow
                  ? 'Your account was not found, so we have prepared an instant onboarding profile for you.'
                  : 'Enter your credentials to continue into your Hastivo studio.'}
              </p>
            </div>

            {/* Dynamic Alert Messages */}
            {errorMsg && (
              <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-900 flex items-start gap-2.5 text-xs text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-900 flex items-start gap-2.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* =================================================================== */}
            {/* SUB-VIEW A: GUEST 30-DAY NOTICE & ENTRANCE                          */}
            {/* =================================================================== */}
            {selectedMethod === 'guest' && (
              <div className="space-y-6 my-auto">
                <div className="p-4 border border-[var(--brand-yellow,#FFC107)] bg-[var(--surface-elevated,#F5F6F8)] space-y-3">
                  <div className="flex items-center gap-2 text-[var(--brand-yellow,#FFC107)] font-mono text-xs font-bold uppercase">
                    <Clock className="w-4 h-4" />
                    <span>30-Day Browser Profile Validity Notice</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary,#62666D)] leading-relaxed font-sans">
                    This guest account uses an anonymous Firebase session valid whenever you utilize this specific browser or profile to access Hastivo for <strong>30 days</strong>.
                  </p>
                  <p className="text-xs text-[var(--text-secondary,#62666D)] leading-relaxed font-sans">
                    Within these 30 days, you can upgrade your portal account to a permanent email login at any time without losing your conversation history.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="guestNoticeCheck"
                    checked={guestNoticeAcknowledged}
                    onChange={e => setGuestNoticeAcknowledged(e.target.checked)}
                    className="w-4 h-4 accent-[var(--brand-coral,#FF6F61)] cursor-pointer"
                  />
                  <label htmlFor="guestNoticeCheck" className="text-xs text-[var(--text-primary,#2E2E2E)] cursor-pointer font-medium">
                    I understand this session is stored for 30 days on this device profile.
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleGuestSignIn}
                  disabled={!guestNoticeAcknowledged || isLoading}
                  className="w-full py-3 bg-[var(--text-primary,#2E2E2E)] text-[var(--background,#ffffff)] font-mono text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer shadow-sm"
                >
                  <span>{isLoading ? 'Entering Studio...' : 'Enter as Guest Collaborator'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* =================================================================== */}
            {/* SUB-VIEW B: GOOGLE OAUTH POPUP TRIGGER                              */}
            {/* =================================================================== */}
            {selectedMethod === 'google' && (
              <div className="space-y-6 my-auto">
                <div className="p-4 border border-[var(--border,#D1CFCF)] bg-[var(--surface-elevated,#F5F6F8)] text-xs text-[var(--text-secondary,#62666D)] space-y-2">
                  <span className="font-mono text-[10px] uppercase font-bold text-[var(--brand-blue,#6FA3EF)] block">
                    Google Identity Protocol
                  </span>
                  <p>
                    We check if your Google account already has a password assigned in our records. If this is your first visit, you will be prompted to set an account password for direct access before entering.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignInFlow}
                  disabled={isLoading}
                  className="w-full py-3 bg-[var(--brand-blue,#6FA3EF)] text-white font-mono text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer shadow-sm disabled:opacity-50"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{isLoading ? 'Verifying with Google...' : 'Continue with Google Account'}</span>
                </button>
              </div>
            )}

            {/* =================================================================== */}
            {/* SUB-VIEW C: UNIFIED CREDENTIALS / PROGRESSIVE REGISTRATION FORM     */}
            {/* =================================================================== */}
            {selectedMethod === 'credentials' && (
              <form onSubmit={handlePrimarySubmit} className="space-y-4">
                
                {/* 1. Email or Username Input */}
                <div className="space-y-1.5">
                  <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary,#62666D)] flex items-center justify-between">
                    <span>Email or Username</span>
                    {isNewUserFlow && <span className="text-[10px] text-emerald-600 font-bold">SAVED FOR PROFILE</span>}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={e => setIdentifier(e.target.value)}
                      placeholder="e.g. alex@domain.com or alex_signer"
                      className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)] transition-colors pr-8"
                    />
                    <User className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted,#62666D)]" />
                  </div>
                </div>

                {/* 2. Primary Password Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                      Password
                    </label>
                    {!isNewUserFlow && (
                      <span className="text-[10px] font-mono text-[var(--text-muted,#62666D)]">
                        Minimum 8 Characters
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)] transition-colors pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted,#62666D)] hover:text-[var(--text-primary,#2E2E2E)] cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Checklist (Always helpful for new account creation) */}
                  {isNewUserFlow && (
                    <div className="pt-2 pb-1 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                      <span className={passwordCheck.isLengthOk ? 'text-emerald-600 font-semibold' : 'text-red-500'}>
                        {passwordCheck.isLengthOk ? '✓' : '✗'} 8+ Characters
                      </span>
                      <span className={passwordCheck.hasNumbers ? 'text-emerald-600 font-semibold' : 'text-red-500'}>
                        {passwordCheck.hasNumbers ? '✓' : '✗'} 3+ Numbers ({passwordCheck.counts.numCount}/3)
                      </span>
                      <span className={passwordCheck.hasUpper ? 'text-emerald-600 font-semibold' : 'text-red-500'}>
                        {passwordCheck.hasUpper ? '✓' : '✗'} 2+ Uppercase ({passwordCheck.counts.upperCount}/2)
                      </span>
                      <span className={passwordCheck.hasLower ? 'text-emerald-600 font-semibold' : 'text-red-500'}>
                        {passwordCheck.hasLower ? '✓' : '✗'} 2+ Lowercase ({passwordCheck.counts.lowerCount}/2)
                      </span>
                      <span className={passwordCheck.hasSpecial ? 'text-emerald-600 font-semibold col-span-2' : 'text-red-500 col-span-2'}>
                        {passwordCheck.hasSpecial ? '✓' : '✗'} 1+ Special Character ({passwordCheck.counts.specialCount}/1)
                      </span>
                    </div>
                  )}
                </div>

                {/* =============================================================== */}
                {/* PROGRESSIVELY REVEALED FIELDS FOR NEW USERS                     */}
                {/* =============================================================== */}
                {isNewUserFlow && (
                  <div className="space-y-4 pt-3 border-t border-[var(--border,#D1CFCF)]">
                    
                    {/* Re-enter Password with Character-by-Character Triple-Equality Feedback */}
                    <div className="space-y-1.5">
                      <label className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary,#62666D)] flex items-center justify-between">
                        <span>Re-enter Password</span>
                        <span className="text-[10px] font-mono text-[var(--text-muted,#62666D)]">
                          Auto-Mismatch Highlight
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type={showRePassword ? 'text' : 'password'}
                          required
                          value={rePassword}
                          onChange={e => setRePassword(e.target.value)}
                          placeholder="Re-type matching password"
                          className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)] transition-colors pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRePassword(!showRePassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted,#62666D)] hover:text-[var(--text-primary,#2E2E2E)] cursor-pointer"
                        >
                          {showRePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* REAL-TIME CHARACTER COMPARISON COLOR VISUALIZER */}
                      {rePassword.length > 0 && (
                        <div className="mt-2 p-2 border border-[var(--border,#D1CFCF)] bg-[var(--surface,#ffffff)] space-y-1.5">
                          <div className="flex items-center justify-between font-mono text-[9px] text-[var(--text-muted,#62666D)] uppercase">
                            <span>Character Matching (Green = Equal, Red = Mismatch):</span>
                            <span>{rePassword === password ? '100% MATCH' : 'MISMATCH'}</span>
                          </div>
                          {/* Character bullets / dot pills with exact color indicator */}
                          <div className="flex flex-wrap items-center gap-1 font-mono text-xs">
                            {rePasswordComparison.map(item => (
                              <span
                                key={item.index}
                                className={`px-2 py-0.5 border text-xs font-bold transition-colors ${
                                  item.isMatch
                                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-400'
                                    : 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border-red-400'
                                }`}
                              >
                                {showRePassword ? item.char : '•'}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Full Name & Phone Number */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={e => setFullName(e.target.value)}
                          placeholder="Your Name"
                          className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={e => setPhone(e.target.value)}
                          placeholder="+1 555-0123"
                          className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)]"
                        />
                      </div>
                    </div>

                    {/* Date of Birth (Boundary Value Analysis: 14 to 80) */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                          Date of Birth (Ages 14–80)
                        </label>
                        {dob && (
                          <span className={`font-mono text-[10px] ${validateAgeBVA(dob).valid ? 'text-emerald-600 font-bold' : 'text-red-500'}`}>
                            {validateAgeBVA(dob).valid ? `Age: ${validateAgeBVA(dob).age} yrs (Valid)` : validateAgeBVA(dob).error}
                          </span>
                        )}
                      </div>
                      <input
                        type="date"
                        required
                        value={dob}
                        onChange={e => setDob(e.target.value)}
                        className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)]"
                      />
                    </div>

                    {/* Location & Gender */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                          Location / Region
                        </label>
                        <input
                          type="text"
                          required
                          value={location}
                          onChange={e => setLocation(e.target.value)}
                          placeholder="e.g. New Delhi, India"
                          className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                          Gender
                        </label>
                        <select
                          value={gender}
                          onChange={e => setGender(e.target.value as any)}
                          className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)]"
                        >
                          <option value="not-specified">Prefer not to say</option>
                          <option value="female">Female</option>
                          <option value="male">Male</option>
                          <option value="non-binary">Non-binary</option>
                        </select>
                      </div>
                    </div>

                    {/* Referral & Theme Preference */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                          How did you hear about us?
                        </label>
                        <select
                          value={referral}
                          onChange={e => setReferral(e.target.value)}
                          className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-coral,#FF6F61)]"
                        >
                          <option value="Community / Social">Community / Social</option>
                          <option value="Accessibility Conference">Accessibility Conference</option>
                          <option value="Friend or Colleague">Friend or Colleague</option>
                          <option value="University / Research">University / Research</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                          Preferred Workspace Theme
                        </label>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setUserThemePref('light')}
                            className={`py-1.5 px-2 text-[10px] font-mono border uppercase ${
                              userThemePref === 'light'
                                ? 'border-[var(--brand-coral,#FF6F61)] bg-[var(--brand-coral,#FF6F61)] text-white font-bold'
                                : 'border-[var(--border,#D1CFCF)] text-[var(--text-secondary,#62666D)]'
                            }`}
                          >
                            Light
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserThemePref('dark')}
                            className={`py-1.5 px-2 text-[10px] font-mono border uppercase ${
                              userThemePref === 'dark'
                                ? 'border-[var(--brand-coral,#FF6F61)] bg-[var(--brand-coral,#FF6F61)] text-white font-bold'
                                : 'border-[var(--border,#D1CFCF)] text-[var(--text-secondary,#62666D)]'
                            }`}
                          >
                            Dark
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Form Action Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-[var(--brand-coral,#FF6F61)] text-white font-mono text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer shadow-sm disabled:opacity-50 mt-4"
                >
                  <span>
                    {isLoading
                      ? 'Processing Verification...'
                      : isNewUserFlow
                      ? 'Finalize & Create Unified Account'
                      : 'Sign In to Workspace'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Bottom Help & Switch Notice */}
            <div className="pt-4 border-t border-[var(--border,#D1CFCF)] flex items-center justify-between text-xs text-[var(--text-secondary,#62666D)] font-mono">
              <span className="text-[11px] text-[var(--text-muted,#62666D)]">
                Protected by Hastivo Privacy Engine
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                className="hover:text-[var(--brand-coral,#FF6F61)] transition-colors cursor-pointer"
              >
                TOGGLE THEME ({theme.toUpperCase()})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* GOOGLE FIRST-TIME ACCOUNT PASSWORD PROMPT MODAL                           */}
      {/* ========================================================================= */}
      {googlePromptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[var(--surface,#ffffff)] border border-[var(--border,#D1CFCF)] p-6 sm:p-8 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setGooglePromptOpen(false)}
              className="absolute right-4 top-4 text-[var(--text-muted,#62666D)] hover:text-[var(--text-primary,#2E2E2E)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-blue,#6FA3EF)] font-bold block">
                FIRST-TIME GOOGLE LINKING
              </span>
              <h3 className="font-serif text-2xl font-bold text-[var(--text-primary,#2E2E2E)] mt-1">
                Assign a Direct Account Password
              </h3>
              <p className="text-xs text-[var(--text-secondary,#62666D)] mt-1">
                Before entering the dashboard, please create an account password for your Google profile so you can access Hastivo with either method.
              </p>
            </div>

            <form onSubmit={handleCompleteGooglePassword} className="space-y-4">
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                  Account Password
                </label>
                <div className="relative">
                  <input
                    type={showGooglePass ? 'text' : 'password'}
                    required
                    value={googlePassword}
                    onChange={e => setGooglePassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-blue,#6FA3EF)] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGooglePass(!showGooglePass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted,#62666D)] cursor-pointer"
                  >
                    {showGooglePass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Password checks for Google creation */}
              <div className="grid grid-cols-2 gap-1 font-mono text-[9px]">
                <span className={googlePasswordCheck.isLengthOk ? 'text-emerald-600' : 'text-red-500'}>
                  {googlePasswordCheck.isLengthOk ? '✓' : '✗'} 8+ chars
                </span>
                <span className={googlePasswordCheck.hasNumbers ? 'text-emerald-600' : 'text-red-500'}>
                  {googlePasswordCheck.hasNumbers ? '✓' : '✗'} 3+ numbers
                </span>
                <span className={googlePasswordCheck.hasUpper ? 'text-emerald-600' : 'text-red-500'}>
                  {googlePasswordCheck.hasUpper ? '✓' : '✗'} 2+ uppercase
                </span>
                <span className={googlePasswordCheck.hasLower ? 'text-emerald-600' : 'text-red-500'}>
                  {googlePasswordCheck.hasLower ? '✓' : '✗'} 2+ lowercase
                </span>
                <span className={googlePasswordCheck.hasSpecial ? 'text-emerald-600 col-span-2' : 'text-red-500 col-span-2'}>
                  {googlePasswordCheck.hasSpecial ? '✓' : '✗'} 1+ special char
                </span>
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary,#62666D)]">
                  Re-enter Password
                </label>
                <input
                  type="password"
                  required
                  value={googleRePassword}
                  onChange={e => setGoogleRePassword(e.target.value)}
                  placeholder="Re-type matching password"
                  className="w-full bg-[var(--surface-elevated,#F5F6F8)] text-[var(--text-primary,#2E2E2E)] border border-[var(--border,#D1CFCF)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--brand-blue,#6FA3EF)]"
                />

                {/* Live Character Match for Google */}
                {googleRePassword.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 pt-1 font-mono text-[10px]">
                    {googleRePasswordComparison.map(item => (
                      <span
                        key={item.index}
                        className={`px-1.5 py-0.5 border text-[10px] font-bold ${
                          item.isMatch
                            ? 'bg-emerald-100 text-emerald-700 border-emerald-400'
                            : 'bg-red-100 text-red-700 border-red-400'
                        }`}
                      >
                        •
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-[var(--brand-blue,#6FA3EF)] text-white font-mono text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer shadow-sm"
              >
                <span>Save Password & Enter Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* POST-REGISTRATION TIERED XP REWARD CONTAINER MODAL                        */}
      {/* ========================================================================= */}
      {xpRewardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[var(--surface,#ffffff)] border-2 border-[var(--brand-coral,#FF6F61)] p-6 sm:p-8 space-y-6 shadow-2xl relative rounded-xl">
            {/* Header Badge */}
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-widest text-white bg-[var(--brand-coral,#FF6F61)] px-3 py-1 font-bold rounded-full flex items-center gap-1.5 shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>EXPERIENCE POINTS REWARD CONTAINER</span>
              </span>
              <span className="font-mono text-xs font-bold text-[var(--text-muted,#62666D)]">
                TIER 01 INITIAL REWARD
              </span>
            </div>

            {/* Main Milestone Visual */}
            <div className="text-center space-y-2 py-2">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--brand-coral,#FF6F61)]/10 border-2 border-[var(--brand-coral,#FF6F61)] mx-auto text-[var(--brand-coral,#FF6F61)]">
                <span className="font-serif text-3xl font-extrabold">+{rewardDetails.xp}</span>
                <span className="font-mono text-xs font-bold ml-0.5">XP</span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-[var(--text-primary,#2E2E2E)]">
                {rewardDetails.googleLinked ? 'Full Active Milestone Unlocked!' : 'Profile Registered: 10 Credit Stripes Earned!'}
              </h3>
              <p className="text-xs text-[var(--text-secondary,#62666D)] max-w-md mx-auto leading-relaxed">
                {rewardDetails.message}
              </p>
            </div>

            {/* XP Comparison Strip Container */}
            <div className="p-4 rounded-lg bg-[var(--surface-elevated,#F5F6F8)] border border-[var(--border,#D1CFCF)] space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border,#D1CFCF)]">
                <span className="text-[var(--text-muted,#62666D)] uppercase tracking-wider text-[11px]">Registration Method</span>
                <span className="font-bold text-[var(--text-primary,#2E2E2E)]">Credit Stripes</span>
              </div>

              {/* Row 1: Email + Password Only */}
              <div className={`flex items-center justify-between p-2 rounded ${!rewardDetails.googleLinked ? 'bg-[var(--brand-coral,#FF6F61)]/10 border border-[var(--brand-coral,#FF6F61)]' : 'opacity-60'}`}>
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[var(--brand-coral,#FF6F61)]" />
                  <span>Email, Username & Password Only</span>
                </div>
                <span className="font-bold text-[var(--brand-coral,#FF6F61)]">10 XP</span>
              </div>

              {/* Row 2: Linked Google Account */}
              <div className={`flex items-center justify-between p-2 rounded ${rewardDetails.googleLinked ? 'bg-emerald-500/10 border border-emerald-500' : 'bg-transparent'}`}>
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>Google Account Linked</span>
                </div>
                <span className="font-bold text-emerald-600">20 XP (Full Access)</span>
              </div>
            </div>

            {/* Unlocking Roadmap Notice */}
            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-md text-[11px] text-blue-800 dark:text-blue-300 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <Info className="w-3.5 h-3.5" />
                <span>Feature Availability Milestones</span>
              </div>
              <p>
                • <strong>20 XP</strong> unlocks 3D Kinematics Avatar Studio.<br />
                • <strong>40 XP</strong> unlocks Real-time Camera Sign-to-Text.<br />
                • <strong>150 XP</strong> unlocks AI Orb Intelligent Assistant.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              {!rewardDetails.googleLinked && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await linkGoogleAccount();
                    if (res.success) {
                      setRewardDetails({
                        xp: 20,
                        googleLinked: true,
                        message: 'Google Account successfully linked! You have earned +10 XP (Total: 20 XP) and unlocked 3D Avatar Translation.',
                      });
                    }
                  }}
                  className="w-full py-3 bg-[var(--brand-blue,#6FA3EF)] hover:bg-[var(--brand-blue,#6FA3EF)]/90 text-white font-mono text-xs uppercase tracking-wider font-bold rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Link Google Account Now (+10 XP)</span>
                </button>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setXpRewardModalOpen(false);
                    navigate('/xp-guide');
                  }}
                  className="flex-1 py-2.5 border border-[var(--border,#D1CFCF)] hover:border-[var(--brand-coral,#FF6F61)] text-[var(--text-primary,#2E2E2E)] font-mono text-xs uppercase tracking-wider font-semibold rounded-lg text-center transition-colors"
                >
                  How XP Works Guide
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setXpRewardModalOpen(false);
                    navigate('/dashboard');
                  }}
                  className="flex-1 py-2.5 bg-[var(--text-primary,#2E2E2E)] text-[var(--background,#ffffff)] font-mono text-xs uppercase tracking-wider font-bold rounded-lg hover:opacity-90 transition-opacity"
                >
                  Enter Studio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
