import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { BusWithLocation } from '../lib/database.types';

export function useBuses() {
  const [buses, setBuses] = useState<BusWithLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBuses();

    const channel = supabase
      .channel('bus_locations_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bus_locations' },
        () => {
          fetchBuses();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchBuses() {
    try {
      const { data: busData, error: busError } = await supabase
        .from('buses')
        .select('*')
        .eq('is_active', true);

      if (busError) throw busError;

      const busesWithDetails = await Promise.all(
        (busData || []).map(async (bus) => {
          const { data: locationData } = await supabase
            .from('bus_locations')
            .select('*')
            .eq('bus_id', bus.id)
            .order('timestamp', { ascending: false })
            .limit(1)
            .maybeSingle();

          const { data: routeAssignment } = await supabase
            .from('bus_routes')
            .select('route_id')
            .eq('bus_id', bus.id)
            .eq('is_current', true)
            .maybeSingle();

          let route = null;
          if (routeAssignment) {
            const { data: routeData } = await supabase
              .from('routes')
              .select('*')
              .eq('id', routeAssignment.route_id)
              .maybeSingle();
            route = routeData;
          }

          return {
            ...bus,
            location: locationData || null,
            route: route || null,
          };
        })
      );

      setBuses(busesWithDetails);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch buses');
      setLoading(false);
    }
  }

  return { buses, loading, error, refetch: fetchBuses };
}
