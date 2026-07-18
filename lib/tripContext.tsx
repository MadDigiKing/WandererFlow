'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from './supabaseClient';
import { useUser } from './userContext';

export interface Activity {
  time: string;
  activity: string;
  location: string;
  cost: string;
}

export interface DayPlan {
  id?: string;
  tripId?: string;
  day: number;
  theme: string;
  budget: number;
  activities: Activity[];
  notes?: string;
}

export interface Trip {
  id: string;
  createdBy: string;
  name: string;
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  isPublic: boolean;
  maxMembers: number;
  budgetTier: string;
  tripType: 'solo' | 'group' | 'friends' | 'family';
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  notes?: string;
  days?: DayPlan[];
  createdAt: string;
}

export interface NewTrip {
  name: string;
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  isPublic: boolean;
  maxMembers: number;
  budgetTier: string;
  tripType: 'solo' | 'group' | 'friends' | 'family';
  notes?: string;
  days?: DayPlan[];
}

// Legacy TripPlan for budget planner compatibility
export interface BudgetBreakdown {
  lodging: number;
  food: number;
  transport: number;
  activities: number;
  total: number;
}

export interface TripPlan {
  destination: string;
  tripType: string;
  persons: number;
  budgetTier: string;
  breakdown: BudgetBreakdown;
  itinerary: { day: number; theme: string; activities: Activity[] }[];
}

interface TripContextType {
  trips: Trip[];
  loading: boolean;
  activeTrip: TripPlan | null;
  saveTrip: (trip: TripPlan) => void;
  clearTrip: () => void;
  createTrip: (trip: NewTrip) => Promise<Trip | null>;
  updateTripDay: (tripId: string, day: DayPlan) => Promise<void>;
  deleteTrip: (tripId: string) => Promise<void>;
  fetchTrip: (tripId: string) => Promise<Trip | null>;
  refreshTrips: () => Promise<void>;
}

const TripContext = createContext<TripContextType | undefined>(undefined);

