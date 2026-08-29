import React, { useState } from 'react';
import { processTikTokUrl, isValidTikTokUrl } from '../services/tiktokService';
import type { ExtractedPlace, TikTokImport } from '../types';
import { Video, Sparkles, MapPin, Plus, CheckCircle2, AlertCircle, Link as LinkIcon, Compass } from 'lucide-react';
import { TelegramSDK } from '../utils/telegramSdk';

interface TikTokAnalyzerProps {
  onAddPlacesToItinerary: (places: ExtractedPlace[]) => void;
}

export const TikTokAnalyzer: React.FC<TikTokAnalyzerProps> = ({ onAddPlacesToItinerary }) => {
  const [tiktokUrl, setTiktokUrl] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [currentResult, setCurrentResult] = useState<TikTokImport | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [added, setAdded] = useState<boolean>(false);

  const sampleLinks = [
    { label: 'TikTok Tokio (Ramen & Shibuya)', url: 'https://www.tiktok.com/@travel_creator/video/tokyo-food-spots' },
    { label: 'TikTok París (Cafés & Montmartre)', url: 'https://www.tiktok.com/@voyage_paris/video/paris-hidden-cafes' },
    { label: 'TikTok Medellín (Comuna 13 & El Cielo)', url: 'https://www.tiktok.com/@colombia_travel/video/medellin-spots' },
  ];

  const handleAnalyze = async (urlToAnalyze?: string) => {
    const url = urlToAnalyze || tiktokUrl;
    if (!url.trim()) return;

    if (!isValidTikTokUrl(url)) {
      setErrorMsg('Por favor ingresa un enlace válido de TikTok (ej. tiktok.com/...)');
      TelegramSDK.hapticNotification('error');
      return;
    }

    setErrorMsg(null);
    setIsProcessing(true);
    setAdded(false);
    TelegramSDK.hapticSelection();

    try {
      const result = await processTikTokUrl(url);
      setCurrentResult(result);
      TelegramSDK.hapticNotification('success');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al analizar el video de TikTok');
      TelegramSDK.hapticNotification('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddToItinerary = () => {
    if (!currentResult || currentResult.extractedPlaces.length === 0) return;
    onAddPlacesToItinerary(currentResult.extractedPlaces);
    setAdded(true);
    TelegramSDK.hapticNotification('success');
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 text-white shadow-md">
          <Video className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            Analizador de TikToks de Viaje
            <Sparkles className="w-4 h-4 text-pink-500 fill-pink-500" />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pega un enlace de TikTok para que el Agente IA detecte automáticamente los lugares y los añada al mapa.
          </p>
        </div>
      </div>

      {/* URL Input Form */}
      <div className="flex flex-col gap-2">
        <div className="relative flex items-center">
          <LinkIcon className="absolute left-3.5 w-4 h-4 text-slate-400" />
          <input
            type="url"
            placeholder="https://www.tiktok.com/@usuario/video/..."
            value={tiktokUrl}
            onChange={(e) => setTiktokUrl(e.target.value)}
            className="w-full pl-10 pr-24 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
          />
          <button
            onClick={() => handleAnalyze()}
            disabled={isProcessing || !tiktokUrl.trim()}
            className="absolute right-1.5 px-3 py-1.5 text-xs font-bold bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 disabled:opacity-50 text-white rounded-lg shadow transition-all flex items-center gap-1"
          >
            {isProcessing ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" /> Analizar
              </>
            )}
          </button>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="flex items-center gap-1.5 text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick Sample Links */}
        <div className="flex flex-wrap gap-1.5 mt-1">
          <span className="text-[11px] text-slate-400 self-center mr-1">Probar de ejemplo:</span>
          {sampleLinks.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => {
                setTiktokUrl(sample.url);
                handleAnalyze(sample.url);
              }}
              className="text-[10px] font-medium px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-pink-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Processing Loader State */}
      {isProcessing && (
        <div className="flex flex-col items-center justify-center p-8 bg-pink-50/50 dark:bg-slate-800/40 rounded-xl border border-pink-100 dark:border-slate-800 text-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-pink-500/30 border-t-pink-500 animate-spin" />
            <Sparkles className="w-5 h-5 text-pink-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Analizando video con IA...
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Extrayendo audio, transcripción y coordenadas geográficas de los lugares.
            </p>
          </div>
        </div>
      )}

      {/* Extracted Places Result Card */}
      {currentResult && !isProcessing && (
        <div className="flex flex-col gap-3 p-3 bg-pink-50/40 dark:bg-slate-800/60 rounded-xl border border-pink-200/60 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-pink-500 text-white">
                {currentResult.author}
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {currentResult.extractedPlaces.length} Lugares Detectados
              </span>
            </div>

            <button
              onClick={handleAddToItinerary}
              disabled={added}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5 ${
                added
                  ? 'bg-emerald-600 text-white cursor-default'
                  : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white'
              }`}
            >
              {added ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> ¡Agregados al Mapa!
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" /> Agregar al Itinerario
                </>
              )}
            </button>
          </div>

          {/* List of extracted places */}
          <div className="flex flex-col gap-2 mt-1">
            {currentResult.extractedPlaces.map((place) => (
              <div
                key={place.id}
                className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2 shadow-xs"
              >
                <div className="flex items-start gap-2">
                  <div className="p-1.5 rounded-lg bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {place.name}
                    </h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {place.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Compass className="w-3 h-3 text-slate-400" /> {place.location.name}
                      </span>
                    </div>
                  </div>
                </div>

                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                  {place.estimatedCost > 0 ? `$${place.estimatedCost} USD` : 'Gratis'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
