export interface Database {
  public: {
    Tables: {
      routes: {
        Row: {
          id: string;
          route_number: string;
          route_name: string;
          start_location: string;
          end_location: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['routes']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['routes']['Insert']>;
      };
      stops: {
        Row: {
          id: string;
          name: string;
          latitude: number;
          longitude: number;
          address: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['stops']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['stops']['Insert']>;
      };
      route_stops: {
        Row: {
          id: string;
          route_id: string;
          stop_id: string;
          sequence: number;
          estimated_time_minutes: number;
        };
        Insert: Omit<Database['public']['Tables']['route_stops']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['route_stops']['Insert']>;
      };
      buses: {
        Row: {
          id: string;
          bus_number: string;
          registration_number: string;
          capacity: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['buses']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['buses']['Insert']>;
      };
      bus_routes: {
        Row: {
          id: string;
          bus_id: string;
          route_id: string;
          assigned_at: string;
          is_current: boolean;
        };
        Insert: Omit<Database['public']['Tables']['bus_routes']['Row'], 'id' | 'assigned_at'>;
        Update: Partial<Database['public']['Tables']['bus_routes']['Insert']>;
      };
      bus_locations: {
        Row: {
          id: string;
          bus_id: string;
          latitude: number;
          longitude: number;
          speed: number;
          heading: number | null;
          timestamp: string;
          next_stop_id: string | null;
          estimated_arrival_minutes: number | null;
        };
        Insert: Omit<Database['public']['Tables']['bus_locations']['Row'], 'id' | 'timestamp'>;
        Update: Partial<Database['public']['Tables']['bus_locations']['Insert']>;
      };
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: 'admin' | 'driver' | 'commuter';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'created_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
    };
  };
}

export type Route = Database['public']['Tables']['routes']['Row'];
export type Stop = Database['public']['Tables']['stops']['Row'];
export type Bus = Database['public']['Tables']['buses']['Row'];
export type BusLocation = Database['public']['Tables']['bus_locations']['Row'];
export type RouteStop = Database['public']['Tables']['route_stops']['Row'];

export interface BusWithLocation extends Bus {
  location: BusLocation | null;
  route: Route | null;
}

export interface RouteWithStops extends Route {
  stops: (Stop & { sequence: number; estimated_time_minutes: number })[];
}