export function TripProvider({ children }: { children: React.ReactNode }) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTrip, setActiveTrip] = useState<TripPlan | null>(null);
  const { user } = useUser();

  // Legacy: load active trip from localStorage for budget planner
  useEffect(() => {
    const savedActive = localStorage.getItem('wanderflow_active_trip');
    if (savedActive) {
      try {
        setActiveTrip(JSON.parse(savedActive));
      } catch {
        localStorage.removeItem('wanderflow_active_trip');
      }
    }
  }, []);

  const fetchTrips = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('created_by', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        setTrips(data.map(t => ({
          id: t.id,
          createdBy: t.created_by,
          name: t.name,
          destination: t.destination,
          country: t.country || '',
          startDate: t.start_date || '',
          endDate: t.end_date || '',
          isPublic: t.is_public,
          maxMembers: t.max_members || 6,
          budgetTier: t.budget_tier || 'Moderate',
          tripType: t.trip_type || 'solo',
          status: t.status || 'planning',
          notes: t.notes || '',
          createdAt: t.created_at,
        })));
      }
    } catch (error) {
      console.error('Error fetching trips:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      fetchTrips();
    } else {
      setTrips([]);
    }
  }, [user?.id, fetchTrips]);

  const refreshTrips = useCallback(async () => {
    await fetchTrips();
  }, [fetchTrips]);

  const createTrip = async (tripData: NewTrip): Promise<Trip | null> => {
    if (!user?.id) return null;
    try {
      const { data, error } = await supabase
        .from('trips')
        .insert({
          created_by: user.id,
          name: tripData.name,
          destination: tripData.destination,
          country: tripData.country,
          start_date: tripData.startDate || null,
          end_date: tripData.endDate || null,
          is_public: tripData.isPublic,
          max_members: tripData.maxMembers,
          budget_tier: tripData.budgetTier,
          trip_type: tripData.tripType,
          notes: tripData.notes || '',
          status: 'planning',
        })
        .select()
        .single();

      if (error) throw error;

      if (data && tripData.days && tripData.days.length > 0) {
        // Insert day plans
        const dayInserts = tripData.days.map(day => ({
          trip_id: data.id,
          day_number: day.day,
          theme: day.theme,
          budget: day.budget,
          activities: day.activities,
          notes: day.notes || '',
        }));
        await supabase.from('trip_days').insert(dayInserts);
      }

      const newTrip: Trip = {
        id: data.id,
        createdBy: data.created_by,
        name: data.name,
        destination: data.destination,
        country: data.country || '',
        startDate: data.start_date || '',
        endDate: data.end_date || '',
        isPublic: data.is_public,
        maxMembers: data.max_members,
        budgetTier: data.budget_tier,
        tripType: data.trip_type,
        status: data.status,
        notes: data.notes || '',
        createdAt: data.created_at,
      };

      setTrips(prev => [newTrip, ...prev]);
      return newTrip;
    } catch (error) {
      console.error('Error creating trip:', error);
      return null;
    }
  };

  const fetchTrip = useCallback(async (tripId: string): Promise<Trip | null> => {
    try {
      const { data: tripData } = await supabase
        .from('trips')
        .select('*')
        .eq('id', tripId)
        .single();

      if (!tripData) return null;

      const { data: daysData } = await supabase
        .from('trip_days')
        .select('*')
        .eq('trip_id', tripId)
        .order('day_number', { ascending: true });

      return {
        id: tripData.id,
        createdBy: tripData.created_by,
        name: tripData.name,
        destination: tripData.destination,
        country: tripData.country || '',
        startDate: tripData.start_date || '',
        endDate: tripData.end_date || '',
        isPublic: tripData.is_public,
        maxMembers: tripData.max_members,
        budgetTier: tripData.budget_tier,
        tripType: tripData.trip_type,
        status: tripData.status,
        notes: tripData.notes || '',
        createdAt: tripData.created_at,
        days: (daysData || []).map(d => ({
          id: d.id,
          tripId: d.trip_id,
          day: d.day_number,
          theme: d.theme || '',
          budget: d.budget || 0,
          activities: d.activities || [],
          notes: d.notes || '',
        })),
      };
    } catch (error) {
      console.error('Error fetching trip:', error);
      return null;
    }
  }, []);

  const updateTripDay = async (tripId: string, day: DayPlan) => {
    try {
      const { error } = await supabase
        .from('trip_days')
        .upsert({
          trip_id: tripId,
          day_number: day.day,
          theme: day.theme,
          budget: day.budget,
          activities: day.activities,
          notes: day.notes || '',
        }, { onConflict: 'trip_id,day_number' });

      if (error) throw error;
    } catch (error) {
      console.error('Error updating trip day:', error);
    }
  };

  const deleteTrip = async (tripId: string) => {
    try {
      const { error } = await supabase
        .from('trips')
        .delete()
        .eq('id', tripId);

      if (error) throw error;
      setTrips(prev => prev.filter(t => t.id !== tripId));
    } catch (error) {
      console.error('Error deleting trip:', error);
    }
  };

  // Legacy save for budget planner
  const saveTrip = (trip: TripPlan) => {
    setActiveTrip(trip);
    localStorage.setItem('wanderflow_active_trip', JSON.stringify(trip));
  };

  const clearTrip = () => {
    setActiveTrip(null);
    localStorage.removeItem('wanderflow_active_trip');
  };

  return (
    <TripContext.Provider
      value={{
        trips,
        loading,
        activeTrip,
        saveTrip,
        clearTrip,
        createTrip,
        updateTripDay,
        deleteTrip,
        fetchTrip,
        refreshTrips,
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const context = useContext(TripContext);
  if (context === undefined) {
    throw new Error('useTrip must be used within a TripProvider');
  }
  return context;
}
