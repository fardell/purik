import type { ExtractedPlace, TikTokImport } from '../types';

/**
 * Mock database of known places for demo/simulated TikTok URL parsing.
 * In a production backend, this connects to Node.js backend with yt-dlp / TikTok API + Gemini/OpenAI vision & audio transcription.
 */
const TIKTOK_MOCK_DATABASE: Record<string, ExtractedPlace[]> = {
  tokyo: [
    {
      id: 'place-tk-1',
      name: 'Ichiran Ramen Shibuya',
      category: 'food',
      location: { name: 'Shibuya, Tokyo', address: '1 Chome-22-7 Jinnan, Shibuya City, Tokyo', lat: 35.6617, lng: 139.7003 },
      description: 'Famoso ramen en cabinas individuales recomendado en TikTok por su caldo tonkotsu cremoso.',
      estimatedCost: 15,
      recommendedDurationMinutes: 45,
    },
    {
      id: 'place-tk-2',
      name: 'Shibuya Sky Observation Deck',
      category: 'sightseeing',
      location: { name: 'Shibuya Scramble Square, Tokyo', address: '2 Chome-24-12 Shibuya, Tokyo', lat: 35.6585, lng: 139.7023 },
      description: 'Vista panorámica de 360 grados de todo Tokio y el Scramble Crossing desde la azotea.',
      estimatedCost: 20,
      recommendedDurationMinutes: 60,
    },
    {
      id: 'place-tk-3',
      name: 'teamLab Planets',
      category: 'activity',
      location: { name: 'Toyosu, Tokyo', address: '6 Chome-1-16 Toyosu, Koto City, Tokyo', lat: 35.6491, lng: 139.7898 },
      description: 'Experiencia de arte digital inmersiva donde caminas sobre el agua.',
      estimatedCost: 28,
      recommendedDurationMinutes: 90,
    },
  ],
  paris: [
    {
      id: 'place-pa-1',
      name: 'Café de Flore',
      category: 'food',
      location: { name: 'Saint-Germain-des-Prés, París', address: '172 Blvd Saint-Germain, 75006 Paris', lat: 48.8542, lng: 2.3325 },
      description: 'Café histórico parisino viral por su chocolate caliente y croissants artesanales.',
      estimatedCost: 18,
      recommendedDurationMinutes: 45,
    },
    {
      id: 'place-pa-2',
      name: 'Montmartre & Sacré-Cœur',
      category: 'sightseeing',
      location: { name: 'Montmartre, París', address: '35 Rue du Chevalier de la Barre, 75018 Paris', lat: 48.8867, lng: 2.3431 },
      description: 'Barrio bohemio con artistas callejeros y la mejor vista panorámica de París al atardecer.',
      estimatedCost: 0,
      recommendedDurationMinutes: 120,
    },
  ],
  medellin: [
    {
      id: 'place-med-1',
      name: 'Comuna 13 & Escaleras Eléctricas',
      category: 'sightseeing',
      location: { name: 'Comuna 13, Medellín', address: 'San Javier, Medellín, Antioquia', lat: 6.2514, lng: -75.6174 },
      description: 'Tour de graffitis, historia, bailarines en vivo y las famosas escaleras eléctricas al aire libre.',
      estimatedCost: 10,
      recommendedDurationMinutes: 120,
    },
    {
      id: 'place-med-2',
      name: 'El Cielo Restaurant',
      category: 'food',
      location: { name: 'El Poblado, Medellín', address: 'Calle 7D #43v-36, Medellín', lat: 6.2085, lng: -75.5684 },
      description: 'Experiencia gastronómica sensorial de alta cocina colombiana con estrella Michelin.',
      estimatedCost: 85,
      recommendedDurationMinutes: 150,
    },
  ],
};

/**
 * Validates if the string looks like a valid TikTok URL.
 */
export function isValidTikTokUrl(url: string): boolean {
  return /tiktok\.com/i.test(url) || /vm\.tiktok/i.test(url);
}

/**
 * Simulates analyzing a TikTok video URL using AI computer vision / audio transcript parsing.
 */
export async function processTikTokUrl(url: string): Promise<TikTokImport> {
  if (!isValidTikTokUrl(url)) {
    throw new Error('Por favor ingresa un enlace válido de TikTok (ej. https://vm.tiktok.com/...)');
  }

  // Simulate network & AI processing delay
  await new Promise((res) => setTimeout(res, 1800));

  const urlLower = url.toLowerCase();
  let selectedPlaces: ExtractedPlace[] = TIKTOK_MOCK_DATABASE.tokyo;

  if (urlLower.includes('paris') || urlLower.includes('france')) {
    selectedPlaces = TIKTOK_MOCK_DATABASE.paris;
  } else if (urlLower.includes('medellin') || urlLower.includes('colombia')) {
    selectedPlaces = TIKTOK_MOCK_DATABASE.medellin;
  }

  // Add video link & author to extracted places
  const authorMatch = url.match(/@([\w.-]+)/);
  const authorName = authorMatch ? `@${authorMatch[1]}` : '@travel_creator';

  const placesWithMeta = selectedPlaces.map((p, i) => ({
    ...p,
    id: `extracted-${Date.now()}-${i}`,
    tiktokUrl: url,
    tiktokAuthor: authorName,
  }));

  return {
    id: `import-${Date.now()}`,
    url,
    videoTitle: `Lugares imperdibles de viaje extraídos de TikTok (${placesWithMeta.length} paradas detectadas)`,
    author: authorName,
    extractedPlaces: placesWithMeta,
    status: 'completed',
    createdAt: new Date().toISOString(),
  };
}
