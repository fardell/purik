export type ActivityCategory = 
  | 'food' 
  | 'sightseeing' 
  | 'hotel' 
  | 'activity' 
  | 'shopping' 
  | 'tiktok_spot' 
  | 'transport';

export interface Location {
  name: string;
  address?: string;
  lat: number;
  lng: number;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  location: Location;
  timeSlot?: string;
  estimatedCost: number;
  tiktokUrl?: string;
  tiktokAuthor?: string;
  notes?: string;
  completed: boolean;
  order: number;
}

export interface DayPlan {
  dayNumber: number;
  date: string;
  activities: Activity[];
  totalDistanceKm: number;
  estimatedDurationHours: number;
}

export interface BudgetSummary {
  currency: string;
  totalBudget: number;
  spentAmount: number;
  categoryBreakdown: Record<ActivityCategory, number>;
}

export interface ExtractedPlace {
  id: string;
  name: string;
  category: ActivityCategory;
  location: Location;
  description: string;
  estimatedCost: number;
  recommendedDurationMinutes: number;
  tiktokUrl?: string;
  tiktokAuthor?: string;
}

export interface TikTokImport {
  id: string;
  url: string;
  videoTitle?: string;
  author?: string;
  extractedPlaces: ExtractedPlace[];
  status: 'processing' | 'completed' | 'error';
  errorMessage?: string;
  createdAt: string;
}

export interface Itinerary {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  days: DayPlan[];
  budget: BudgetSummary;
  tiktokImports: TikTokImport[];
  isOfflineCached?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  suggestedActions?: {
    label: string;
    action: string;
    payload?: any;
  }[];
  extractedPlaces?: ExtractedPlace[];
}
