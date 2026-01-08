import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import './Calendar.css';

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function addMonths(date, n) {
  return new Date(date.getFullYear(), date.getMonth() + n, 1);
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function toLocalDateOnlyString(d) {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export default function Calendar({ todos = [], onClose }) {
  const today = new Date();
  const [month, setMonth] = useState(startOfMonth(today));

  const days = useMemo(() => {
    const start = startOfMonth(month);
    const end = endOfMonth(month);

    // Determine how many leading blanks (Sun=0 ... Sat=6)
    const startWeekday = start.getDay();
    const totalDays = end.getDate();

    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      cells.push(new Date(month.getFullYear(), month.getMonth(), d));
    }
    // Pad to full weeks
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [month]);

  const tasksByDay = useMemo(() => {
    const map = new Map();
    todos.forEach(t => {
      if (!t.due_date) return;
      const d = new Date(t.due_date);
      const key = toLocalDateOnlyString(d);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    return map;
  }, [todos]);

  const monthLabel = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <motion.div className="calendar-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="calendar-modal" onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2, ease: [0.2, 0.9, 0.25, 1] }}>
        <div className="calendar-header">
          <h2 className="calendar-title">📅 Task Calendar — {monthLabel}</h2>
          <div className="calendar-nav">
            <button className="cal-nav-btn" onClick={() => setMonth(addMonths(month, -1))} aria-label="Previous month">←</button>
            <button className="cal-nav-btn" onClick={() => setMonth(startOfMonth(new Date()))} aria-label="Today">Today</button>
            <button className="cal-nav-btn" onClick={() => setMonth(addMonths(month, 1))} aria-label="Next month">→</button>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="calendar-grid">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
            <div key={d} className="cal-dow">{d}</div>
          ))}
          {days.map((d, idx) => {
            if (!d) return <div key={idx} className="cal-cell empty"/>;
            const key = toLocalDateOnlyString(d);
            const tasks = tasksByDay.get(key) || [];
            const isToday = sameDay(d, today);
            const title = tasks.length ? tasks.map(t => `• ${t.text}`).join('\n') : '';
            return (
              <div key={idx} className={`cal-cell ${isToday ? 'today' : ''}`}>
                <div className="cal-date">{d.getDate()}</div>
                {tasks.length > 0 && (
                  <div className="cal-dots" title={title}>
                    <span className="cal-dot green"/>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
