import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { RouteWithStops } from '../lib/database.types';

export function useRoutes() {
  const [routes, setRoutes] = useState<RouteWithStops[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRoutes();
  }, []);

  async function fetchRoutes() {
    try {
      const { data: routeData, error: routeError } = await supabase
        .from('routes')
        .select('*')
        .eq('is_active', true)
        .order('route_number');

      if (routeError) throw routeError;

      const routesWithStops = await Promise.all(
        (routeData || []).map(async (route) => {
          const { data: routeStopsData } = await supabase
            .from('route_stops')
            .select('stop_id, sequence, estimated_time_minutes')
            .eq('route_id', route.id)
            .order('sequence');

          const stops = await Promise.all(
            (routeStopsData || []).map(async (rs) => {
              const { data: stopData } = await supabase
                .from('stops')
                .select('*')
                .eq('id', rs.stop_id)
                .maybeSingle();

              return stopData
                ? {
                    ...stopData,
                    sequence: rs.sequence,
                    estimated_time_minutes: rs.estimated_time_minutes,
                  }
                : null;
            })
          );

          return {
            ...route,
            stops: stops.filter((s) => s !== null),
          };
        })
      );

      setRoutes(routesWithStops);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch routes');
      setLoading(false);
    }
  }

  return { routes, loading, error, refetch: fetchRoutes };
}
