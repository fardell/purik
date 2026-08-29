import React, { useState } from 'react';
import type { ChatMessage, Itinerary } from '../types';
import { getAIAgentResponse } from '../services/aiAgentService';
import { Bot, Send, User, Sparkles } from 'lucide-react';
import { TelegramSDK } from '../utils/telegramSdk';

interface AgentChatProps {
  currentItinerary: Itinerary | null;
  onGenerateItinerary: (dest: string, days: number) => void;
  onOpenMap: () => void;
  onOpenTikTok: () => void;
}

export const AgentChat: React.FC<AgentChatProps> = ({
  currentItinerary,
  onGenerateItinerary,
  onOpenMap,
  onOpenTikTok,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'agent',
      text: '¡Hola! Soy tu Agente de Viajes Purik. ¿A dónde te gustaría viajar hoy? Puedo armar tu itinerario completo, optimizar tus rutas y extraer lugares de tus TikToks favoritos.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedActions: [
        { label: 'Planear viaje a Tokio (5 días)', action: 'CREATE_ITINERARY', payload: { destination: 'Tokio', daysCount: 5 } },
        { label: 'Planear viaje a París (3 días)', action: 'CREATE_ITINERARY', payload: { destination: 'París', daysCount: 3 } },
        { label: 'Analizar TikTok de Viajes', action: 'OPEN_TIKTOK' },
      ],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);
    TelegramSDK.hapticSelection();

    try {
      const response = await getAIAgentResponse(text, currentItinerary);
      setMessages((prev) => [...prev, response]);
      TelegramSDK.hapticNotification('success');
    } catch (e) {
      // Fallback
    } finally {
      setIsTyping(false);
    }
  };

  const handleActionClick = (actionObj: { action: string; payload?: any }) => {
    TelegramSDK.hapticSelection();
    if (actionObj.action === 'CREATE_ITINERARY') {
      onGenerateItinerary(actionObj.payload?.destination || 'Tokio', actionObj.payload?.daysCount || 5);
    } else if (actionObj.action === 'OPEN_MAP') {
      onOpenMap();
    } else if (actionObj.action === 'OPEN_TIKTOK') {
      onOpenTikTok();
    }
  };

  return (
    <div className="flex flex-col h-[520px] bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Agent Header */}
      <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-xl shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
              Agente Purik IA
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Organizador Inteligente & Rutas Offline
            </p>
          </div>
        </div>

        {currentItinerary && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
            {currentItinerary.destination}
          </span>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-3 overflow-y-auto flex flex-col gap-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200/60 dark:border-slate-700/60'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[10px] opacity-75">
                {msg.sender === 'agent' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                <span>{msg.sender === 'agent' ? 'Agente Purik' : 'Tú'}</span>
                <span className="ml-auto">{msg.timestamp}</span>
              </div>
              <p>{msg.text}</p>
            </div>

            {/* Quick Action Suggestions */}
            {msg.suggestedActions && (
              <div className="flex flex-wrap gap-1.5 mt-2 max-w-[85%]">
                {msg.suggestedActions.map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleActionClick(act)}
                    className="text-[10px] font-bold px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl shadow-xs transition-all flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-1.5 p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl w-fit text-xs">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]" />
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]" />
          </div>
        )}
      </div>

      {/* Input Form Footer */}
      <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2">
        <input
          type="text"
          placeholder="Escribe tu mensaje al Agente..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        />
        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim()}
          className="p-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl shadow transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
