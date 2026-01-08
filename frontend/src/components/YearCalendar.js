import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import './YearCalendar.css';

function monthStart(y, m) { return new Date(y, m, 1); }
function monthEnd(y, m) { return new Date(y, m + 1, 0); }
function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function toLocalDateOnlyString(d) {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export default function YearCalendar({ todos = [], onClose }) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());

  const tasksByDay = useMemo(() => {
    const map = new Map();
    todos.forEach(t => {
      if (!t.due_date) return;
      const d = new Date(t.due_date);
      if (isNaN(d.getTime())) return;
      const key = toLocalDateOnlyString(d);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    return map;
  }, [todos]);

  const months = Array.from({ length: 12 }, (_, m) => m);

  return (
    <motion.div className="yearcal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="yearcal-modal" onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2, ease: [0.2, 0.9, 0.25, 1] }}>
        <div className="yearcal-header">
          <button className="yc-btn" onClick={() => setYear(y => y - 1)} aria-label="Previous year">←</button>
          <h2 className="yearcal-title">📅 Task Calendar — {year}</h2>
          <div className="yearcal-actions">
            <button className="yc-btn" onClick={() => setYear(new Date().getFullYear())}>Today</button>
            <button className="yc-btn" onClick={() => setYear(y => y + 1)} aria-label="Next year">→</button>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
        </div>

        <div className="yearcal-grid">
          {months.map((m) => {
            const start = monthStart(year, m);
            const end = monthEnd(year, m);
            const startWeekday = start.getDay();
            const totalDays = end.getDate();

            const cells = [];
            for (let i = 0; i < startWeekday; i++) cells.push(null);
            for (let d = 1; d <= totalDays; d++) {
              cells.push(new Date(year, m, d));
            }
            while (cells.length % 7 !== 0) cells.push(null);

            const monthLabel = `${start.toLocaleDateString(undefined, { month: 'long' })} ${year}`;

            return (
              <div className="month-card" key={m}>
                <div className="month-header">{monthLabel}</div>
                <div className="month-grid">
                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
                    <div key={d} className="dow">{d}</div>
                  ))}
                  {cells.map((d, idx) => {
                    if (!d) return <div key={idx} className="day-cell empty" />;
                    const key = toLocalDateOnlyString(d);
                    const tasks = tasksByDay.get(key) || [];
                    const isToday = sameDay(d, today);
                    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                    return (
                      <div key={idx} className={`day-cell ${isToday ? 'today-ring' : ''} ${isWeekend ? 'weekend' : ''}`} title={tasks.map(t => `• ${t.text}`).join('\n')}>
                        <div className="day-num">{d.getDate()}</div>
                        {tasks.length > 0 && (
                          <div className="task-badge">{tasks.length}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
