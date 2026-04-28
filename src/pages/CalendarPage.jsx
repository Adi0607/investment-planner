import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { generateFinancialEvents } from '@/lib/insightsEngine';
import {
    ChevronLeft, ChevronRight, Calendar as CalendarIcon, TrendingUp,
    Plus, X, Trash2, Pencil, Check, Bell
} from 'lucide-react';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const EVENT_STYLES = {
    sip: { bg: 'bg-amber-500/20', border: 'border-amber-500/40', text: 'text-amber-300', dot: 'bg-amber-400', label: 'SIP' },
    review: { bg: 'bg-indigo-500/20', border: 'border-indigo-500/40', text: 'text-indigo-300', dot: 'bg-indigo-400', label: 'Review' },
    milestone: { bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', text: 'text-emerald-300', dot: 'bg-emerald-400', label: 'Milestone' },
    payment: { bg: 'bg-rose-500/20', border: 'border-rose-500/40', text: 'text-rose-300', dot: 'bg-rose-400', label: 'Payment' },
};

const EMPTY_FORM = { title: '', date: '', type: 'sip', amount: '', notes: '' };

function EventBadge({ event }) {
    const style = EVENT_STYLES[event.type] || EVENT_STYLES.sip;
    return (
        <div className={`text-xs px-1.5 py-0.5 rounded-md font-medium truncate border ${style.bg} ${style.border} ${style.text}`}>
            {event.title.split(' ')[0]}
        </div>
    );
}

function EventFormModal({ initialData, selectedDate, currency, onSave, onClose }) {
    const [form, setForm] = useState(initialData || { ...EMPTY_FORM, date: selectedDate || '' });
    const up = (k, v) => setForm(p => ({ ...p, [k]: v }));
    const inputCls = "w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/30 transition-all text-sm";
    const labelCls = "block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5";

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.date) return;
        onSave({ ...form, currency: currency || 'INR' });
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
                <div className="flex items-center justify-between mb-5">
                    <h3 className="font-bold text-white text-lg flex items-center gap-2">
                        <Bell className="h-4 w-4 text-amber-400" />
                        {initialData?.id ? 'Edit Event' : 'Add Event'}
                    </h3>
                    <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-all">
                        <X className="h-4 w-4 text-zinc-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className={labelCls}>Event Title *</label>
                        <input
                            className={inputCls}
                            placeholder="e.g. Monthly SIP, Goal Milestone..."
                            value={form.title}
                            onChange={e => up('title', e.target.value)}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={labelCls}>Date *</label>
                            <input
                                className={inputCls}
                                type="date"
                                value={form.date}
                                onChange={e => up('date', e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className={labelCls}>Category</label>
                            <select
                                className={inputCls}
                                value={form.type}
                                onChange={e => up('type', e.target.value)}
                            >
                                {Object.entries(EVENT_STYLES).map(([k, v]) => (
                                    <option key={k} value={k}>{v.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className={labelCls}>Amount ({currency || 'INR'}) — optional</label>
                        <input
                            className={inputCls}
                            type="number"
                            placeholder="e.g. 5000"
                            value={form.amount}
                            onChange={e => up('amount', e.target.value)}
                        />
                    </div>

                    <div>
                        <label className={labelCls}>Notes — optional</label>
                        <textarea
                            className={inputCls + ' resize-none'}
                            rows={2}
                            placeholder="Any additional details..."
                            value={form.notes}
                            onChange={e => up('notes', e.target.value)}
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all text-sm"
                        >
                            Cancel
                        </button>
                        <motion.button
                            whileTap={{ scale: 0.97 }}
                            type="submit"
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-amber-500/20 transition-all"
                        >
                            <Check className="h-4 w-4" />
                            {initialData?.id ? 'Save Changes' : 'Add Event'}
                        </motion.button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
}

export default function CalendarPage() {
    const { userProfile, portfolio, customEvents = [], addCustomEvent, updateCustomEvent, deleteCustomEvent } = useApp();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    const autoEvents = useMemo(() => generateFinancialEvents(userProfile, portfolio, null), [userProfile, portfolio]);

    // Merge auto-generated events and custom events
    const allEvents = useMemo(() => [...autoEvents, ...customEvents], [autoEvents, customEvents]);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const getEventsForDay = (day) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return allEvents.filter(e => e.date === dateStr);
    };

    const selectedEvents = selectedDay ? getEventsForDay(selectedDay) : [];
    const selectedDateStr = selectedDay
        ? `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
        : '';

    const upcomingEvents = allEvents.filter(e => {
        const d = new Date(e.date + 'T00:00:00');
        const diff = (d - today) / (1000 * 60 * 60 * 24);
        return diff >= 0 && diff <= 30;
    }).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);

    const handleSave = (formData) => {
        if (editingEvent?.id) {
            updateCustomEvent(editingEvent.id, { ...formData, id: editingEvent.id });
        } else {
            addCustomEvent({ ...formData, source: 'custom' });
        }
        setShowForm(false);
        setEditingEvent(null);
    };

    const handleDelete = (eventId) => {
        deleteCustomEvent(eventId);
        // Refresh selected events view
        setSelectedDay(prev => prev);
    };

    const openAdd = () => {
        setEditingEvent(null);
        setShowForm(true);
    };

    const openEdit = (event) => {
        setEditingEvent(event);
        setShowForm(true);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Financial Calendar</h1>
                    <p className="text-zinc-400 text-sm mt-1">Track your SIP dates, milestones & investment schedule</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={openAdd}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-amber-500/20 transition-all"
                >
                    <Plus className="h-4 w-4" />
                    Add Event
                </motion.button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar grid */}
                <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    {/* Month nav */}
                    <div className="flex items-center justify-between mb-5">
                        <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all">
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <h2 className="font-bold text-lg text-white">{MONTHS[month]} {year}</h2>
                        <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all">
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Day headers */}
                    <div className="grid grid-cols-7 mb-2">
                        {DAYS.map(d => (
                            <div key={d} className="text-center text-xs font-semibold text-zinc-600 py-1">{d}</div>
                        ))}
                    </div>

                    {/* Days */}
                    <div className="grid grid-cols-7 gap-1">
                        {Array(firstDay).fill(null).map((_, i) => <div key={`e${i}`} />)}
                        {Array(daysInMonth).fill(null).map((_, i) => {
                            const day = i + 1;
                            const dayEvents = getEventsForDay(day);
                            const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
                            const isSelected = selectedDay === day;

                            return (
                                <motion.button
                                    key={day}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setSelectedDay(isSelected ? null : day)}
                                    className={`relative aspect-square rounded-xl p-1 flex flex-col items-center transition-all min-h-[56px]
                                        ${isSelected ? 'bg-amber-500/20 border border-amber-500/50'
                                            : isToday ? 'bg-indigo-500/20 border border-indigo-500/40'
                                                : 'hover:bg-zinc-800/60 border border-transparent'}`}
                                >
                                    <span className={`text-xs font-medium ${isToday ? 'text-indigo-300' : isSelected ? 'text-amber-300' : 'text-zinc-400'}`}>{day}</span>
                                    <div className="flex flex-col gap-0.5 w-full mt-0.5">
                                        {dayEvents.slice(0, 2).map(ev => (
                                            <div key={ev.id} className={`w-full h-1.5 rounded-full ${EVENT_STYLES[ev.type]?.dot || 'bg-zinc-500'}`} />
                                        ))}
                                        {dayEvents.length > 2 && (
                                            <div className="text-[10px] text-zinc-500 text-center">+{dayEvents.length - 2}</div>
                                        )}
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Legend */}
                    <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-zinc-800">
                        {Object.entries(EVENT_STYLES).map(([type, s]) => (
                            <div key={type} className="flex items-center gap-1.5">
                                <div className={`w-2 h-2 rounded-full ${s.dot}`} />
                                <span className="text-xs text-zinc-600">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-4">
                    {/* Selected day detail */}
                    <AnimatePresence>
                        {selectedDay && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold text-zinc-200 text-sm">{MONTHS[month]} {selectedDay}</h3>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => { setEditingEvent(null); setShowForm(true); }}
                                            className="p-1.5 hover:bg-zinc-800 rounded-lg transition-all text-zinc-500 hover:text-amber-400"
                                            title="Add event on this day"
                                        >
                                            <Plus className="h-3 w-3" />
                                        </button>
                                        <button onClick={() => setSelectedDay(null)} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-all">
                                            <X className="h-3 w-3 text-zinc-500" />
                                        </button>
                                    </div>
                                </div>
                                {selectedEvents.length === 0 ? (
                                    <div className="text-center py-4">
                                        <p className="text-xs text-zinc-600 mb-2">No events on this day</p>
                                        <button
                                            onClick={openAdd}
                                            className="text-xs text-amber-500 hover:text-amber-400 transition-colors"
                                        >
                                            + Add an event
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {selectedEvents.map(ev => {
                                            const s = EVENT_STYLES[ev.type] || EVENT_STYLES.sip;
                                            const isCustom = ev.source === 'custom' || ev.id?.startsWith('custom_');
                                            return (
                                                <div key={ev.id} className={`p-3 rounded-xl border ${s.bg} ${s.border} group relative`}>
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex-1 min-w-0">
                                                            <p className={`text-xs font-semibold ${s.text} truncate`}>{ev.title}</p>
                                                            {ev.amount && <p className="text-xs text-zinc-400 mt-0.5">{ev.currency || userProfile?.currency} {Number(ev.amount).toLocaleString()}</p>}
                                                            {ev.notes && <p className="text-xs text-zinc-600 mt-1 truncate">{ev.notes}</p>}
                                                        </div>
                                                        {isCustom && (
                                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                                                <button
                                                                    onClick={() => openEdit(ev)}
                                                                    className="p-1 hover:bg-white/10 rounded transition-all"
                                                                    title="Edit"
                                                                >
                                                                    <Pencil className="h-3 w-3 text-zinc-400 hover:text-zinc-200" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(ev.id)}
                                                                    className="p-1 hover:bg-rose-500/20 rounded transition-all"
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 className="h-3 w-3 text-zinc-400 hover:text-rose-400" />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Upcoming events */}
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
                        <h3 className="font-semibold text-zinc-200 text-sm mb-3 flex items-center gap-2">
                            <CalendarIcon className="h-3.5 w-3.5 text-amber-400" />
                            Upcoming (30 days)
                        </h3>
                        {upcomingEvents.length === 0 ? (
                            <p className="text-xs text-zinc-600">No upcoming events</p>
                        ) : (
                            <div className="space-y-2">
                                {upcomingEvents.map(ev => {
                                    const s = EVENT_STYLES[ev.type] || EVENT_STYLES.sip;
                                    const d = new Date(ev.date + 'T00:00:00');
                                    const dayDiff = Math.ceil((d - today) / (1000 * 60 * 60 * 24));
                                    const isCustom = ev.source === 'custom' || ev.id?.startsWith('custom_');
                                    return (
                                        <div key={ev.id} className={`flex items-center gap-2 p-2.5 rounded-xl border ${s.bg} ${s.border} group`}>
                                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${s.dot}`} />
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-xs font-medium ${s.text} truncate`}>{ev.title}</p>
                                                {ev.amount && <p className="text-xs text-zinc-500">{ev.currency || userProfile?.currency} {Number(ev.amount).toLocaleString()}</p>}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span className="text-xs text-zinc-600 flex-shrink-0">{dayDiff === 0 ? 'Today' : `${dayDiff}d`}</span>
                                                {isCustom && (
                                                    <button
                                                        onClick={() => handleDelete(ev.id)}
                                                        className="p-0.5 hover:bg-rose-500/20 rounded transition-all opacity-0 group-hover:opacity-100"
                                                        title="Delete"
                                                    >
                                                        <X className="h-3 w-3 text-zinc-500 hover:text-rose-400" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Monthly SIP Summary */}
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
                        <h3 className="font-semibold text-zinc-200 text-sm mb-3 flex items-center gap-2">
                            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                            Monthly SIP Summary
                        </h3>
                        <div className="space-y-2">
                            {portfolio?.allocations?.filter(a => a.monthlyAmount > 0).map(a => (
                                <div key={a.id} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full" style={{ background: a.color }} />
                                        <span className="text-xs text-zinc-400">{a.name}</span>
                                    </div>
                                    <span className="text-xs font-semibold text-zinc-200">
                                        {userProfile?.currency} {a.monthlyAmount?.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                            <div className="border-t border-zinc-800 pt-2 flex items-center justify-between">
                                <span className="text-xs font-semibold text-zinc-300">Total SIP</span>
                                <span className="text-sm font-bold text-amber-400">
                                    {userProfile?.currency} {(userProfile?.monthlyInvestment || 0).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Event Form Modal */}
            <AnimatePresence>
                {showForm && (
                    <EventFormModal
                        initialData={editingEvent ? { ...editingEvent, amount: editingEvent.amount || '' } : { ...EMPTY_FORM, date: selectedDateStr }}
                        selectedDate={selectedDateStr}
                        currency={userProfile?.currency}
                        onSave={handleSave}
                        onClose={() => { setShowForm(false); setEditingEvent(null); }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
