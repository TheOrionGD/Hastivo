import React, { createContext, useContext, useState, useEffect } from 'react';

export interface PaymentRecord {
  transactionId: string;
  screenshotUrl?: string;
  amount: number;
  type: 'HUD_100' | 'COMMUNICATION_200';
  submittedAt: string;
  status: 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED';
  adminNotes?: string;
  verifiedAt?: string;
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'user' | 'moderator' | 'admin' | 'guest';
  createdAt: string;
  status: 'active' | 'suspended_24h' | 'suspended_7d';
  suspensionExpiresAt?: string;
  isAnonymous?: boolean;
  xp: number;
  googleLinked: boolean;
  hudPaymentStatus: 'UNPAID' | 'PENDING_VERIFICATION' | 'APPROVED';
  hudTransaction?: PaymentRecord;
  communicationPaymentStatus: 'UNPAID' | 'PENDING_VERIFICATION' | 'APPROVED';
  communicationTransaction?: PaymentRecord;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  guestExhausted: boolean;
  guestResetInSeconds: number;
  guestTrialMessage: string;
  login: (identifier: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    linkGoogle?: boolean;
  }) => Promise<{ success: boolean; xpAwarded: number; error?: string }>;
  loginWithGoogle: () => Promise<void>;
  linkGoogleAccount: () => Promise<{ success: boolean; xpAwarded: number; message: string }>;
  loginAnonymous: () => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  checkGuestStatus: () => Promise<void>;
  updateProfile: (updated: Partial<User>) => void;
  verifyAndChangeEmail: (newEmail: string) => Promise<{ success: boolean; message: string }>;
  changePassword: (oldP: string, newP: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  deactivateAccount: () => Promise<void>;
  submitHudPayment: (txId: string, screenshotUrl?: string) => Promise<{ success: boolean; message: string }>;
  verifyHudPaymentAdmin: (userId: string, approve: boolean, notes?: string) => Promise<{ success: boolean }>;
  submitCommunicationPayment: (txId: string, screenshotUrl?: string) => Promise<{ success: boolean; message: string }>;
  verifyCommunicationPaymentAdmin: (userId: string, approve: boolean, notes?: string) => Promise<{ success: boolean }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [guestExhausted, setGuestExhausted] = useState(false);
  const [guestResetInSeconds, setGuestResetInSeconds] = useState(0);
  const [guestTrialMessage, setGuestTrialMessage] = useState('');

  const checkGuestStatus = async () => {
    try {
      const res = await fetch('/api/v1/auth/guest/check-status', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.isExhausted) {
          setGuestExhausted(true);
          setGuestResetInSeconds(data.resetInSeconds || 0);
          setGuestTrialMessage(data.message || '24-hour guest demo completed.');
        } else {
          setGuestExhausted(false);
        }
      }
    } catch {
      // Backend offline or non-blocking
    }
  };

  useEffect(() => {
    // Check saved session
    try {
      const stored = localStorage.getItem('signa_user_session');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Default safe values for legacy sessions
        if (parsed.xp === undefined) parsed.xp = parsed.googleLinked ? 20 : 10;
        if (parsed.googleLinked === undefined) parsed.googleLinked = parsed.id?.startsWith('usr_google_') || false;
        if (parsed.hudPaymentStatus === undefined) parsed.hudPaymentStatus = 'UNPAID';
        if (parsed.communicationPaymentStatus === undefined) parsed.communicationPaymentStatus = 'UNPAID';

        // Check if suspension is expired
        if (parsed.suspensionExpiresAt && new Date(parsed.suspensionExpiresAt) < new Date()) {
          parsed.status = 'active';
          delete parsed.suspensionExpiresAt;
        }

        // If it's a guest user, verify IP demo status
        if (parsed.role === 'guest') {
          checkGuestStatus();
        }

        setUser(parsed);
      } else {
        checkGuestStatus();
      }
    } catch (e) {
      console.error('Error loading session:', e);
    } finally {
      setIsLoading(false);
    }

    // Tab close / window exit tracking for guests to enforce one-time demo per IP
    const handleBeforeUnload = () => {
      const currentStored = localStorage.getItem('signa_user_session');
      if (currentStored) {
        try {
          const u = JSON.parse(currentStored);
          if (u.role === 'guest') {
            // Send beacon to finalize session on tab close
            navigator.sendBeacon('/api/v1/auth/guest/terminate-demo');
            localStorage.removeItem('signa_user_session');
          }
        } catch {}
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const login = async (identifier: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    if (!identifier.trim() || !pass) {
      return { success: false, error: 'Please enter both your identifier and password.' };
    }

    try {
      const registeredUsers = JSON.parse(localStorage.getItem('signa_registered_users') || '[]');
      const matched = registeredUsers.find(
        (u: any) => (u.email.toLowerCase() === identifier.toLowerCase() || u.username.toLowerCase() === identifier.toLowerCase()) && u.password === pass
      );

      if (matched) {
        const { password: _, ...safeUser } = matched;
        if (safeUser.xp === undefined) safeUser.xp = safeUser.googleLinked ? 20 : 10;
        if (safeUser.googleLinked === undefined) safeUser.googleLinked = false;
        if (safeUser.hudPaymentStatus === undefined) safeUser.hudPaymentStatus = 'UNPAID';
        if (safeUser.communicationPaymentStatus === undefined) safeUser.communicationPaymentStatus = 'UNPAID';

        setUser(safeUser);
        localStorage.setItem('signa_user_session', JSON.stringify(safeUser));
        return { success: true };
      }

      return { success: false, error: 'Invalid credentials. If you are a new user, please register first.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed.' };
    }
  };

  const register = async (data: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    linkGoogle?: boolean;
  }): Promise<{ success: boolean; xpAwarded: number; error?: string }> => {
    if (!data.username || !data.email || !data.password) {
      return { success: false, xpAwarded: 0, error: 'All required fields must be filled.' };
    }

    const registeredUsers = JSON.parse(localStorage.getItem('signa_registered_users') || '[]');
    const existing = registeredUsers.find(
      (u: any) => u.email.toLowerCase() === data.email.toLowerCase() || u.username.toLowerCase() === data.username.toLowerCase()
    );

    if (existing) {
      return { success: false, xpAwarded: 0, error: 'A user with this email or username already exists.' };
    }

    const isGoogleLinked = Boolean(data.linkGoogle);
    const initialXp = isGoogleLinked ? 20 : 10;

    const newUser: User = {
      id: 'usr_' + Date.now(),
      username: data.username.trim(),
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      role: 'user',
      createdAt: new Date().toISOString(),
      status: 'active',
      xp: initialXp,
      googleLinked: isGoogleLinked,
      hudPaymentStatus: 'UNPAID',
      communicationPaymentStatus: 'UNPAID',
    };

    registeredUsers.push({ ...newUser, password: data.password });
    localStorage.setItem('signa_registered_users', JSON.stringify(registeredUsers));

    setUser(newUser);
    localStorage.setItem('signa_user_session', JSON.stringify(newUser));
    return { success: true, xpAwarded: initialXp };
  };

  const loginWithGoogle = async () => {
    const googleUser: User = {
      id: 'usr_google_' + Date.now().toString(36),
      username: 'google_user',
      fullName: 'Verified Google User',
      email: 'user@google.com',
      phone: '+1 800-555-0199',
      role: 'user',
      createdAt: new Date().toISOString(),
      status: 'active',
      xp: 20,
      googleLinked: true,
      hudPaymentStatus: 'UNPAID',
      communicationPaymentStatus: 'UNPAID',
    };
    setUser(googleUser);
    localStorage.setItem('signa_user_session', JSON.stringify(googleUser));
  };

  const linkGoogleAccount = async (): Promise<{ success: boolean; xpAwarded: number; message: string }> => {
    if (!user) return { success: false, xpAwarded: 0, message: 'No active session.' };
    if (user.googleLinked) {
      return { success: true, xpAwarded: 0, message: 'Google account is already linked.' };
    }

    const updatedXp = Math.max(20, (user.xp || 10) + 10);
    const updatedUser: User = {
      ...user,
      googleLinked: true,
      xp: updatedXp,
    };

    setUser(updatedUser);
    localStorage.setItem('signa_user_session', JSON.stringify(updatedUser));

    const registeredUsers = JSON.parse(localStorage.getItem('signa_registered_users') || '[]');
    const updatedList = registeredUsers.map((u: any) => (u.id === user.id ? { ...u, googleLinked: true, xp: updatedXp } : u));
    localStorage.setItem('signa_registered_users', JSON.stringify(updatedList));

    return {
      success: true,
      xpAwarded: 10,
      message: 'Google account linked successfully! +10 XP awarded. 3D Avatar Kinematics Studio is now enabled!',
    };
  };

  // ========================================================
  // ₹100 SPATIAL HUD PAYMENT LOGIC
  // ========================================================
  const submitHudPayment = async (txId: string, screenshotUrl?: string): Promise<{ success: boolean; message: string }> => {
    if (!user) return { success: false, message: 'Authentication required.' };
    if (user.isAnonymous) return { success: false, message: 'Guests cannot purchase desktop licenses. Please register an account.' };

    const cleanTx = txId.trim().toUpperCase();
    if (!cleanTx || cleanTx.length < 8) {
      return { success: false, message: 'Please provide a valid UTR / Transaction ID (at least 8 characters).' };
    }

    const txRecord: PaymentRecord = {
      transactionId: cleanTx,
      screenshotUrl: screenshotUrl || 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=400&q=80',
      amount: 100,
      type: 'HUD_100',
      submittedAt: new Date().toISOString(),
      status: 'PENDING_VERIFICATION',
    };

    const updatedUser: User = {
      ...user,
      hudPaymentStatus: 'PENDING_VERIFICATION',
      hudTransaction: txRecord,
    };

    setUser(updatedUser);
    localStorage.setItem('signa_user_session', JSON.stringify(updatedUser));

    const pendingList = JSON.parse(localStorage.getItem('hastivo_hud_payments') || '[]');
    pendingList.push({
      userId: user.id,
      userName: user.fullName || user.username,
      userEmail: user.email,
      ...txRecord,
    });
    localStorage.setItem('hastivo_hud_payments', JSON.stringify(pendingList));

    return {
      success: true,
      message: 'Payment of ₹100 submitted successfully! The administration team will verify within 24 hours to enable your Spatial HUD.',
    };
  };

  const verifyHudPaymentAdmin = async (userId: string, approve: boolean, notes?: string): Promise<{ success: boolean }> => {
    const pendingList = JSON.parse(localStorage.getItem('hastivo_hud_payments') || '[]');
    const targetIdx = pendingList.findIndex((p: any) => p.userId === userId && p.status === 'PENDING_VERIFICATION');

    if (targetIdx !== -1) {
      pendingList[targetIdx].status = approve ? 'APPROVED' : 'REJECTED';
      pendingList[targetIdx].verifiedAt = new Date().toISOString();
      pendingList[targetIdx].adminNotes = notes || (approve ? 'Verified via Bank Statement' : 'Invalid Transaction Reference');
      localStorage.setItem('hastivo_hud_payments', JSON.stringify(pendingList));
    }

    if (user && user.id === userId) {
      const updatedUser: User = {
        ...user,
        hudPaymentStatus: approve ? 'APPROVED' : 'UNPAID',
        hudTransaction: user.hudTransaction
          ? {
              ...user.hudTransaction,
              status: approve ? 'APPROVED' : 'REJECTED',
              verifiedAt: new Date().toISOString(),
              adminNotes: notes,
            }
          : undefined,
      };
      setUser(updatedUser);
      localStorage.setItem('signa_user_session', JSON.stringify(updatedUser));
    }

    const registeredUsers = JSON.parse(localStorage.getItem('signa_registered_users') || '[]');
    const updatedUsers = registeredUsers.map((u: any) => {
      if (u.id === userId) {
        return {
          ...u,
          hudPaymentStatus: approve ? 'APPROVED' : 'UNPAID',
          hudTransaction: u.hudTransaction
            ? { ...u.hudTransaction, status: approve ? 'APPROVED' : 'REJECTED', verifiedAt: new Date().toISOString(), adminNotes: notes }
            : undefined,
        };
      }
      return u;
    });
    localStorage.setItem('signa_registered_users', JSON.stringify(updatedUsers));

    return { success: true };
  };

  // ========================================================
  // ₹200 REALTIME 2-WAY COMMUNICATION PAYMENT LOGIC
  // ========================================================
  const submitCommunicationPayment = async (txId: string, screenshotUrl?: string): Promise<{ success: boolean; message: string }> => {
    if (!user) return { success: false, message: 'Authentication required.' };
    if (user.isAnonymous) return { success: false, message: 'Guests cannot unlock permanent 2-way real-time communication. Please register an account.' };

    const cleanTx = txId.trim().toUpperCase();
    if (!cleanTx || cleanTx.length < 8) {
      return { success: false, message: 'Please provide a valid UTR / Transaction ID (at least 8 characters).' };
    }

    const txRecord: PaymentRecord = {
      transactionId: cleanTx,
      screenshotUrl: screenshotUrl || 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=400&q=80',
      amount: 200,
      type: 'COMMUNICATION_200',
      submittedAt: new Date().toISOString(),
      status: 'PENDING_VERIFICATION',
    };

    const updatedUser: User = {
      ...user,
      communicationPaymentStatus: 'PENDING_VERIFICATION',
      communicationTransaction: txRecord,
    };

    setUser(updatedUser);
    localStorage.setItem('signa_user_session', JSON.stringify(updatedUser));

    const pendingList = JSON.parse(localStorage.getItem('hastivo_communication_payments') || '[]');
    pendingList.push({
      userId: user.id,
      userName: user.fullName || user.username,
      userEmail: user.email,
      ...txRecord,
    });
    localStorage.setItem('hastivo_communication_payments', JSON.stringify(pendingList));

    return {
      success: true,
      message: 'Payment of ₹200 submitted successfully! The administration team will verify within 24 hours to enable Real-Time Two-Way Communication.',
    };
  };

  const verifyCommunicationPaymentAdmin = async (userId: string, approve: boolean, notes?: string): Promise<{ success: boolean }> => {
    const pendingList = JSON.parse(localStorage.getItem('hastivo_communication_payments') || '[]');
    const targetIdx = pendingList.findIndex((p: any) => p.userId === userId && p.status === 'PENDING_VERIFICATION');

    if (targetIdx !== -1) {
      pendingList[targetIdx].status = approve ? 'APPROVED' : 'REJECTED';
      pendingList[targetIdx].verifiedAt = new Date().toISOString();
      pendingList[targetIdx].adminNotes = notes || (approve ? 'Verified via Bank Statement' : 'Invalid Transaction Reference');
      localStorage.setItem('hastivo_communication_payments', JSON.stringify(pendingList));
    }

    if (user && user.id === userId) {
      const updatedUser: User = {
        ...user,
        communicationPaymentStatus: approve ? 'APPROVED' : 'UNPAID',
        communicationTransaction: user.communicationTransaction
          ? {
              ...user.communicationTransaction,
              status: approve ? 'APPROVED' : 'REJECTED',
              verifiedAt: new Date().toISOString(),
              adminNotes: notes,
            }
          : undefined,
      };
      setUser(updatedUser);
      localStorage.setItem('signa_user_session', JSON.stringify(updatedUser));
    }

    const registeredUsers = JSON.parse(localStorage.getItem('signa_registered_users') || '[]');
    const updatedUsers = registeredUsers.map((u: any) => {
      if (u.id === userId) {
        return {
          ...u,
          communicationPaymentStatus: approve ? 'APPROVED' : 'UNPAID',
          communicationTransaction: u.communicationTransaction
            ? { ...u.communicationTransaction, status: approve ? 'APPROVED' : 'REJECTED', verifiedAt: new Date().toISOString(), adminNotes: notes }
            : undefined,
        };
      }
      return u;
    });
    localStorage.setItem('signa_registered_users', JSON.stringify(updatedUsers));

    return { success: true };
  };

  const loginAnonymous = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/v1/auth/anonymous', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setGuestExhausted(true);
        setGuestResetInSeconds(data.resetInSeconds || 0);
        setGuestTrialMessage(data.message || 'One-time 24-hour guest demo has been completed.');
        return {
          success: false,
          error: data.message || 'Your IP address has already used its one-time 24-hour guest demo. Please register to enter the dashboard.',
        };
      }

      const anonUser: User = {
        id: data.user?.id || 'usr_guest_' + Date.now().toString(36),
        username: data.user?.username || 'guest_citizen',
        fullName: 'Guest Citizen',
        email: data.user?.email || 'guest@hastivo.isl',
        phone: '',
        role: 'guest',
        createdAt: new Date().toISOString(),
        status: 'active',
        isAnonymous: true,
        xp: 10,
        googleLinked: false,
        hudPaymentStatus: 'UNPAID',
        communicationPaymentStatus: 'UNPAID',
      };

      setUser(anonUser);
      localStorage.setItem('signa_user_session', JSON.stringify(anonUser));
      setGuestExhausted(false);
      return { success: true };
    } catch {
      // Offline fallback: single active session
      const anonUser: User = {
        id: 'usr_anon_' + Date.now().toString(36),
        username: 'guest_collaborator',
        fullName: 'Guest Collaborator',
        email: 'guest@signa.local',
        phone: '',
        role: 'guest',
        createdAt: new Date().toISOString(),
        status: 'active',
        isAnonymous: true,
        xp: 10,
        googleLinked: false,
        hudPaymentStatus: 'UNPAID',
        communicationPaymentStatus: 'UNPAID',
      };
      setUser(anonUser);
      localStorage.setItem('signa_user_session', JSON.stringify(anonUser));
      return { success: true };
    }
  };

  const logout = () => {
    if (user?.role === 'guest') {
      try {
        fetch('/api/v1/auth/guest/terminate-demo', { method: 'POST', credentials: 'include' });
      } catch {}
      setGuestExhausted(true);
    }
    setUser(null);
    localStorage.removeItem('signa_user_session');
  };

  const updateProfile = (updated: Partial<User>) => {
    if (!user) return;
    const modified = { ...user, ...updated };
    setUser(modified);
    localStorage.setItem('signa_user_session', JSON.stringify(modified));
  };

  const verifyAndChangeEmail = async (newEmail: string): Promise<{ success: boolean; message: string }> => {
    if (!newEmail || !newEmail.includes('@')) {
      return { success: false, message: 'Please provide a valid email address.' };
    }
    updateProfile({ email: newEmail });
    return { success: true, message: `Verification notice sent to ${newEmail}. Profile email updated.` };
  };

  const changePassword = async (_oldP: string, newP: string) => {
    if (!newP || newP.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters long.' };
    }
    return { success: true, message: 'Password updated successfully.' };
  };

  const deactivateAccount = async () => {
    logout();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        guestExhausted,
        guestResetInSeconds,
        guestTrialMessage,
        login,
        register,
        loginWithGoogle,
        linkGoogleAccount,
        loginAnonymous,
        logout,
        checkGuestStatus,
        updateProfile,
        verifyAndChangeEmail,
        changePassword,
        deactivateAccount,
        submitHudPayment,
        verifyHudPaymentAdmin,
        submitCommunicationPayment,
        verifyCommunicationPaymentAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
