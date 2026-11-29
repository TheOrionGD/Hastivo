import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Clock,
  UserX,
  CheckCircle,
  FileText,
  Search,
  Filter,
  X,
  Mail,
  History,
} from 'lucide-react';
import {
  PerCharacterRise,
  PerWordCrossfade,
  ShineText,
  ScrambleHover,
  RevealText,
} from '../components/ui/smoothui';

interface FlaggedItem {
  id: string;
  sourceType: 'Manual Text' | 'Speech Transcript' | 'Recognized Signs' | 'Generated Sentence';
  category: 'HARASSMENT' | 'HATE_SPEECH' | 'INAPPROPRIATE' | 'SPAM' | 'SECURITY';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  timestamp: string;
  userRef: string;
  evidence: string;
  confidence: number;
  status: 'PENDING_REVIEW' | 'RESOLVED_SAFE' | 'SUSPENDED_24H' | 'SUSPENDED_7D';
  notes?: string;
}

interface AuditLogEntry {
  id: string;
  timestamp: string;
  moderator: string;
  targetUser: string;
  action: string;
  reason: string;
  expiresAt?: string;
}

export const ModerationPage: React.FC = () => {
  const { user, verifyHudPaymentAdmin, verifyCommunicationPaymentAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'CONTENT_MODERATION' | 'HUD_PAYMENTS' | 'COMMUNICATION_PAYMENTS' | 'IP_INTELLIGENCE'>('CONTENT_MODERATION');

  const [flaggedItems, setFlaggedItems] = useState<FlaggedItem[]>([]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [ipTelemetry, setIpTelemetry] = useState<{
    totalTrials24h: number;
    activeDemoCount: number;
    exitedCount: number;
    trials: any[];
  } | null>(null);

  // HUD Payments Review Queue
  const [hudPayments, setHudPayments] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('hastivo_hud_payments') || '[]');
    } catch {
      return [];
    }
  });

  // Communication Payments Review Queue
  const [communicationPayments, setCommunicationPayments] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('hastivo_communication_payments') || '[]');
    } catch {
      return [];
    }
  });

  const [selectedItem, setSelectedItem] = useState<FlaggedItem | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  const handleVerifyPayment = async (userId: string, approve: boolean) => {
    await verifyHudPaymentAdmin(userId, approve);
    const updated = JSON.parse(localStorage.getItem('hastivo_hud_payments') || '[]');
    setHudPayments(updated);
    setActionSuccessMsg(
      approve
        ? `Payment approved successfully! User (${userId}) now has Spatial HUD activated.`
        : `Payment rejected for user (${userId}).`
    );
  };

  const handleVerifyCommPayment = async (userId: string, approve: boolean) => {
    await verifyCommunicationPaymentAdmin(userId, approve);
    const updated = JSON.parse(localStorage.getItem('hastivo_communication_payments') || '[]');
    setCommunicationPayments(updated);
    setActionSuccessMsg(
      approve
        ? `₹200 Payment approved successfully! User (${userId}) now has Real-Time Communication unlocked.`
        : `₹200 Payment rejected for user (${userId}).`
    );
  };

  // Administrative actions
  const applyAction = (actionType: 'SUSPEND_24H' | 'SUSPEND_7D' | 'MARK_SAFE') => {
    if (!selectedItem) return;

    if (actionType === 'MARK_SAFE') {
      const updated = flaggedItems.map(f =>
        f.id === selectedItem.id ? { ...f, status: 'RESOLVED_SAFE' as const } : f
      );
      setFlaggedItems(updated);
      setActionSuccessMsg(`Item ${selectedItem.id} marked as safe and dismissed.`);
    } else {
      const durationHours = actionType === 'SUSPEND_24H' ? 24 : 168;
      const expiry = new Date(Date.now() + durationHours * 3600 * 1000).toISOString();
      const newStatus = actionType === 'SUSPEND_24H' ? ('SUSPENDED_24H' as const) : ('SUSPENDED_7D' as const);

      const updated = flaggedItems.map(f =>
        f.id === selectedItem.id ? { ...f, status: newStatus } : f
      );
      setFlaggedItems(updated);

      // Record in audit log
      const newLog: AuditLogEntry = {
        id: 'log_' + Date.now(),
        timestamp: new Date().toISOString(),
        moderator: user?.email || 'admin@signa.org',
        targetUser: selectedItem.userRef,
        action: actionType === 'SUSPEND_24H' ? 'Temporary 24h Block' : 'Temporary 7-Day Suspension',
        reason: actionReason || 'Violation of community communication guidelines',
        expiresAt: expiry,
      };
      setAuditLog([newLog, ...auditLog]);

      setActionSuccessMsg(
        `User ${selectedItem.userRef} placed on ${
          actionType === 'SUSPEND_24H' ? '24-hour' : '7-day'
        } temporary restriction. Expiry: ${new Date(expiry).toLocaleString()}. Email notice queued.`
      );
    }

    setTimeout(() => {
      setSelectedItem(null);
      setActionReason('');
      setActionSuccessMsg(null);
    }, 3000);
  };

  const filteredItems = flaggedItems.filter(f => {
    if (filterSeverity === 'ALL') return true;
    return f.severity === filterSeverity;
  });

  return (
    <div className="relative min-h-[calc(100vh-4rem)] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 z-10 space-y-10">
      {/* Top Header */}
      <div className="space-y-4 hairline-border-b pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--brand-yellow)] font-bold">
              <ScrambleHover duration={500}>ADMINISTRATION • CONTENT MODERATION CONSOLE</ScrambleHover>
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              <PerCharacterRise delay={100} stagger={25}>
                Safety & Moderation Review
              </PerCharacterRise>
            </h1>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-tertiary)]">
            <ShieldAlert className="w-4 h-4 text-[var(--brand-yellow)]" />
            <span>
              <ShineText baseColor="var(--text-tertiary)" shineColor="var(--brand-yellow)">
                HUMAN-IN-THE-LOOP AUDIT
              </ShineText>
            </span>
          </div>
        </div>

        <div className="text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          <PerWordCrossfade delay={200} stagger={30}>
            Review automated safety signals generated during sign-to-text, speech recognition, and real-time dialogue. Automated flags are signals requiring human assessment before temporary protective restrictions are applied.
          </PerWordCrossfade>
        </div>
      </div>

      {actionSuccessMsg && (
        <div className="p-4 bg-[var(--brand-blue)]/10 border border-[var(--brand-blue)] text-xs font-mono text-[var(--brand-blue)] flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Navigation Tab Bar */}
      <div className="flex items-center gap-3 border-b border-[var(--border)] pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveTab('CONTENT_MODERATION')}
          className={`px-4 py-2 uppercase font-bold cursor-pointer transition-colors ${
            activeTab === 'CONTENT_MODERATION'
              ? 'bg-[var(--brand-yellow)] text-black border border-[var(--brand-yellow)]'
              : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Safety & Content Audit ({filteredItems.length})
        </button>
        <button
          onClick={() => setActiveTab('HUD_PAYMENTS')}
          className={`px-4 py-2 uppercase font-bold cursor-pointer transition-colors flex items-center gap-2 ${
            activeTab === 'HUD_PAYMENTS'
              ? 'bg-[var(--brand-coral,#FF6F61)] text-white border border-[var(--brand-coral,#FF6F61)]'
              : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <span>₹100 Spatial HUD Payments</span>
          <span className="px-1.5 py-0.2 bg-white/20 text-white rounded text-[10px]">
            {hudPayments.filter((p: any) => p.status === 'PENDING_VERIFICATION').length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('COMMUNICATION_PAYMENTS')}
          className={`px-4 py-2 uppercase font-bold cursor-pointer transition-colors flex items-center gap-2 ${
            activeTab === 'COMMUNICATION_PAYMENTS'
              ? 'bg-[var(--brand-blue,#6FA3EF)] text-white border border-[var(--brand-blue,#6FA3EF)]'
              : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <span>₹200 2-Way Comm Payments</span>
          <span className="px-1.5 py-0.2 bg-white/20 text-white rounded text-[10px]">
            {communicationPayments.filter((p: any) => p.status === 'PENDING_VERIFICATION').length}
          </span>
        </button>
        <button
          onClick={async () => {
            setActiveTab('IP_INTELLIGENCE');
            try {
              const res = await fetch('/api/v1/admin/ip-intelligence', {
                headers: { Authorization: `Bearer ${localStorage.getItem('signa_token') || ''}` },
              });
              if (res.ok) {
                const data = await res.json();
                setIpTelemetry(data);
              }
            } catch {}
          }}
          className={`px-4 py-2 uppercase font-bold cursor-pointer transition-colors flex items-center gap-2 ${
            activeTab === 'IP_INTELLIGENCE'
              ? 'bg-purple-600 text-white border border-purple-600'
              : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <span>IP & 24h Guest Telemetry</span>
        </button>
      </div>

      {activeTab === 'HUD_PAYMENTS' ? (
        <div className="space-y-6">
          <div className="p-4 bg-[var(--surface)] hairline-border space-y-2">
            <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">
              Cross-Platform Desktop HUD Verification Queue
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Review user-submitted UPI reference codes and attached transaction screenshots. Once approved, the user's desktop application enables the floating HUD.
            </p>
          </div>

          <div className="divide-y divide-[var(--border)] bg-[var(--surface)] hairline-border">
            {hudPayments.length === 0 ? (
              <div className="p-12 text-center text-xs font-mono text-[var(--text-tertiary)]">
                NO PAYMENT SUBMISSIONS RECORDED YET
              </div>
            ) : (
              hudPayments.map((payment: any, index: number) => (
                <div key={index} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1.5 font-mono text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text-primary)]">{payment.userName}</span>
                      <span className="text-[var(--text-tertiary)]">({payment.userEmail})</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        payment.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : payment.status === 'REJECTED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {payment.status}
                      </span>
                    </div>

                    <div className="text-[var(--text-secondary)] text-[11px] space-y-0.5 font-sans">
                      <div>UTR / Transaction ID: <strong className="font-mono text-emerald-600">{payment.transactionId}</strong></div>
                      <div>Amount: <strong>₹{payment.amount} INR</strong> &bull; Submitted: {new Date(payment.submittedAt).toLocaleString()}</div>
                    </div>
                  </div>

                  {payment.screenshotUrl && (
                    <div className="shrink-0">
                      <a href={payment.screenshotUrl} target="_blank" rel="noreferrer" className="block p-1 border border-[var(--border)] bg-white rounded max-w-[120px]">
                        <img src={payment.screenshotUrl} alt="Transaction Screenshot" className="h-16 w-full object-contain" />
                        <span className="block text-[9px] font-mono text-center text-zinc-600 mt-1">VIEW PROOF</span>
                      </a>
                    </div>
                  )}

                  {payment.status === 'PENDING_VERIFICATION' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleVerifyPayment(payment.userId, true)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs uppercase font-bold rounded shadow-xs cursor-pointer"
                      >
                        Approve & Unlock HUD
                      </button>
                      <button
                        onClick={() => handleVerifyPayment(payment.userId, false)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-xs uppercase font-bold rounded shadow-xs cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : activeTab === 'COMMUNICATION_PAYMENTS' ? (
        <div className="space-y-6">
          <div className="p-4 bg-[var(--surface)] hairline-border space-y-2">
            <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">
              Real-Time Two-Way Communication Verification Queue (₹200)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Verify transactions submitted by users for permanent bidirectional sign-to-voice and voice-to-sign access.
            </p>
          </div>

          <div className="divide-y divide-[var(--border)] bg-[var(--surface)] hairline-border">
            {communicationPayments.length === 0 ? (
              <div className="p-12 text-center text-xs font-mono text-[var(--text-tertiary)]">
                NO ₹200 PAYMENT SUBMISSIONS RECORDED YET
              </div>
            ) : (
              communicationPayments.map((payment: any, index: number) => (
                <div key={index} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1.5 font-mono text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text-primary)]">{payment.userName}</span>
                      <span className="text-[var(--text-tertiary)]">({payment.userEmail})</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        payment.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : payment.status === 'REJECTED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {payment.status}
                      </span>
                    </div>

                    <div className="text-[var(--text-secondary)] text-[11px] space-y-0.5 font-sans">
                      <div>UTR / Transaction ID: <strong className="font-mono text-cyan-600">{payment.transactionId}</strong></div>
                      <div>Amount: <strong>₹{payment.amount} INR</strong> &bull; Submitted: {new Date(payment.submittedAt).toLocaleString()}</div>
                    </div>
                  </div>

                  {payment.screenshotUrl && (
                    <div className="shrink-0">
                      <a href={payment.screenshotUrl} target="_blank" rel="noreferrer" className="block p-1 border border-[var(--border)] bg-white rounded max-w-[120px]">
                        <img src={payment.screenshotUrl} alt="Transaction Screenshot" className="h-16 w-full object-contain" />
                        <span className="block text-[9px] font-mono text-center text-zinc-600 mt-1">VIEW PROOF</span>
                      </a>
                    </div>
                  )}

                  {payment.status === 'PENDING_VERIFICATION' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleVerifyCommPayment(payment.userId, true)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs uppercase font-bold rounded shadow-xs cursor-pointer"
                      >
                        Approve & Unlock 2-Way Comm
                      </button>
                      <button
                        onClick={() => handleVerifyCommPayment(payment.userId, false)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-xs uppercase font-bold rounded shadow-xs cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : activeTab === 'IP_INTELLIGENCE' ? (
        <div className="space-y-6">
          <div className="p-4 bg-[var(--surface)] hairline-border space-y-2">
            <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">
              IP Address Telemetry & One-Time 24h Guest Demos
            </h3>
            <p className="text-xs text-[var(--text-secondary)] font-mono">
              Enforces strictly one active demo trial per client IP per 24 hours. Exited or closed guest sessions require registration.
            </p>
          </div>

          {/* Metric cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-[var(--surface)] hairline-border">
              <div className="text-xs font-mono text-[var(--text-tertiary)] uppercase">24h IP Trials Attempted</div>
              <div className="text-2xl font-bold font-mono text-[var(--brand-yellow)] mt-1">{ipTelemetry?.totalTrials24h || 0}</div>
            </div>
            <div className="p-4 bg-[var(--surface)] hairline-border">
              <div className="text-xs font-mono text-[var(--text-tertiary)] uppercase">Active Live Demos</div>
              <div className="text-2xl font-bold font-mono text-emerald-500 mt-1">{ipTelemetry?.activeDemoCount || 0}</div>
            </div>
            <div className="p-4 bg-[var(--surface)] hairline-border">
              <div className="text-xs font-mono text-[var(--text-tertiary)] uppercase">Exited / Exhausted IPs</div>
              <div className="text-2xl font-bold font-mono text-rose-500 mt-1">{ipTelemetry?.exitedCount || 0}</div>
            </div>
          </div>

          <div className="divide-y divide-[var(--border)] bg-[var(--surface)] hairline-border">
            {(!ipTelemetry?.trials || ipTelemetry.trials.length === 0) ? (
              <div className="p-8 text-center text-[var(--text-secondary)] font-mono text-xs">
                No IP guest trials recorded in the last 24 hours.
              </div>
            ) : (
              ipTelemetry.trials.map((trial: any, idx: number) => (
                <div key={idx} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--text-primary)]">{trial.maskedIp}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-white/10 text-[var(--text-tertiary)]">{trial.ipVersion}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] ${trial.hasExited ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {trial.hasExited ? 'EXHAUSTED (REGISTRATION REQUIRED)' : 'ACTIVE DEMO'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-tertiary)] mt-1">
                      Started: {new Date(trial.trialUsedAt).toLocaleString()}
                      {trial.sessionExitedAt && ` • Exited: ${new Date(trial.sessionExitedAt).toLocaleString()}`}
                    </div>
                  </div>
                  <div className="text-right text-[10px] text-[var(--text-tertiary)]">
                    Resets in: {Math.max(0, Math.round((new Date(trial.expireAt).getTime() - Date.now()) / 60000))} mins
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="flex items-center justify-between font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-tertiary)]">FILTER SEVERITY:</span>
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(sev => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-2.5 py-1 cursor-pointer border transition-colors ${
                filterSeverity === sev
                  ? 'bg-[var(--text-primary)] text-[var(--background)] font-bold border-[var(--text-primary)]'
                  : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)]'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <span className="text-[var(--text-tertiary)]">
          {filteredItems.length} ITEMS PENDING / RESOLVED
        </span>
      </div>

      {/* Main Review Table (Swiss Grid aligned list) */}
      <div className="divide-y divide-[var(--border)] bg-[var(--surface)] hairline-border">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--surface-secondary)]/40 transition-colors"
          >
            <div className="space-y-1.5 flex-1 pr-4">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="text-[var(--text-primary)] font-bold">{item.id}</span>
                <span className="text-[var(--text-tertiary)]">&bull;</span>
                <span className="text-[var(--brand-blue)] font-bold">{item.sourceType}</span>
                <span className="text-[var(--text-tertiary)]">&bull;</span>
                <span
                  className={`font-bold uppercase ${
                    item.severity === 'CRITICAL' || item.severity === 'HIGH'
                      ? 'text-[var(--brand-coral)]'
                      : 'text-[var(--brand-yellow)]'
                  }`}
                >
                  [{item.category} / {item.severity}]
                </span>
                <span className="text-[var(--text-tertiary)]">&bull;</span>
                <span className="text-[var(--text-tertiary)]">User: {item.userRef}</span>
              </div>

              <p className="text-sm font-sans text-[var(--text-primary)] leading-relaxed">
                "{item.evidence}"
              </p>

              <div className="flex items-center gap-4 font-mono text-[11px] text-[var(--text-tertiary)]">
                <span>Confidence: {(item.confidence * 100).toFixed(0)}%</span>
                <span>Time: {new Date(item.timestamp).toLocaleString()}</span>
                <span
                  className={
                    item.status === 'PENDING_REVIEW'
                      ? 'text-[var(--brand-yellow)] font-bold'
                      : 'text-[var(--brand-blue)]'
                  }
                >
                  Status: {item.status}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedItem(item)}
              className="px-4 py-2 bg-[var(--background)] border border-[var(--border)] hover:border-[var(--brand-coral)] text-xs font-mono uppercase text-[var(--text-primary)] cursor-pointer shrink-0"
            >
              Review Case
            </button>
          </div>
        ))}
      </div>

      {/* Case Review Modal with Administrative Actions */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-[var(--surface)] hairline-border p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between hairline-border-b pb-4">
              <div className="space-y-1">
                <span className="font-mono text-xs text-[var(--brand-yellow)] font-bold uppercase">
                  MODERATION ACTION PANEL &bull; CASE {selectedItem.id}
                </span>
                <div className="font-mono text-xs text-[var(--text-tertiary)]">
                  Subject Ref: {selectedItem.userRef} &bull; Channel: {selectedItem.sourceType}
                </div>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer border border-[var(--border)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-tertiary)] block">
                Reported Evidence:
              </span>
              <p className="p-4 bg-[var(--background)] border border-[var(--border)] text-sm font-sans text-[var(--text-primary)] leading-relaxed">
                "{selectedItem.evidence}"
              </p>
            </div>

            <div className="space-y-2 font-mono text-xs">
              <label className="text-[var(--text-secondary)] uppercase block">
                Administrative Justification / Reason:
              </label>
              <textarea
                rows={2}
                value={actionReason}
                onChange={e => setActionReason(e.target.value)}
                placeholder="Detail the rationale for restriction or dismissal..."
                className="w-full bg-[var(--background)] text-[var(--text-primary)] border border-[var(--border)] p-3 focus:outline-none focus:border-[var(--brand-coral)]"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2 hairline-border-t flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <button
                onClick={() => applyAction('MARK_SAFE')}
                className="px-4 py-2 bg-[var(--background)] border border-[var(--border)] hover:border-[var(--brand-blue)] text-[var(--text-primary)] cursor-pointer"
              >
                Dismiss / Mark Safe
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => applyAction('SUSPEND_24H')}
                  className="px-4 py-2 bg-[var(--brand-yellow)] text-black font-semibold hover:opacity-90 cursor-pointer"
                >
                  Temporary 24h Block
                </button>
                <button
                  onClick={() => applyAction('SUSPEND_7D')}
                  className="px-4 py-2 bg-[var(--brand-coral)] text-white font-semibold hover:opacity-90 cursor-pointer"
                >
                  7-Day Suspension
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Administrative Audit Log */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 hairline-border-b pb-3">
          <History className="w-4 h-4 text-[var(--text-tertiary)]" />
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Audit Log (Enforcement Records)
          </h3>
        </div>

        <div className="divide-y divide-[var(--border)] bg-[var(--surface)] hairline-border text-xs font-mono">
          {auditLog.map(log => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[var(--brand-coral)] font-bold">{log.action}</span>
                  <span className="text-[var(--text-tertiary)]">&bull; Target: {log.targetUser}</span>
                  <span className="text-[var(--text-tertiary)]">&bull; Mod: {log.moderator}</span>
                </div>
                <div className="text-[var(--text-secondary)] font-sans">Reason: {log.reason}</div>
              </div>
              <div className="text-[var(--text-tertiary)] text-[11px] shrink-0">
                {new Date(log.timestamp).toLocaleString()}
                {log.expiresAt && ` &bull; Exp: ${new Date(log.expiresAt).toLocaleDateString()}`}
              </div>
            </div>
          ))}
        </div>
      </div>
      </>
      )}
    </div>
  );
};
