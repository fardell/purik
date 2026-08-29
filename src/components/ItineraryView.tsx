import React, { useState } from 'react';
import type { Activity, Itinerary } from '../types';
import { optimizeActivitiesRoute, calculateHaversineDistance } from '../utils/routeOptimizer';
import { saveItineraryOffline } from '../utils/offlineStore';
import { Calendar, Clock, DollarSign, MapPin, CheckCircle2, Circle, Zap, Download, Video, Navigation } from 'lucide-react';
import { TelegramSDK } from '../utils/telegramSdk';

interface ItineraryViewProps {
  itinerary: Itinerary;
  onUpdateItinerary: (updated: Itinerary) => void;
  onSelectActivityOnMap?: (act: Activity, dayNum: number) => void;
}

export const ItineraryView: React.FC<ItineraryViewProps> = ({
  itinerary,
  onUpdateItinerary,
  onSelectActivityOnMap,
}) => {
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);
  const [isSavedOffline, setIsSavedOffline] = useState<boolean>(!!itinerary.isOfflineCached);

  const currentDay = itinerary.days[activeDayIndex] || itinerary.days[0];

  const handleToggleActivity = (actId: string) => {
    TelegramSDK.hapticSelection();
    const updatedDays = itinerary.days.map((day, idx) => {
      if (idx !== activeDayIndex) return day;
      return {
        ...day,
        activities: day.activities.map((act) =>
          act.id === actId ? { ...act, completed: !act.completed } : act
        ),
      };
    });

    const updated = { ...itinerary, days: updatedDays };
    onUpdateItinerary(updated);
  };

  const handleOptimizeCurrentDayRoute = () => {
    if (!currentDay) return;
    TelegramSDK.hapticSelection();

    const reordered = optimizeActivitiesRoute(currentDay.activities);

    // Recalculate distance
    let totalDist = 0;
    for (let i = 0; i < reordered.length - 1; i++) {
      totalDist += calculateHaversineDistance(reordered[i].location, reordered[i + 1].location);
    }

    const updatedDays = itinerary.days.map((day, idx) => {
      if (idx !== activeDayIndex) return day;
      return {
        ...day,
        activities: reordered,
        totalDistanceKm: Math.round(totalDist * 10) / 10,
      };
    });

    const updated = { ...itinerary, days: updatedDays };
    onUpdateItinerary(updated);
    TelegramSDK.hapticNotification('success');
  };

  const handleSaveOffline = async () => {
    await saveItineraryOffline(itinerary);
    setIsSavedOffline(true);
    TelegramSDK.hapticNotification('success');
  };

  // Calculate budget stats
  const totalCost = itinerary.days.reduce(
    (sum, d) => sum + d.activities.reduce((aSum, a) => aSum + a.estimatedCost, 0),
    0
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Itinerary Header & Offline Save Banner */}
      <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl text-white shadow-md flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 uppercase tracking-wider">
            {itinerary.destination}
          </span>
          <h2 className="text-lg font-extrabold mt-1">{itinerary.title}</h2>
          <p className="text-xs text-blue-100 flex items-center gap-2 mt-0.5">
            <Calendar className="w-3.5 h-3.5" /> {itinerary.days.length} Días
            <span>•</span>
            <DollarSign className="w-3.5 h-3.5" /> Total Estimado: ${totalCost} USD
          </p>
        </div>

        <button
          onClick={handleSaveOffline}
          className={`px-3 py-2 text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5 shrink-0 ${
            isSavedOffline
              ? 'bg-emerald-500 text-white'
              : 'bg-white text-blue-700 hover:bg-blue-50'
          }`}
        >
          <Download className="w-4 h-4" />
          {isSavedOffline ? 'Guardado Offline' : 'Guardar Offline'}
        </button>
      </div>

      {/* Days Tabs Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {itinerary.days.map((day, idx) => (
          <button
            key={day.dayNumber}
            onClick={() => {
              setActiveDayIndex(idx);
              TelegramSDK.hapticSelection();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeDayIndex === idx
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Día {day.dayNumber}
            <span className="text-[10px] opacity-80">({day.activities.length})</span>
          </button>
        ))}
      </div>

      {/* Day Overview & Route Optimizer Button */}
      {currentDay && (
        <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 font-extrabold text-sm">
              Día {currentDay.dayNumber}
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Resumen del Día
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>Distancia Total: ~{currentDay.totalDistanceKm} km</span>
                <span>•</span>
                <Clock className="w-3 h-3 text-slate-400 inline" /> {currentDay.estimatedDurationHours} hrs
              </p>
            </div>
          </div>

          <button
            onClick={handleOptimizeCurrentDayRoute}
            className="px-3 py-1.5 text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 border border-amber-500/30 rounded-xl transition-all flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            Optimizar Ruta
          </button>
        </div>
      )}

      {/* Timeline Activities List */}
      <div className="flex flex-col gap-2.5">
        {currentDay?.activities.map((act, index) => (
          <div
            key={act.id}
            className={`p-3.5 bg-white dark:bg-slate-900 rounded-2xl border transition-all shadow-xs flex items-start gap-3 ${
              act.completed
                ? 'border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/20 dark:bg-emerald-950/10 opacity-75'
                : 'border-slate-200 dark:border-slate-800 hover:border-blue-300'
            }`}
          >
            {/* Completion Checkbox */}
            <button
              onClick={() => handleToggleActivity(act.id)}
              className="mt-0.5 text-slate-400 hover:text-emerald-500 focus:outline-none transition-colors"
            >
              {act.completed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
              ) : (
                <Circle className="w-5 h-5" />
              )}
            </button>

            {/* Content Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {act.timeSlot || `Parada #${index + 1}`}
                </span>
                {act.category === 'tiktok_spot' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-300 flex items-center gap-1">
                    <Video className="w-3 h-3" /> TikTok Spot
                  </span>
                )}
                {act.tiktokAuthor && (
                  <span className="text-[10px] font-medium text-pink-500">
                    {act.tiktokAuthor}
                  </span>
                )}
              </div>

              <h4 className={`text-sm font-bold mt-1 text-slate-900 dark:text-slate-100 ${act.completed ? 'line-through text-slate-400' : ''}`}>
                {act.title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {act.description}
              </p>

              <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  {act.location.name}
                </span>
              </div>
            </div>

            {/* Cost & Map Action */}
            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {act.estimatedCost > 0 ? `$${act.estimatedCost} USD` : 'Gratis'}
              </span>

              {onSelectActivityOnMap && (
                <button
                  onClick={() => onSelectActivityOnMap(act, currentDay.dayNumber)}
                  className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  title="Ver en el Mapa"
                >
                  <Navigation className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
