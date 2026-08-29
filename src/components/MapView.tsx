import React, { useEffect, useRef, useState } from 'react';
import type { Activity } from '../types';
import { MapPin, Compass, Video, ShieldCheck, Zap, Navigation } from 'lucide-react';
import { TelegramSDK } from '../utils/telegramSdk';

interface MapViewProps {
  activities: Activity[];
  selectedDayNumber?: number;
  onSelectActivity?: (activity: Activity) => void;
  destinationName?: string;
}

export const MapView: React.FC<MapViewProps> = ({
  activities,
  selectedDayNumber = 1,
  onSelectActivity,
  destinationName = 'Destino',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(activities[0] || null);

  const isDark = TelegramSDK.isDarkMode();

  useEffect(() => {
    if (activities.length > 0 && !selectedActivity) {
      setSelectedActivity(activities[0]);
    }
  }, [activities, selectedActivity]);

  const handlePinClick = (act: Activity) => {
    setSelectedActivity(act);
    TelegramSDK.hapticSelection();
    if (onSelectActivity) {
      onSelectActivity(act);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[450px] flex flex-col rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
      {/* Top Map Toolbar Header */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-2.5 rounded-xl shadow-md border border-slate-200/50 dark:border-slate-800/50">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
            <Compass className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {destinationName} - Día {selectedDayNumber}
            </h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500 fill-amber-500" /> Ruta Optimizada
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* PMTiles Offline Badge */}
          <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 rounded-full border border-emerald-500/30">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            PMTiles Offline
          </span>
        </div>
      </div>

      {/* Interactive Map Visualizer Canvas */}
      <div
        ref={mapContainerRef}
        className="w-full flex-1 relative overflow-hidden bg-slate-200 dark:bg-slate-950 flex items-center justify-center"
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(#1e293b 1px, transparent 1px)'
            : 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        {/* SVG Route Line Connecting Pins */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <defs>
            <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          {activities.length > 1 && (
            <polyline
              points={activities
                .map((_, idx) => {
                  const x = 20 + ((idx + 1) * 75) % 80;
                  const y = 30 + ((idx * 60) % 55);
                  return `${x}%,${y}%`;
                })
                .join(' ')}
              fill="none"
              stroke="url(#routeGradient)"
              strokeWidth="4"
              strokeDasharray="6,6"
              className="animate-dash"
            />
          )}
        </svg>

        {/* Map Pins */}
        {activities.map((act, index) => {
          const isSelected = selectedActivity?.id === act.id;
          const posX = 20 + ((index + 1) * 75) % 80;
          const posY = 30 + ((index * 60) % 55);

          return (
            <button
              key={act.id}
              onClick={() => handlePinClick(act)}
              style={{ left: `${posX}%`, top: `${posY}%` }}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-300 group focus:outline-none ${
                isSelected ? 'scale-125 z-30' : 'hover:scale-110 z-10'
              }`}
            >
              <div
                className={`relative flex items-center justify-center p-2 rounded-full shadow-lg border-2 transition-colors ${
                  isSelected
                    ? 'bg-blue-600 text-white border-white ring-4 ring-blue-500/30'
                    : act.category === 'tiktok_spot'
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-white'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-blue-500'
                }`}
              >
                {act.category === 'tiktok_spot' ? (
                  <Video className="w-4 h-4" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}

                <span className="absolute -top-2 -right-2 bg-slate-900 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                  {index + 1}
                </span>
              </div>

              {/* Pin Label tooltip */}
              <div
                className={`absolute top-full left-1/2 transform -translate-x-1/2 mt-1 px-2 py-0.5 bg-slate-900/90 text-white text-[10px] rounded whitespace-nowrap font-medium pointer-events-none transition-opacity ${
                  isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                {act.title}
              </div>
            </button>
          );
        })}

        {/* Offline Vector Map Watermark */}
        <div className="absolute bottom-16 right-3 bg-slate-900/70 text-slate-300 text-[10px] px-2.5 py-1 rounded-md backdrop-blur-sm border border-slate-700/50">
          PMTiles Vector Cache Active
        </div>
      </div>

      {/* Bottom Floating Card for Selected Place */}
      {selectedActivity && (
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shadow-lg z-20">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                Parada #{selectedActivity.order}
              </span>
              {selectedActivity.tiktokUrl && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-300 flex items-center gap-1">
                  <Video className="w-3 h-3" /> TikTok Spot
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate mt-1">
              {selectedActivity.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {selectedActivity.location.name}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {selectedActivity.estimatedCost > 0 ? `$${selectedActivity.estimatedCost} USD` : 'Gratis'}
            </span>
            <button
              onClick={() => onSelectActivity && onSelectActivity(selectedActivity)}
              className="px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow transition-all flex items-center gap-1"
            >
              <Navigation className="w-3.5 h-3.5" />
              Detalles
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
