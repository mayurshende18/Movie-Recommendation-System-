import { Bus, MapPin, Navigation } from 'lucide-react';
import type { BusWithLocation, RouteWithStops } from '../lib/database.types';

interface BusMapProps {
  buses: BusWithLocation[];
  routes: RouteWithStops[];
  selectedRoute: string | null;
}

export function BusMap({ buses, routes, selectedRoute }: BusMapProps) {
  const selectedRouteData = routes.find((r) => r.id === selectedRoute);
  const filteredBuses = selectedRoute
    ? buses.filter((b) => b.route?.id === selectedRoute)
    : buses;

  const allPoints = [
    ...filteredBuses
      .filter((b) => b.location)
      .map((b) => ({
        lat: b.location!.latitude,
        lng: b.location!.longitude,
      })),
    ...(selectedRouteData?.stops.map((s) => ({
      lat: s.latitude,
      lng: s.longitude,
    })) || []),
  ];

  const bounds = allPoints.length
    ? {
        minLat: Math.min(...allPoints.map((p) => Number(p.lat))),
        maxLat: Math.max(...allPoints.map((p) => Number(p.lat))),
        minLng: Math.min(...allPoints.map((p) => Number(p.lng))),
        maxLng: Math.max(...allPoints.map((p) => Number(p.lng))),
      }
    : { minLat: 0, maxLat: 1, minLng: 0, maxLng: 1 };

  const padding = 0.1;
  const latRange = bounds.maxLat - bounds.minLat || 1;
  const lngRange = bounds.maxLng - bounds.minLng || 1;

  const mapBounds = {
    minLat: bounds.minLat - latRange * padding,
    maxLat: bounds.maxLat + latRange * padding,
    minLng: bounds.minLng - lngRange * padding,
    maxLng: bounds.maxLng + lngRange * padding,
  };

  const latScale = mapBounds.maxLat - mapBounds.minLat;
  const lngScale = mapBounds.maxLng - mapBounds.minLng;

  const projectPoint = (lat: number, lng: number) => {
    const x = ((Number(lng) - mapBounds.minLng) / lngScale) * 100;
    const y = ((mapBounds.maxLat - Number(lat)) / latScale) * 100;
    return { x, y };
  };

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl overflow-hidden shadow-xl">
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <pattern
            id="grid"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 10 0 L 0 0 0 10"
              fill="none"
              stroke="rgba(59, 130, 246, 0.1)"
              strokeWidth="0.2"
            />
          </pattern>
          <filter id="shadow">
            <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.3" />
          </filter>
        </defs>

        <rect width="100" height="100" fill="url(#grid)" />

        {selectedRouteData && (
          <g className="route-path">
            <path
              d={selectedRouteData.stops
                .map((stop, i) => {
                  const { x, y } = projectPoint(stop.latitude, stop.longitude);
                  return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                })
                .join(' ')}
              fill="none"
              stroke="rgb(59, 130, 246)"
              strokeWidth="0.5"
              strokeDasharray="2,2"
              opacity="0.6"
            />
          </g>
        )}

        {(selectedRouteData?.stops || []).map((stop) => {
          const { x, y } = projectPoint(stop.latitude, stop.longitude);
          return (
            <g key={stop.id} className="stop-marker">
              <circle
                cx={x}
                cy={y}
                r="1.5"
                fill="white"
                stroke="rgb(59, 130, 246)"
                strokeWidth="0.3"
                filter="url(#shadow)"
              />
              <text
                x={x}
                y={y + 3.5}
                fontSize="2"
                fill="rgb(30, 58, 138)"
                textAnchor="middle"
                fontWeight="500"
              >
                {stop.name.split(' ')[0]}
              </text>
            </g>
          );
        })}

        {filteredBuses
          .filter((b) => b.location)
          .map((bus) => {
            const { x, y } = projectPoint(
              bus.location!.latitude,
              bus.location!.longitude
            );
            return (
              <g key={bus.id} className="bus-marker">
                <circle
                  cx={x}
                  cy={y}
                  r="2.5"
                  fill="rgb(34, 197, 94)"
                  filter="url(#shadow)"
                >
                  <animate
                    attributeName="r"
                    values="2.5;3;2.5"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle cx={x} cy={y} r="1" fill="white" />
                <text
                  x={x}
                  y={y - 4}
                  fontSize="2.5"
                  fill="rgb(21, 128, 61)"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {bus.bus_number}
                </text>
              </g>
            );
          })}
      </svg>

      <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3 space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-gray-700">Active Bus</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
          <span className="text-gray-700">Bus Stop</span>
        </div>
      </div>

      {filteredBuses.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <Bus className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No buses currently active</p>
            <p className="text-gray-400 text-sm mt-1">
              Check back soon for real-time updates
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
