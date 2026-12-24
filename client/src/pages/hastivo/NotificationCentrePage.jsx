import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { Badge, CountBadge } from "@/components/ui/smoothui";
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CheckCheck,
  UserPlus,
  ArrowRight,
  CheckCircle,
  XCircle,
  Sparkles,
  MessageSquare,
  AlertCircle,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { useLanguage } from "@/hooks/useLanguage";

export default function NotificationCentrePage() {
  const navigate = useNavigate();
  const { t, translate } = useLanguage();
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = () => {
    fetch("/api/v1/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.notifications) {
          setNotifications(data.notifications);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await fetch("/api/v1/notifications/mark-read", { method: "POST" });
    } catch {}
  };

  const handleQuickAccept = async (invitationId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/v1/community/invitations/${invitationId}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        loadNotifications();
        navigate({ to: "/hastivo/community" });
      }
    } catch {}
  };

  const handleQuickDecline = async (invitationId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/v1/community/invitations/${invitationId}/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        loadNotifications();
      }
    } catch {}
  };

  return (
    <HastivoUserLayout title="Notifications" subtitle="Alerts, Invitations & Updates">
      <div className="mb-4 flex items-center gap-2">
        <Badge variant="secondary">Inbox</Badge>
        <CountBadge count={0} />
      </div>
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between">
          <AnimatedHeading as="h1" className="font-heading text-3xl font-bold text-foreground">
            Notification Centre
          </AnimatedHeading>
          <GlassButton
            magnetic={true}
            variant="glass"
            size="sm"
            icon={CheckCheck}
            onClick={markAllRead}
          >
            Mark All as Read
          </GlassButton>
        </div>

        <div className="space-y-4">
          {notifications.map((n) => {
            const isInvite = n.type === "group_invitation";

            return (
              <GlassCard
                key={n.notificationId || n.id}
                className={`p-5 transition-all ${
                  !n.isRead ? "border-coral/40 bg-surface/80" : "border-white/5 bg-surface/50"
                }`}
              >
                {isInvite ? (
                  /* Two-Party Group Invitation Card */
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-coral/20 text-coral flex items-center justify-center shrink-0">
                          <UserPlus className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-foreground">{n.title}</h4>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-coral animate-pulse" />
                            )}
                          </div>
                          <p className="text-xs text-text-3 font-mono mt-0.5">
                            Group: {n.relatedGroupName || "Interest Circle"}
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] text-text-3 font-mono">
                        {new Date(n.createdAt || Date.now()).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Invitation Reason & Evidence */}
                    <div className="p-3.5 rounded-2xl bg-surface/60 border border-white/5 space-y-2">
                      <div className="text-xs text-foreground font-medium italic">
                        "{n.invitationReason || n.message}"
                      </div>
                      {n.recommendationEvidence?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {n.recommendationEvidence.map((ev, i) => (
                            <span
                              key={i}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-300 font-mono"
                            >
                              ✓ {ev}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center justify-between pt-1">
                      <Link
                        to={n.actionUrl || `/community/invitations/${n.relatedInvitationId}`}
                        className="text-xs text-coral hover:underline font-semibold flex items-center gap-1"
                      >
                        Inspect Details & Rules <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleQuickDecline(n.relatedInvitationId, e)}
                          className="px-3 py-1.5 rounded-xl border border-white/10 text-xs text-text-3 hover:text-foreground hover:bg-surface/60"
                        >
                          Decline
                        </button>
                        <GlassButton
                          variant="primary"
                          size="sm"
                          icon={CheckCircle}
                          onClick={(e) => handleQuickAccept(n.relatedInvitationId, e)}
                        >
                          Accept
                        </GlassButton>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Standard Notification */
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                          n.isRead ? "bg-transparent" : "bg-coral"
                        }`}
                      />
                      <div>
                        <h4 className="font-bold text-sm text-foreground">{n.title}</h4>
                        <p className="text-xs text-text-2 mt-0.5">{n.message}</p>
                        <span className="text-[10px] text-text-3 font-mono mt-1 block">
                          {new Date(n.createdAt || Date.now()).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      </div>
    </HastivoUserLayout>
  );
}
