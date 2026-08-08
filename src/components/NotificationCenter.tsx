import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import {
  Bell,
  X,
  Zap,
  Users,
  Video,
  Clock,
  Check,
  ExternalLink,
  Sparkles,
  Radio,
  Trash2,
  Volume2,
} from 'lucide-react';
import { triggerHaptic } from '../lib/utils';

export interface AppNotification {
  id: string;
  type: 'queue_advance' | 'session_starting' | 'auction_outbid' | 'recommendation';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  link?: string;
  actionText?: string;
  metadata?: {
    personalityId?: number;
    personalityName?: string;
    newPosition?: number;
    sessionId?: number;
  };
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    type: 'queue_advance',
    title: 'Queue Position Advanced!',
    message: 'Your spot in Dr. Andrew Huberman’s priority consultation queue moved up to #3.',
    timestamp: Date.now() - 120000,
    read: false,
    link: '/queue/2',
    actionText: 'View Queue',
    metadata: { personalityId: 2, personalityName: 'Dr. Andrew Huberman', newPosition: 3 },
  },
  {
    id: 'notif-2',
    type: 'session_starting',
    title: 'Subscribed Session Starting Now',
    message: 'Live Group Session: "The Next Wave of Open Source AI Frameworks" with Marc Andreessen is starting in 3 minutes.',
    timestamp: Date.now() - 480000,
    read: false,
    link: '/session/1',
    actionText: 'Join Session Room',
    metadata: { sessionId: 1, personalityName: 'Marc Andreessen' },
  },
  {
    id: 'notif-3',
    type: 'recommendation',
    title: 'New Advisor Match for You',
    message: 'Based on your interest in sovereign compute and AI policy, we curated a slot with Balaji Srinivasan.',
    timestamp: Date.now() - 3600000,
    read: true,
    link: '/personality/6',
    actionText: 'View Profile',
    metadata: { personalityId: 6, personalityName: 'Balaji Srinivasan' },
  },
];

