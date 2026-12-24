import React, { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedAvatarGroup, Badge } from "@/components/ui/smoothui";
import {
  Users,
  Radio,
  MessageSquare,
  Sparkles,
  BookOpen,
  Calendar,
  Plus,
  Send,
  EyeOff,
  Lock,
  Globe,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Share2,
  Heart,
  ThumbsUp,
  AlertTriangle,
  UserPlus,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { useLanguage } from "@/hooks/useLanguage";
import { GlassButton } from "@/components/glass/GlassControls";
import { GroupWorkspace } from "@/components/community/GroupWorkspace";
import { GroupInviteModal } from "@/components/community/GroupInviteModal";
import { detectPhoneNumber } from "@/utils/phoneNumberDetector";
import { useSentimentModeration } from "@/hooks/useSentimentModeration";

const COMMUNITY_TEMPLATES = [
  { id: "general", label: "Discussion", icon: MessageSquare },
  { id: "question", label: "Ask Question", icon: HelpCircle },
  { id: "knowledge", label: "Share Knowledge", icon: BookOpen },
  { id: "learning_progress", label: "Learning Progress", icon: Sparkles },
  { id: "challenge", label: "Challenge", icon: Calendar },
];

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState("feed"); // 'feed' | 'channels' | 'groups' | 'discussions'
  const [posts, setPosts] = useState([]);
  const [channels, setChannels] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [followedChannels, setFollowedChannels] = useState({});
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentError, setCommentError] = useState("");

  // Post Composer State
  const [postTemplate, setPostTemplate] = useState("general");
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [phoneWarning, setPhoneWarning] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    setText: setModerationText,
    score: sentimentScore,
    allowPost,
    isChecking: isCheckingSentiment,
    reason: sentimentReason,
  } = useSentimentModeration("");

  const isSentimentBlocked = Boolean(postContent.trim()) && !isCheckingSentiment && (sentimentScore === -1 || !allowPost);
  const isPostBlocked = Boolean(phoneWarning) || isSentimentBlocked;

  // Load Feed, Channels, Groups
  useEffect(() => {
    fetch("/api/v1/community/feed")
      .then((r) => r.json())
      .then((d) => {
        if (d?.posts) setPosts(d.posts);
      })
      .catch(() => {});

    fetch("/api/v1/community/channels")
      .then((r) => r.json())
      .then((d) => {
        if (d?.channels) setChannels(d.channels);
      })
      .catch(() => {});

    fetch("/api/v1/community/groups")
      .then((r) => r.json())
      .then((d) => {
        if (d?.groups) {
          setGroups(d.groups);
          if (d.groups.length > 0 && !selectedGroup) {
            setSelectedGroup(d.groups[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Post Content Change with Phone Number Guard
  const handleContentChange = (e) => {
    const val = e.target.value;
    setPostContent(val);
    setModerationText(val);
    const check = detectPhoneNumber(val);
    setPhoneWarning(check.hasPhoneNumber ? check.reason : null);
  };

  const handleCreatePost = async () => {
    if (!postContent.trim() || isPostBlocked || isCheckingSentiment || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/v1/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template: postTemplate,
          title: postTitle,
          content: postContent.trim(),
          isAnonymous,
        }),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        setPosts([data.post, ...posts]);
        setPostTitle("");
        setPostContent("");
        setModerationText("");
      } else {
        alert(data?.message || "Failed to publish post.");
      }
    } catch (e) {
      console.warn("Post creation error:", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLikePost = async (postId) => {
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}/like`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPosts((prev) =>
          prev.map((p) => (p.postId === postId ? { ...p, likes: data.likes ?? (p.likes || 0) + 1 } : p))
        );
      }
    } catch {}
  };

  const handleDeletePost = async (postId) => {
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.postId !== postId));
      }
    } catch {}
  };

  const handleAddComment = async (postId) => {
    if (!commentDraft.trim()) return;
    setCommentError("");
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentDraft.trim() }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.postId === postId
              ? { ...p, comments: data.comments || [...(p.comments || []), data.comment] }
              : p
          )
        );
        setCommentDraft("");
      } else {
        setCommentError(data?.message || "Failed to post comment.");
      }
    } catch {
      setCommentError("Network error posting comment.");
    }
  };

  const handleToggleFollowChannel = async (channelId) => {
    const nextFollowing = !followedChannels[channelId];
    setFollowedChannels((prev) => ({ ...prev, [channelId]: nextFollowing }));
    try {
      const res = await fetch(`/api/v1/community/channels/${channelId}/follow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ following: nextFollowing }),
      });
      const data = await res.json();
      if (res.ok && typeof data?.followerCount === "number") {
        setChannels((prev) =>
          prev.map((c) => (c.channelId === channelId ? { ...c, followerCount: data.followerCount } : c))
        );
      }
    } catch {}
  };

  return (
    <HastivoUserLayout
      title="Hastivo Community"
      subtitle="Social Learning, Channels, & Interest-Based Groups"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <Badge variant="secondary">Active Community</Badge>
        <AnimatedAvatarGroup
          size={32}
          avatars={[
            { src: "/assets/hastivo-icon.png", alt: "Member 1" },
            { src: "/assets/hastivo-icon.png", alt: "Member 2" },
            { src: "/assets/hastivo-icon.png", alt: "Member 3" },
          ]}
        />
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">Hastivo Community</h1>
          <p className="font-sans text-sm text-text-2 mt-1">
            Connect with Deaf and hearing peers, follow broadcast channels, and collaborate in
            private interest circles.
          </p>
        </div>

        {/* Platform Nav Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-surface/60 border border-white/10 rounded-2xl">
          {[
            { id: "feed", label: "Social Feed", icon: MessageSquare },
            { id: "channels", label: "Broadcast Channels", icon: Radio },
            { id: "groups", label: "Interest Groups", icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const handleLikePost = async (postId) => {
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}/like`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPosts((prev) =>
          prev.map((p) => (p.postId === postId ? { ...p, likes: data.likes ?? (p.likes || 0) + 1 } : p))
        );
      }
    } catch {}
  };

  const handleDeletePost = async (postId) => {
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.postId !== postId));
      }
    } catch {}
  };

  const handleAddComment = async (postId) => {
    if (!commentDraft.trim()) return;
    setCommentError("");
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentDraft.trim() }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.postId === postId
              ? { ...p, comments: data.comments || [...(p.comments || []), data.comment] }
              : p
          )
        );
        setCommentDraft("");
      } else {
        setCommentError(data?.message || "Failed to post comment.");
      }
    } catch {
      setCommentError("Network error posting comment.");
    }
  };

  const handleToggleFollowChannel = async (channelId) => {
    const nextFollowing = !followedChannels[channelId];
    setFollowedChannels((prev) => ({ ...prev, [channelId]: nextFollowing }));
    try {
      const res = await fetch(`/api/v1/community/channels/${channelId}/follow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ following: nextFollowing }),
      });
      const data = await res.json();
      if (res.ok && typeof data?.followerCount === "number") {
        setChannels((prev) =>
          prev.map((c) => (c.channelId === channelId ? { ...c, followerCount: data.followerCount } : c))
        );
      }
    } catch {}
  };

  return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? "bg-coral text-charcoal border-coral font-bold shadow-md shadow-coral/20"
                    : "bg-transparent border-transparent text-text-2 hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: SOCIAL FEED */}
      {activeTab === "feed" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            {/* Post Composer Card */}
            <GlassPanel elevation="z2" className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="text-xs font-heading font-bold text-foreground uppercase tracking-wider">
                  Create a Community Post
                </span>

                <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-text-2">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-border accent-coral"
                  />
                  <EyeOff className="w-3.5 h-3.5 text-text-3" />
                  <span>Post Anonymously</span>
                </label>
              </div>

              {/* Template Switcher */}
              <div className="flex flex-wrap gap-2">
                {COMMUNITY_TEMPLATES.map((tmpl) => {
                  const Icon = tmpl.icon;
                  const handleLikePost = async (postId) => {
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}/like`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPosts((prev) =>
          prev.map((p) => (p.postId === postId ? { ...p, likes: data.likes ?? (p.likes || 0) + 1 } : p))
        );
      }
    } catch {}
  };

  const handleDeletePost = async (postId) => {
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.postId !== postId));
      }
    } catch {}
  };

  const handleAddComment = async (postId) => {
    if (!commentDraft.trim()) return;
    setCommentError("");
    try {
      const res = await fetch(`/api/v1/community/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentDraft.trim() }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.postId === postId
              ? { ...p, comments: data.comments || [...(p.comments || []), data.comment] }
              : p
          )
        );
        setCommentDraft("");
      } else {
        setCommentError(data?.message || "Failed to post comment.");
      }
    } catch {
      setCommentError("Network error posting comment.");
    }
  };

  const handleToggleFollowChannel = async (channelId) => {
    const nextFollowing = !followedChannels[channelId];
    setFollowedChannels((prev) => ({ ...prev, [channelId]: nextFollowing }));
    try {
      const res = await fetch(`/api/v1/community/channels/${channelId}/follow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ following: nextFollowing }),
      });
      const data = await res.json();
      if (res.ok && typeof data?.followerCount === "number") {
        setChannels((prev) =>
          prev.map((c) => (c.channelId === channelId ? { ...c, followerCount: data.followerCount } : c))
        );
      }
    } catch {}
  };

  return (
                    <button
                      key={tmpl.id}
                      onClick={() => setPostTemplate(tmpl.id)}
                      className={`py-1.5 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-all ${
                        postTemplate === tmpl.id
                          ? "bg-coral text-charcoal border-coral font-bold shadow-md"
                          : "bg-surface/50 border-white/10 text-text-2 hover:bg-surface"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tmpl.label}</span>
                    </button>
                  );
                })}
              </div>

              {postTemplate === "question" && (
                <input
                  type="text"
                  placeholder="What is your question?..."
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full p-3 rounded-xl bg-surface/50 border border-white/10 text-xs text-foreground outline-none focus:border-coral"
                />
              )}

              <textarea
                rows={3}
                value={postContent}
                onChange={handleContentChange}
                placeholder="Share learning insights, tips, or discuss sign language concepts..."
                className={`w-full rounded-2xl bg-surface/50 border p-4 text-sm font-sans text-foreground outline-none transition-colors ${
                  isPostBlocked
                    ? "border-red-500/80 focus:border-red-500"
                    : "border-white/10 focus:border-coral"
                }`}
              />

              {phoneWarning && (
                <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{phoneWarning}</span>
                </div>
              )}

              {isSentimentBlocked && (
                <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>
                    {sentimentReason || "Post blocked: Harsh or toxic language violates community standards."}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-text-3">
                  🔒 Text-first discussions • Contact numbers prohibited
                </span>

                <GlassButton
                  variant={isPostBlocked ? "danger" : "primary"}
                  icon={Send}
                  disabled={!postContent.trim() || isPostBlocked || isCheckingSentiment || isSubmitting}
                  onClick={handleCreatePost}
                >
                  {isPostBlocked
                    ? "Blocked"
                    : isCheckingSentiment
                      ? "Checking..."
                      : isSubmitting
                        ? "Publishing..."
                        : "Publish Post"}
                </GlassButton>
              </div>
            </GlassPanel>

            {/* Posts Stream */}
            <div className="space-y-4">
              {posts.map((post) => (
                <GlassCard key={post.postId} className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-coral to-yellow text-charcoal flex items-center justify-center font-bold text-xs">
                        {post.isAnonymous ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          post.authorName?.charAt(0) || "U"
                        )}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-foreground block">
                          {post.authorName || "Community Member"}
                        </span>
                        <span className="text-[10px] text-text-3 font-mono">
                          {new Date(post.createdAt || Date.now()).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full bg-surface/60 border border-white/10 text-[10px] font-mono text-teal-300 uppercase">
                      {post.template || "Discussion"}
                    </span>
                  </div>

                  {post.title && (
                    <h4 className="font-heading text-base font-bold text-foreground">
                      {post.title}
                    </h4>
                  )}

                  <p className="font-sans text-sm text-text-2 leading-relaxed whitespace-pre-wrap">
                    {post.content}
                  </p>

                  <div className="flex items-center gap-4 pt-2 border-t border-white/10 text-xs text-text-3">
                    <button
                      type="button"
                      onClick={() => handleLikePost(post.postId)}
                      className="flex items-center gap-1.5 hover:text-coral transition-colors cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>{post.likes ?? post.reactions?.appreciate?.length ?? 0}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenCommentsPostId(openCommentsPostId === post.postId ? null : post.postId);
                        setCommentError("");
                      }}
                      className="ml-auto font-mono text-[11px] hover:text-foreground transition-colors cursor-pointer"
                    >
                      {(post.comments?.length ?? post.commentsCount ?? 0)} comments
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.postId)}
                      className="text-[11px] text-red-400/80 hover:text-red-300 transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>

                  {openCommentsPostId === post.postId && (
                    <div className="pt-3 border-t border-white/10 space-y-2.5">
                      {(post.comments || []).map((cmt, idx) => (
                        <div key={cmt.commentId || cmt.id || idx} className="p-2.5 rounded-xl bg-surface/40 border border-white/5 text-xs">
                          <span className="font-semibold text-foreground">
                            {typeof (cmt.authorName || cmt.author) === "string"
                              ? cmt.authorName || cmt.author
                              : "Member"}
                            :{" "}
                          </span>
                          <span className="text-text-2">
                            {typeof (cmt.content || cmt.text) === "string" ? cmt.content || cmt.text : ""}
                          </span>
                        </div>
                      ))}
                      {commentError && (
                        <p className="text-[11px] text-red-400">{commentError}</p>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={commentDraft}
                          onChange={(e) => setCommentDraft(e.target.value)}
                          placeholder="Write a moderated comment..."
                          className="flex-1 px-3 py-1.5 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground outline-none focus:border-coral"
                        />
                        <GlassButton size="sm" variant="primary" onClick={() => handleAddComment(post.postId)}>
                          Reply
                        </GlassButton>
                      </div>
                    </div>
                  )}
                </GlassCard>
              ))}
            </div>
          </div>

          {/* Right Sidebar: Recommended Groups & Trending Channels */}
          <div className="lg:col-span-4 space-y-6">
            <GlassPanel elevation="z2" className="p-5 space-y-3">
              <h3 className="font-heading text-base font-bold text-foreground">
                Popular Broadcast Channels
              </h3>
              <div className="space-y-2">
                {channels.map((c) => (
                  <div
                    key={c.channelId}
                    className="p-3 rounded-2xl bg-surface/50 border border-white/5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground">{c.name}</span>
                      <span className="text-[10px] text-coral font-mono font-bold">
                        {c.followerCount} followers
                      </span>
                    </div>
                    <p className="text-[11px] text-text-3">{c.description}</p>
                  </div>
                ))}
              </div>
            </GlassPanel>
          </div>
        </div>
      )}

      {/* VIEW 2: BROADCAST CHANNELS */}
      {activeTab === "channels" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {channels.map((c) => (
            <GlassCard key={c.channelId} className="p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-coral/20 text-coral flex items-center justify-center font-bold text-sm">
                    <Radio className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-teal-400 font-bold">Official</span>
                </div>
                <h3 className="font-heading text-lg font-bold text-foreground">{c.name}</h3>
                <p className="font-sans text-xs text-text-2 mt-1 leading-relaxed">
                  {c.description}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-text-3 font-mono">{c.followerCount} followers</span>
                <GlassButton
                  variant={followedChannels[c.channelId] ? "secondary" : "primary"}
                  size="sm"
                  onClick={() => handleToggleFollowChannel(c.channelId)}
                >
                  {followedChannels[c.channelId] ? "Following" : "Follow"}
                </GlassButton>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* VIEW 3: INTEREST GROUPS & WORKSPACE */}
      {activeTab === "groups" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-220px)]">
          {/* Groups Directory (4 cols) */}
          <div className="lg:col-span-4 rounded-3xl bg-surface/60 border border-white/10 backdrop-blur-xl p-4 flex flex-col space-y-3 overflow-hidden">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-xs font-heading font-bold text-foreground uppercase tracking-wider">
                Interest Groups
              </span>
              <span className="text-[10px] text-text-3 font-mono">{groups.length} groups</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {groups.map((grp) => (
                <div
                  key={grp.groupId}
                  onClick={() => setSelectedGroup(grp)}
                  className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                    selectedGroup?.groupId === grp.groupId
                      ? "bg-coral text-charcoal border-coral font-bold shadow-lg shadow-coral/20"
                      : "bg-surface/50 border-white/5 text-text-2 hover:bg-surface/80"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold truncate">{grp.name}</span>
                    {grp.visibility === "private" ? (
                      <Lock className="w-3 h-3 opacity-75" />
                    ) : (
                      <Globe className="w-3 h-3 opacity-75" />
                    )}
                  </div>
                  <p className="text-[11px] opacity-80 truncate">{grp.description}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    {grp.interestTags?.slice(0, 2).map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[9px] px-1.5 py-0.2 rounded bg-black/15 font-mono"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Group Workspace (8 cols) */}
          <div className="lg:col-span-8 h-full">
            {selectedGroup ? (
              <GroupWorkspace
                group={selectedGroup}
                onInviteClick={() => setIsInviteModalOpen(true)}
              />
            ) : (
              <div className="h-full rounded-3xl bg-surface/40 border border-white/10 flex items-center justify-center text-xs text-text-3">
                Select a group to enter the conversation space
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Invite Member to Group */}
      {isInviteModalOpen && selectedGroup && (
        <GroupInviteModal
          group={selectedGroup}
          onClose={() => setIsInviteModalOpen(false)}
          onInviteSent={() => alert("Invitation dispatched successfully with email deep-link.")}
        />
      )}
    </HastivoUserLayout>
  );
}
