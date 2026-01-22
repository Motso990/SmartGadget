import React from 'react';
import { Review, Sentiment } from '../types';

interface DashboardCalendarProps {
  reviews: Review[];
}

export const DashboardCalendar: React.FC<DashboardCalendarProps> = ({ reviews }) => {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).getDay();

  // Generate days array
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const getReviewsForDay = (day: number) => {
    return reviews.filter(r => {
      const d = new Date(r.date);
      return d.getDate() === day && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
    });
  };

  const getDayColor = (dayReviews: Review[]) => {
    if (dayReviews.length === 0) return 'bg-slate-800 text-slate-500';
    
    const avgScore = dayReviews.reduce((acc, r) => acc + r.sentimentScore, 0) / dayReviews.length;
    
    if (avgScore >= 7.5) return 'bg-pink-500/20 text-pink-400 border border-pink-500/50';
    if (avgScore <= 4) return 'bg-slate-700/50 text-slate-400 border border-slate-600'; // Negative slightly muted to let pink/orange pop
    // Neutral/Mixed -> Orange
    return 'bg-orange-500/20 text-orange-400 border border-orange-500/50';
  };

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h3 className="text-lg font-semibold text-white mb-4">Review Activity Calendar ({today.toLocaleString('default', { month: 'long', year: 'numeric' })})</h3>
      <div className="grid grid-cols-7 gap-2 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="text-center text-xs font-medium text-slate-400 uppercase tracking-wider">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {blanks.map(i => <div key={`blank-${i}`} className="h-12 md:h-20" />)}
        {days.map(day => {
          const dayReviews = getReviewsForDay(day);
          const colorClass = getDayColor(dayReviews);
          return (
            <div 
              key={day} 
              className={`h-12 md:h-20 rounded-lg flex flex-col items-center justify-center transition-all hover:brightness-110 cursor-pointer relative group ${colorClass}`}
            >
              <span className="text-sm font-bold">{day}</span>
              {dayReviews.length > 0 && (
                <span className="text-xs mt-1 opacity-80">{dayReviews.length} reviews</span>
              )}
              
              {/* Tooltip */}
              {dayReviews.length > 0 && (
                 <div className="absolute bottom-full mb-2 hidden group-hover:block w-48 bg-slate-900 text-white text-xs p-2 rounded border border-slate-600 z-10 shadow-lg pointer-events-none">
                   <div className="font-semibold mb-1">{dayReviews.length} Reviews</div>
                   {dayReviews.slice(0, 3).map((r, i) => (
                     <div key={i} className="truncate text-slate-300">• {r.sentimentScore}/10 - {r.productName}</div>
                   ))}
                 </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-slate-700 border border-slate-600"></div> Negative</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-orange-500/20 border border-orange-500/50"></div> Mixed</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-pink-500/20 border border-pink-500/50"></div> Positive</div>
      </div>
    </div>
  );
};