export const NotificationCenter: React.FC = () => {
  const [, setLocation] = useLocation();
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('about_market_notifications');
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'queue' | 'session'>('all');
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Save to local storage
  useEffect(() => {
    try {
      localStorage.setItem('about_market_notifications', JSON.stringify(notifications));
    } catch {}
  }, [notifications]);

  // Listen to Server-Sent Events (SSE) or simulated periodic updates for real-time queue/session triggers
  useEffect(() => {
    let sse: EventSource | null = null;
    try {
      sse = new EventSource('/api/sse/notifications');
      sse.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data && data.title) {
            handleIncomingNotification(data);
          }
        } catch (err) {
          console.error('Failed to parse notification SSE data', err);
        }
      };
    } catch (e) {
      console.warn('SSE notification stream unavailable, using fallback', e);
    }

    // Auto queue tracker simulation interval
    const interval = setInterval(() => {
      // Periodically trigger realistic queue movements or session starting alerts
      const roll = Math.random();
      if (roll < 0.2) {
        const simulatedPos = Math.floor(Math.random() * 4) + 1;
        const newNotif: AppNotification = {
          id: `queue-live-${Date.now()}`,
          type: 'queue_advance',
          title: 'Queue Alert: You Moved Up!',
          message: `Host finished a 1-on-1 session. Your line position is now #${simulatedPos}! Prepare your audio/video.`,
          timestamp: Date.now(),
          read: false,
          link: '/queue/1',
          actionText: 'Check Position',
          metadata: { personalityId: 1, personalityName: 'Marc Andreessen', newPosition: simulatedPos },
        };
        handleIncomingNotification(newNotif);
      }
    }, 45000); // every 45s

    return () => {
      if (sse) sse.close();
      clearInterval(interval);
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleIncomingNotification = (notif: AppNotification) => {
    triggerHaptic(20);
    setNotifications((prev) => [notif, ...prev.filter((n) => n.id !== notif.id)]);
    setActiveToast(notif);

    // Auto-dismiss toast after 6 seconds
    setTimeout(() => {
      setActiveToast((current) => (current?.id === notif.id ? null : current));
    }, 6000);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    triggerHaptic(10);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAll = () => {
    triggerHaptic(10);
    setNotifications([]);
  };

  const removeNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Test simulation trigger
  const triggerTestAlert = (type: 'queue' | 'session') => {
    triggerHaptic(20);
    const testNotif: AppNotification =
      type === 'queue'
        ? {
            id: `test-q-${Date.now()}`,
            type: 'queue_advance',
            title: 'Queue Advanced: Spot #1 is LIVE!',
            message: 'You are now next in line for Naval Ravikant. Tap to enter consultation room.',
            timestamp: Date.now(),
            read: false,
            link: '/session/3',
            actionText: 'Enter Room Now',
            metadata: { personalityId: 3, personalityName: 'Naval Ravikant', newPosition: 1 },
          }
        : {
            id: `test-s-${Date.now()}`,
            type: 'session_starting',
            title: 'Session Starting in 60s',
            message: 'Your 1-on-1 direct access consultation with Dr. Andrew Huberman is starting right now.',
            timestamp: Date.now(),
            read: false,
            link: '/session/2',
            actionText: 'Join Live Room',
            metadata: { sessionId: 2, personalityName: 'Dr. Andrew Huberman' },
          };

    handleIncomingNotification(testNotif);
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'queue') return n.type === 'queue_advance';
    if (activeFilter === 'session') return n.type === 'session_starting';
    return true;
  });

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Toast Alert Popover (Top Right) */}
      {activeToast && (
        <div
          className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 max-w-sm w-full animate-slide-in-right"
          data-testid="notification-toast"
        >
          <div className="p-4 rounded-2xl bg-[#1c1a19] border border-amber-500/40 shadow-2xl backdrop-blur-xl flex items-start gap-3.5 text-[#F5F2EB]">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
              {activeToast.type === 'queue_advance' ? (
                <Zap className="w-5 h-5 fill-current" />
              ) : activeToast.type === 'session_starting' ? (
                <Video className="w-5 h-5 text-emerald-400" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono">
                  {activeToast.title}
                </p>
                <button
                  onClick={() => setActiveToast(null)}
                  className="text-white/40 hover:text-white p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-white/90 font-medium mt-1 leading-snug">
                {activeToast.message}
              </p>

              {activeToast.link && (
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (activeToast.link) {
                        setLocation(activeToast.link);
                        markAsRead(activeToast.id);
                        setActiveToast(null);
                      }
                    }}
                    className="text-xs font-mono font-bold bg-amber-400 hover:bg-amber-300 text-black px-3 py-1 rounded-full transition-all flex items-center gap-1"
                  >
                    <span>{activeToast.actionText || 'Take Action'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => setActiveToast(null)}
                    className="text-[11px] font-mono text-white/50 hover:text-white px-2 py-1"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bell Trigger Button */}
      <button
        onClick={() => {
          triggerHaptic(10);
          setIsOpen(!isOpen);
        }}
        className={`relative tap-target flex items-center justify-center w-10 h-10 rounded-xl transition-all border ${
          isOpen
            ? 'bg-[#F5F2EB] text-[#131110] border-white shadow-md'
            : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
        }`}
        aria-label="Notifications"
        data-testid="button-notifications-bell"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-amber-500 text-black font-mono font-bold text-[10px] flex items-center justify-center px-1 shadow-md animate-pulse"
            data-testid="badge-unread-count"
          >
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Dropdown Panel */}
      {isOpen && (
        <div
          className="absolute right-0 top-12 w-80 sm:w-96 rounded-3xl bg-[#181615] border border-white/15 shadow-2xl overflow-hidden z-50 animate-scale-up"
          data-testid="notifications-dropdown"
        >
          {/* Header */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#F5F2EB] tracking-tight">
                Live Alerts & Updates
              </h3>
              {unreadCount > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-[11px] font-mono text-white/60 hover:text-white hover:underline flex items-center gap-1"
                >
                  <Check className="w-3 h-3" /> Mark read
                </button>
              )}
            </div>
          </div>

          {/* Filter Pills */}
          <div className="px-3 py-2 border-b border-white/5 flex items-center gap-1.5 bg-black/20 overflow-x-auto">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'queue', label: 'Queue Alerts' },
                { key: 'session', label: 'Live Sessions' },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                onClick={() => {
                  triggerHaptic(5);
                  setActiveFilter(f.key);
                }}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono transition-all shrink-0 ${
                  activeFilter === f.key
                    ? 'bg-white text-black font-semibold'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* List of Notifications */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-white/5 p-2 space-y-1">
            {filteredNotifications.length === 0 ? (
              <div className="py-12 text-center text-white/40 space-y-2">
                <Bell className="w-6 h-6 mx-auto text-white/20" />
                <p className="text-xs">No notifications right now.</p>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => {
                    markAsRead(notif.id);
                    if (notif.link) {
                      setLocation(notif.link);
                      setIsOpen(false);
                    }
                  }}
                  className={`p-3 rounded-2xl cursor-pointer transition-all flex items-start gap-3 relative group ${
                    !notif.read
                      ? 'bg-white/[0.06] border border-white/10'
                      : 'hover:bg-white/[0.03] text-white/70'
                  }`}
                  data-testid={`notif-item-${notif.id}`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      notif.type === 'queue_advance'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : notif.type === 'session_starting'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    }`}
                  >
                    {notif.type === 'queue_advance' ? (
                      <Zap className="w-4 h-4 fill-current" />
                    ) : notif.type === 'session_starting' ? (
                      <Video className="w-4 h-4" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold text-[#F5F2EB] truncate">
                        {notif.title}
                      </p>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-white/70 mt-0.5 leading-snug line-clamp-2">
                      {notif.message}
                    </p>

                    {notif.actionText && notif.link && (
                      <div className="mt-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-300 hover:underline">
                          {notif.actionText} →
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={(e) => removeNotification(notif.id, e)}
                    className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-white/80 p-1 rounded transition-opacity"
                    title="Dismiss"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Quick Simulation Bar & Footer */}
          <div className="p-3 border-t border-white/10 bg-black/40 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-white/40">
              <span>Test Live Event Dispatcher:</span>
              {notifications.length > 0 && (
                <button
                  onClick={clearAll}
                  className="hover:text-white flex items-center gap-1 text-white/40"
                >
                  <Trash2 className="w-2.5 h-2.5" /> Clear list
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => triggerTestAlert('queue')}
                className="flex-1 py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 text-[10px] font-mono border border-white/10 transition-colors"
                data-testid="button-test-queue-alert"
              >
                + Test Queue Push
              </button>
              <button
                onClick={() => triggerTestAlert('session')}
                className="flex-1 py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-emerald-400 text-[10px] font-mono border border-white/10 transition-colors"
                data-testid="button-test-session-alert"
              >
                + Test Session Alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
