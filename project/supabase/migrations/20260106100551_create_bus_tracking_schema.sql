/*
  # Real-Time Bus Tracking System Schema

  1. New Tables
    - `routes`
      - `id` (uuid, primary key)
      - `route_number` (text) - e.g., "12A", "5B"
      - `route_name` (text) - e.g., "City Center to Airport"
      - `start_location` (text)
      - `end_location` (text)
      - `is_active` (boolean) - whether route is currently operational
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `stops`
      - `id` (uuid, primary key)
      - `name` (text) - stop name
      - `latitude` (decimal)
      - `longitude` (decimal)
      - `address` (text)
      - `created_at` (timestamp)

    - `route_stops`
      - `id` (uuid, primary key)
      - `route_id` (uuid, foreign key)
      - `stop_id` (uuid, foreign key)
      - `sequence` (integer) - order of stop in route
      - `estimated_time_minutes` (integer) - estimated minutes from start

    - `buses`
      - `id` (uuid, primary key)
      - `bus_number` (text) - unique bus identifier
      - `registration_number` (text)
      - `capacity` (integer)
      - `is_active` (boolean)
      - `created_at` (timestamp)

    - `bus_routes`
      - `id` (uuid, primary key)
      - `bus_id` (uuid, foreign key)
      - `route_id` (uuid, foreign key)
      - `assigned_at` (timestamp)
      - `is_current` (boolean) - whether this is current assignment

    - `bus_locations`
      - `id` (uuid, primary key)
      - `bus_id` (uuid, foreign key)
      - `latitude` (decimal)
      - `longitude` (decimal)
      - `speed` (decimal) - km/h
      - `heading` (decimal) - direction in degrees
      - `timestamp` (timestamp)
      - `next_stop_id` (uuid, foreign key) - predicted next stop
      - `estimated_arrival_minutes` (integer) - ETA to next stop

    - `users`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text)
      - `full_name` (text)
      - `role` (text) - 'admin', 'driver', 'commuter'
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Public read access for commuters (routes, stops, buses, locations)
    - Admin-only write access for managing system
    - Authenticated users can read all public transport data
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  role text DEFAULT 'commuter' CHECK (role IN ('admin', 'driver', 'commuter')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create routes table
CREATE TABLE IF NOT EXISTS routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_number text UNIQUE NOT NULL,
  route_name text NOT NULL,
  start_location text NOT NULL,
  end_location text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE routes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active routes"
  ON routes FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can insert routes"
  ON routes FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

CREATE POLICY "Admins can update routes"
  ON routes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

-- Create stops table
CREATE TABLE IF NOT EXISTS stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  latitude decimal(10, 8) NOT NULL,
  longitude decimal(11, 8) NOT NULL,
  address text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE stops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view stops"
  ON stops FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can insert stops"
  ON stops FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

-- Create route_stops junction table
CREATE TABLE IF NOT EXISTS route_stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id uuid REFERENCES routes(id) ON DELETE CASCADE NOT NULL,
  stop_id uuid REFERENCES stops(id) ON DELETE CASCADE NOT NULL,
  sequence integer NOT NULL,
  estimated_time_minutes integer DEFAULT 0,
  UNIQUE(route_id, stop_id),
  UNIQUE(route_id, sequence)
);

ALTER TABLE route_stops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view route stops"
  ON route_stops FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage route stops"
  ON route_stops FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

-- Create buses table
CREATE TABLE IF NOT EXISTS buses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_number text UNIQUE NOT NULL,
  registration_number text UNIQUE NOT NULL,
  capacity integer DEFAULT 40,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE buses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active buses"
  ON buses FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage buses"
  ON buses FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

-- Create bus_routes junction table
CREATE TABLE IF NOT EXISTS bus_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid REFERENCES buses(id) ON DELETE CASCADE NOT NULL,
  route_id uuid REFERENCES routes(id) ON DELETE CASCADE NOT NULL,
  assigned_at timestamptz DEFAULT now(),
  is_current boolean DEFAULT true
);

ALTER TABLE bus_routes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view bus route assignments"
  ON bus_routes FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage bus routes"
  ON bus_routes FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

-- Create bus_locations table for real-time tracking
CREATE TABLE IF NOT EXISTS bus_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid REFERENCES buses(id) ON DELETE CASCADE NOT NULL,
  latitude decimal(10, 8) NOT NULL,
  longitude decimal(11, 8) NOT NULL,
  speed decimal(5, 2) DEFAULT 0,
  heading decimal(5, 2),
  timestamp timestamptz DEFAULT now(),
  next_stop_id uuid REFERENCES stops(id),
  estimated_arrival_minutes integer
);

ALTER TABLE bus_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view bus locations"
  ON bus_locations FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Drivers and admins can insert locations"
  ON bus_locations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role IN ('admin', 'driver')
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_routes_active ON routes(is_active);
CREATE INDEX IF NOT EXISTS idx_buses_active ON buses(is_active);
CREATE INDEX IF NOT EXISTS idx_bus_routes_current ON bus_routes(is_current);
CREATE INDEX IF NOT EXISTS idx_bus_locations_bus_timestamp ON bus_locations(bus_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_route_stops_route ON route_stops(route_id, sequence);

-- Create updated_at trigger for routes
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_routes_updated_at BEFORE UPDATE ON routes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
