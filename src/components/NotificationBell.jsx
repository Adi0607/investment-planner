import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Check, CheckCheck } from 'lucide-react';
import { generateNotifications } from '@/lib/notifications';
import { useApp } from '@/context/AppContext';

const TYPE_STYLES = {
    success: { dot: 'bg-emerald-400', pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    warning: { dot: 'bg-amber-400', pill: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    info: { dot: 'bg-indigo-400', pill: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
    tip: { dot: 'bg-purple-400', pill: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
};

export default function NotificationBell() {
    const { userProfile, portfolio, riskProfile } = useApp();
    const [open, setOpen] = useState(false);
    const [readIds, setReadIds] = useState(() => {
        try { return JSON.parse(localStorage.getItem('invest_read_notifs') || '[]'); } catch { return []; }
    });
    const panelRef = useRef(null);

    const notifications = generateNotifications(userProfile, portfolio, riskProfile);
    const unread = notifications.filter((n) => !readIds.includes(n.id));

    const markAllRead = () => {
        const ids = notifications.map((n) => n.id);
        setReadIds(ids);
        localStorage.setItem('invest_read_notifs', JSON.stringify(ids));
    };

    const markRead = (id) => {
        const next = [...new Set([...readIds, id])];
        setReadIds(next);
        localStorage.setItem('invest_read_notifs', JSON.stringify(next));
    };

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
        };
        if (open) document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [open]);

    if (!userProfile) return null;

    return (
        <div className="relative" ref={panelRef}>
            {/* Bell Icon */}
            <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setOpen((v) => !v)}
                className="relative p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all"
                aria-label="Notifications"
            >
                <Bell className="h-5 w-5" />
                {unread.length > 0 && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center"
                    >
                        {unread.length}
                    </motion.span>
                )}
            </motion.button>

            {/* Dropdown panel */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 top-full mt-2 w-80 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl shadow-black/60 z-50 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
                            <div className="flex items-center gap-2">
                                <Bell className="h-4 w-4 text-indigo-400" />
                                <span className="text-sm font-semibold text-zinc-200">Notifications</span>
                                {unread.length > 0 && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-medium">
                                        {unread.length} new
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                {unread.length > 0 && (
                                    <button
                                        onClick={markAllRead}
                                        className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition-all"
                                        title="Mark all read"
                                    >
                                        <CheckCheck className="h-3.5 w-3.5" />
                                    </button>
                                )}
                                <button
                                    onClick={() => setOpen(false)}
                                    className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition-all"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Notification list */}
                        <div className="max-h-[360px] overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="text-center py-10 text-zinc-600 text-sm">
                                    <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                                    No notifications yet
                                </div>
                            ) : (
                                notifications.map((notif, i) => {
                                    const isRead = readIds.includes(notif.id);
                                    const style = TYPE_STYLES[notif.type] || TYPE_STYLES.info;
                                    return (
                                        <motion.div
                                            key={notif.id}
                                            initial={{ opacity: 0, x: -8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                            className={`flex gap-3 p-4 border-b border-zinc-800/60 last:border-0 transition-all cursor-pointer ${isRead ? 'opacity-50' : 'hover:bg-zinc-900/50'
                                                }`}
                                            onClick={() => markRead(notif.id)}
                                        >
                                            {/* Dot */}
                                            <div className="flex flex-col items-center gap-1 pt-0.5">
                                                {!isRead && (
                                                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${style.dot}`} />
                                                )}
                                                {isRead && (
                                                    <Check className="h-3.5 w-3.5 text-zinc-700 flex-shrink-0 mt-0.5" />
                                                )}
                                            </div>
                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start gap-1.5 mb-0.5">
                                                    <span className="text-base">{notif.icon}</span>
                                                    <p className="text-xs font-semibold text-zinc-200">{notif.title}</p>
                                                </div>
                                                <p className="text-xs text-zinc-500 leading-relaxed">{notif.message}</p>
                                            </div>
                                        </motion.div>
                                    );
                                })
                            )}
                        </div>

                        {/* Footer */}
                        {notifications.length > 0 && (
                            <div className="px-4 py-2.5 border-t border-zinc-800 text-center">
                                <p className="text-[10px] text-zinc-600">
                                    Smart alerts based on your portfolio — updated in real-time
                                </p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
