import type { ChatMessage, Itinerary } from '../types';
import { buildOptimizedDays } from '../utils/routeOptimizer';

export interface GenerateItineraryOptions {
  destination: string;
  daysCount: number;
  budgetType: 'económico' | 'moderado' | 'lujo';
  interests: string[];
}

/**
 * Generates a complete travel itinerary powered by the AI Travel Agent.
 */
export function generateItineraryByAI(options: GenerateItineraryOptions): Itinerary {
  const { destination, daysCount, budgetType } = options;

  // Base coordinates depending on destination
  let baseCoords = { lat: 35.6762, lng: 139.6503 }; // Default Tokyo
  const destLower = destination.toLowerCase();

  if (destLower.includes('par')) {
    baseCoords = { lat: 48.8566, lng: 2.3522 };
  } else if (destLower.includes('medell') || destLower.includes('colombia')) {
    baseCoords = { lat: 6.2442, lng: -75.5812 };
  } else if (destLower.includes('roma') || destLower.includes('ital')) {
    baseCoords = { lat: 41.9028, lng: 12.4964 };
  } else if (destLower.includes('barcelona') || destLower.includes('espa')) {
    baseCoords = { lat: 41.3851, lng: 2.1734 };
  } else if (destLower.includes('nueva york') || destLower.includes('ny') || destLower.includes('york')) {
    baseCoords = { lat: 40.7128, lng: -74.006 };
  }

  // Generate activities based on destination & budget
  const sampleActivities = [
    {
      id: `act-1`,
      title: `Desayuno en Café Local de ${destination}`,
      description: 'Café de especialidad y gastronomía típica para empezar el día.',
      category: 'food' as const,
      location: { name: `Centro de ${destination}`, lat: baseCoords.lat + 0.005, lng: baseCoords.lng + 0.003 },
      estimatedCost: budgetType === 'lujo' ? 35 : budgetType === 'económico' ? 8 : 15,
      completed: false,
      order: 1,
    },
    {
      id: `act-2`,
      title: `Recorrido Histórico & Plaza Principal`,
      description: 'Paseo guiado por el centro histórico y monumentos icónicos.',
      category: 'sightseeing' as const,
      location: { name: `Plaza Central de ${destination}`, lat: baseCoords.lat - 0.004, lng: baseCoords.lng + 0.008 },
      estimatedCost: 0,
      completed: false,
      order: 2,
    },
    {
      id: `act-3`,
      title: `Almuerzo Recomendado por TikTok Creators`,
      description: 'Plato estrella de la ciudad recomendado por viajeros locales.',
      category: 'tiktok_spot' as const,
      location: { name: `Zona Gastronómica`, lat: baseCoords.lat + 0.008, lng: baseCoords.lng - 0.005 },
      estimatedCost: budgetType === 'lujo' ? 70 : budgetType === 'económico' ? 12 : 25,
      completed: false,
      order: 3,
    },
    {
      id: `act-4`,
      title: `Mirador Panorámico & Galería de Arte`,
      description: 'Increíbles vistas en altura para tomar fotografías memorables.',
      category: 'activity' as const,
      location: { name: `Mirador Principal`, lat: baseCoords.lat - 0.007, lng: baseCoords.lng - 0.009 },
      estimatedCost: budgetType === 'lujo' ? 40 : budgetType === 'económico' ? 10 : 20,
      completed: false,
      order: 4,
    },
    {
      id: `act-5`,
      title: `Cena y Mercado Nocturno`,
      description: 'Experiencia nocturna con comida callejera o cena acogedora.',
      category: 'food' as const,
      location: { name: `Distrito Nocturno`, lat: baseCoords.lat + 0.003, lng: baseCoords.lng - 0.002 },
      estimatedCost: budgetType === 'lujo' ? 90 : budgetType === 'económico' ? 15 : 35,
      completed: false,
      order: 5,
    },
  ];

  // Repeat & adjust for specified number of days
  const totalActivitiesCount = daysCount * 3;
  const expandedActivities = [];
  for (let i = 0; i < totalActivitiesCount; i++) {
    const baseAct = sampleActivities[i % sampleActivities.length];
    expandedActivities.push({
      ...baseAct,
      id: `act-gen-${Date.now()}-${i}`,
      title: `${baseAct.title} #${Math.floor(i / 3) + 1}`,
      location: {
        ...baseAct.location,
        lat: baseCoords.lat + (Math.random() - 0.5) * 0.03,
        lng: baseCoords.lng + (Math.random() - 0.5) * 0.03,
      },
    });
  }

  const startDate = new Date().toISOString().split('T')[0];
  const days = buildOptimizedDays(expandedActivities, daysCount, startDate);

  const totalCost = days.reduce(
    (sum, day) => sum + day.activities.reduce((dSum, a) => dSum + a.estimatedCost, 0),
    0
  );

  return {
    id: `itinerary-${Date.now()}`,
    title: `Viaje Increíble a ${destination}`,
    destination,
    startDate,
    endDate: new Date(Date.now() + daysCount * 86400000).toISOString().split('T')[0],
    days,
    budget: {
      currency: 'USD',
      totalBudget: totalCost * 1.2,
      spentAmount: 0,
      categoryBreakdown: {
        food: totalCost * 0.4,
        sightseeing: totalCost * 0.15,
        hotel: totalCost * 0.25,
        activity: totalCost * 0.15,
        shopping: totalCost * 0.05,
        tiktok_spot: 0,
        transport: 0,
      },
    },
    tiktokImports: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Handles conversational queries to the AI Travel Agent.
 */
export async function getAIAgentResponse(
  userText: string,
  _currentItinerary: Itinerary | null
): Promise<ChatMessage> {
  await new Promise((r) => setTimeout(r, 900));

  const textLower = userText.toLowerCase();

  if (textLower.includes('crear') || textLower.includes('viaje') || textLower.includes('planear')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      text: '¡Con gusto preparo tu nuevo viaje! Cuéntame: ¿A qué destino quieres ir, por cuántos días y con qué presupuesto aproximado?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedActions: [
        { label: 'Planear viaje a Tokio (5 días)', action: 'CREATE_ITINERARY', payload: { destination: 'Tokio', daysCount: 5 } },
        { label: 'Planear viaje a París (3 días)', action: 'CREATE_ITINERARY', payload: { destination: 'París', daysCount: 3 } },
        { label: 'Planear viaje a Medellín (4 días)', action: 'CREATE_ITINERARY', payload: { destination: 'Medellín', daysCount: 4 } },
      ],
    };
  }

  if (textLower.includes('tiktok') || textLower.includes('video')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      text: '¡Puedo analizar cualquier video de TikTok de viajes! Pega el enlace aquí o en la pestaña TikTok. Extraeré los lugares, los ubicaré en el mapa y optimizaré tus rutas.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }

  if (textLower.includes('mapa') || textLower.includes('offline') || textLower.includes('pmtiles')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      text: 'Todos los mapas de tus viajes se descargan en formato PMTiles para que funcionen 100% offline sin consumir datos durante tu viaje.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }

  return {
    id: `msg-${Date.now()}`,
    sender: 'agent',
    text: `Entendido. He registrado tu consulta sobre "${userText}". Puedo optimizar tus rutas diarias, analizar videos de TikTok o recalcular tu presupuesto.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    suggestedActions: [
      { label: 'Optimizar rutas en el Mapa', action: 'OPEN_MAP' },
      { label: 'Pegar TikTok de Viajes', action: 'OPEN_TIKTOK' },
    ],
  };
}
