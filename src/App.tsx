import { useEffect, useState } from 'react';
import type { Itinerary, Activity, ExtractedPlace } from './types';
import { generateItineraryByAI } from './services/aiAgentService';
import { getOfflineItineraries, saveItineraryOffline } from './utils/offlineStore';
import { TelegramSDK } from './utils/telegramSdk';
import { AgentChat } from './components/AgentChat';
import { MapView } from './components/MapView';
import { TikTokAnalyzer } from './components/TikTokAnalyzer';
import { ItineraryView } from './components/ItineraryView';
import { Bot, Map, Video, Calendar, Sparkles, RefreshCw, UserCheck } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'map' | 'tiktok' | 'itinerary'>('chat');
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [selectedMapDay, setSelectedMapDay] = useState<number>(1);
  const [tgUser, setTgUser] = useState<any>(null);

  useEffect(() => {
    // 1. Initialize Telegram WebApp SDK
    TelegramSDK.init();
    const user = TelegramSDK.getUser();
    setTgUser(user);

    // 2. Load offline itinerary or create default initial Tokio trip
    async function loadInitialData() {
      const offlineItems = await getOfflineItineraries();
      if (offlineItems.length > 0) {
        setItinerary(offlineItems[0]);
      } else {
        const defaultTrip = generateItineraryByAI({
          destination: 'Tokio',
          daysCount: 5,
          budgetType: 'moderado',
          interests: ['food', 'sightseeing', 'tiktok_spot'],
        });
        setItinerary(defaultTrip);
        await saveItineraryOffline(defaultTrip);
      }
    }
    loadInitialData();
  }, []);

  // Handle generating a new trip from Chat or Form
  const handleGenerateItinerary = (destination: string, daysCount: number) => {
    const newTrip = generateItineraryByAI({
      destination,
      daysCount,
      budgetType: 'moderado',
      interests: ['food', 'sightseeing', 'tiktok_spot'],
    });
    setItinerary(newTrip);
    saveItineraryOffline(newTrip);
    setActiveTab('itinerary');
    TelegramSDK.hapticNotification('success');
  };

  // Handle adding extracted TikTok places into current itinerary
  const handleAddTikTokPlaces = (extractedPlaces: ExtractedPlace[]) => {
    if (!itinerary) return;

    const newActivities: Activity[] = extractedPlaces.map((p, idx) => ({
      id: `act-tk-${Date.now()}-${idx}`,
      title: p.name,
      description: p.description,
      category: 'tiktok_spot' as const,
      location: p.location,
      estimatedCost: p.estimatedCost,
      tiktokUrl: p.tiktokUrl,
      tiktokAuthor: p.tiktokAuthor,
      completed: false,
      order: itinerary.days[0]?.activities.length + idx + 1,
    }));

    const updatedDays = itinerary.days.map((day, idx) => {
      if (idx !== 0) return day;
      return {
        ...day,
        activities: [...day.activities, ...newActivities],
      };
    });

    const updatedItinerary = {
      ...itinerary,
      days: updatedDays,
      updatedAt: new Date().toISOString(),
    };

    setItinerary(updatedItinerary);
    saveItineraryOffline(updatedItinerary);
    setActiveTab('map');
    TelegramSDK.hapticNotification('success');
  };

  const currentDayActivities = itinerary?.days[selectedMapDay - 1]?.activities || itinerary?.days[0]?.activities || [];

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans pb-20">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-3 shadow-xs">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-pink-500 text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                Purik Travel Agent
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  TWA SDK
                </span>
              </h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-emerald-500" />
                {tgUser ? `Hola, ${tgUser.first_name}` : 'Telegram Mini App'}
              </p>
            </div>
          </div>

          {/* New Trip Quick Button */}
          <button
            onClick={() => handleGenerateItinerary('París', 3)}
            className="px-3 py-1.5 text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Nuevo Viaje
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto p-4 flex flex-col gap-4">
        {activeTab === 'chat' && (
          <AgentChat
            currentItinerary={itinerary}
            onGenerateItinerary={handleGenerateItinerary}
            onOpenMap={() => setActiveTab('map')}
            onOpenTikTok={() => setActiveTab('tiktok')}
          />
        )}

        {activeTab === 'map' && itinerary && (
          <div className="flex flex-col gap-3">
            {/* Day Selector Pill Bar for Map */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {itinerary.days.map((day) => (
                <button
                  key={day.dayNumber}
                  onClick={() => {
                    setSelectedMapDay(day.dayNumber);
                    TelegramSDK.hapticSelection();
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    selectedMapDay === day.dayNumber
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  Día {day.dayNumber}
                </button>
              ))}
            </div>

            <MapView
              activities={currentDayActivities}
              selectedDayNumber={selectedMapDay}
              destinationName={itinerary.destination}
            />
          </div>
        )}

        {activeTab === 'tiktok' && (
          <TikTokAnalyzer onAddPlacesToItinerary={handleAddTikTokPlaces} />
        )}

        {activeTab === 'itinerary' && itinerary && (
          <ItineraryView
            itinerary={itinerary}
            onUpdateItinerary={(updated) => setItinerary(updated)}
            onSelectActivityOnMap={(_act, dayNum) => {
              setSelectedMapDay(dayNum);
              setActiveTab('map');
            }}
          />
        )}
      </main>

      {/* Bottom Navigation Dock (Telegram Style) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-4 py-2">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <button
            onClick={() => {
              setActiveTab('chat');
              TelegramSDK.hapticSelection();
            }}
            className={`flex flex-col items-center gap-1 p-1.5 transition-all ${
              activeTab === 'chat'
                ? 'text-blue-600 dark:text-blue-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Bot className="w-5 h-5" />
            <span className="text-[10px]">Agente IA</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('map');
              TelegramSDK.hapticSelection();
            }}
            className={`flex flex-col items-center gap-1 p-1.5 transition-all ${
              activeTab === 'map'
                ? 'text-blue-600 dark:text-blue-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Map className="w-5 h-5" />
            <span className="text-[10px]">Mapa PMTiles</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('tiktok');
              TelegramSDK.hapticSelection();
            }}
            className={`flex flex-col items-center gap-1 p-1.5 transition-all ${
              activeTab === 'tiktok'
                ? 'text-pink-500 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Video className="w-5 h-5" />
            <span className="text-[10px]">TikTok</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('itinerary');
              TelegramSDK.hapticSelection();
            }}
            className={`flex flex-col items-center gap-1 p-1.5 transition-all ${
              activeTab === 'itinerary'
                ? 'text-blue-600 dark:text-blue-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[10px]">Itinerario</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
