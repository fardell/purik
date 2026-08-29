import type { Activity, DayPlan, Location } from '../types';

/**
 * Calculates the Haversine distance between two coordinates in kilometers.
 */
export function calculateHaversineDistance(loc1: Location, loc2: Location): number {
  const R = 6371; // Earth radius in km
  const dLat = ((loc2.lat - loc1.lat) * Math.PI) / 180;
  const dLng = ((loc2.lng - loc1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((loc1.lat * Math.PI) / 180) *
      Math.cos((loc2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Rounded to 1 decimal place
}

/**
 * Reorders a list of activities using a Nearest Neighbor Traveling Salesperson algorithm
 * to create the most distance-effective route.
 */
export function optimizeActivitiesRoute(activities: Activity[]): Activity[] {
  if (activities.length <= 2) return activities;

  const unvisited = [...activities];
  const optimized: Activity[] = [];

  // Start with the first activity
  let current = unvisited.shift()!;
  optimized.push(current);

  while (unvisited.length > 0) {
    let nearestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const dist = calculateHaversineDistance(current.location, unvisited[i].location);
      if (dist < minDistance) {
        minDistance = dist;
        nearestIndex = i;
      }
    }

    current = unvisited.splice(nearestIndex, 1)[0];
    optimized.push(current);
  }

  // Update order property
  return optimized.map((act, index) => ({
    ...act,
    order: index + 1,
  }));
}

/**
 * Clusters activities into balanced day plans based on geographic proximity and timeframe.
 */
export function buildOptimizedDays(
  activities: Activity[],
  numberOfDays: number,
  startDateStr: string
): DayPlan[] {
  if (activities.length === 0) return [];

  // Reorder all activities by geographic proximity first
  const reordered = optimizeActivitiesRoute(activities);

  const activitiesPerDay = Math.ceil(reordered.length / Math.max(1, numberOfDays));
  const days: DayPlan[] = [];
  const baseDate = new Date(startDateStr || Date.now());

  const timeSlots = ['09:00 - 11:00', '11:30 - 13:30', '14:30 - 16:30', '17:00 - 19:00', '19:30 - 21:30'];

  for (let i = 0; i < numberOfDays; i++) {
    const currentDate = new Date(baseDate);
    currentDate.setDate(baseDate.getDate() + i);
    const dateFormatted = currentDate.toISOString().split('T')[0];

    const dayActivities = reordered.slice(i * activitiesPerDay, (i + 1) * activitiesPerDay);
    
    // Calculate total day distance
    let totalDist = 0;
    for (let j = 0; j < dayActivities.length - 1; j++) {
      totalDist += calculateHaversineDistance(dayActivities[j].location, dayActivities[j + 1].location);
    }

    // Assign time slots to day activities
    const timedActivities = dayActivities.map((act, idx) => ({
      ...act,
      timeSlot: timeSlots[idx % timeSlots.length],
      order: idx + 1,
    }));

    days.push({
      dayNumber: i + 1,
      date: dateFormatted,
      activities: timedActivities,
      totalDistanceKm: Math.round(totalDist * 10) / 10,
      estimatedDurationHours: Math.max(2, dayActivities.length * 2),
    });
  }

  return days;
}
