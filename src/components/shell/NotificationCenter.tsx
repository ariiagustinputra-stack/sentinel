import React, { useState } from 'react';
import { BellOff, Check, Clock, Trash2, X } from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import type { NotificationItem } from '../../types/sentinel';

export const NotificationCenter: React.FC = () => {
  const {
    notificationsOpen,
    setNotificationsOpen,
    notifications,
    dndEnabled,
    setDndEnabled,
    markNotificationRead,
    dismissNotification,
    snoozeNotification,
    toasts,
    dismissToast,
    pushToast,
  } = useSentinel();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(notifications.map((n) => n.category)))];
  const visible = notifications.filter(
    (n) => (categoryFilter === 'All' || n.category === categoryFilter) && !n.snoozed
  );

  const priorityTone = (p: NotificationItem['priority']) =>
    p === 'high' ? 'text-[#EF4444]' : p === 'normal' ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text-muted)]';

  return (
    <>
      {/* Non-intrusive Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-16 right-4 z-50 flex flex-col gap-2 w-80 pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] p-3 shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--sentinel-text)]">{toast.title}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--sentinel-text-muted)]">{toast.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss toast"
                  className="p-0.5 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-over Notification Center */}
      {notificationsOpen && (
        <div className="fixed top-12 right-3 bottom-16 w-96 max-w-[calc(100vw-1.5rem)] z-40 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] shadow-xl flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--sentinel-border)]">
            <div>
              <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                Notification Center
              </h2>
              <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                {visible.filter((v) => !v.read).length} unread · {dndEnabled ? 'Do Not Disturb active' : 'Proactive alerts active'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDndEnabled(!dndEnabled)}
                title="Toggle Do Not Disturb"
                className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
                  dndEnabled
                    ? 'border-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                    : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <BellOff className="w-3 h-3" />
                  DND
                </span>
              </button>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                aria-label="Close notifications"
                className="p-1 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 border-b border-[var(--sentinel-border)] flex items-center gap-1.5 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded text-[11px] whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)] font-medium'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {visible.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--sentinel-text-muted)]">
                No notifications in this filter.
              </div>
            ) : (
              visible.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-md border p-3 transition-colors ${
                    item.read
                      ? 'border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 opacity-80'
                      : 'border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)]/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        <span className={priorityTone(item.priority)}>{item.priority.toUpperCase()}</span> · {item.category} · {item.timestamp}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[var(--sentinel-text)]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[var(--sentinel-text-muted)]">{item.message}</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(item.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                      >
                        <Check className="w-3 h-3" /> Mark read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => snoozeNotification(item.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                    >
                      <Clock className="w-3 h-3" /> Snooze
                    </button>
                    <button
                      type="button"
                      onClick={() => dismissNotification(item.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-[var(--sentinel-text-muted)] hover:text-[#EF4444]"
                    >
                      <Trash2 className="w-3 h-3" /> Dismiss
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="px-3 py-2.5 border-t border-[var(--sentinel-border)] flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                pushToast({
                  title: 'Toast Preview',
                  message: 'Quest reminder: Speak with Gryan Stoutmantle at Sentinel Hill.',
                  category: 'Quest recommendation',
                  priority: 'normal',
                })
              }
              className="text-xs text-[var(--sentinel-accent)] hover:underline"
            >
              Preview Toast Notification
            </button>
            <span className="text-[11px] text-[var(--sentinel-text-subtle)]">Simulated queue</span>
          </div>
        </div>
      )}
    </>
  );
};
