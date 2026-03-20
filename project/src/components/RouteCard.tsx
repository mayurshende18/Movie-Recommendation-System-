import { MapPin, Clock, Bus as BusIcon } from 'lucide-react';
import type { RouteWithStops } from '../lib/database.types';
import type { BusWithLocation } from '../lib/database.types';

interface RouteCardProps {
  route: RouteWithStops;
  buses: BusWithLocation[];
  isSelected: boolean;
  onClick: () => void;
}

export function RouteCard({ route, buses, isSelected, onClick }: RouteCardProps) {
  const activeBusCount = buses.filter(
    (b) => b.route?.id === route.id && b.location
  ).length;

  const totalTime = route.stops.length
    ? route.stops[route.stops.length - 1].estimated_time_minutes
    : 0;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-5 rounded-xl transition-all duration-200 ${
        isSelected
          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg scale-105'
          : 'bg-white hover:bg-gray-50 text-gray-900 shadow-md hover:shadow-lg'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-2xl font-bold ${
                isSelected ? 'text-white' : 'text-blue-600'
              }`}
            >
              {route.route_number}
            </span>
            {activeBusCount > 0 && (
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-green-100 text-green-700'
                }`}
              >
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                {activeBusCount} Active
              </span>
            )}
          </div>
          <h3
            className={`font-semibold text-lg ${
              isSelected ? 'text-white' : 'text-gray-900'
            }`}
          >
            {route.route_name}
          </h3>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <MapPin
            className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
              isSelected ? 'text-white/90' : 'text-gray-500'
            }`}
          />
          <div className={`text-sm ${isSelected ? 'text-white/90' : 'text-gray-600'}`}>
            <div>{route.start_location}</div>
            <div className="flex items-center gap-1 my-1">
              <div
                className={`w-1 h-1 rounded-full ${
                  isSelected ? 'bg-white/50' : 'bg-gray-400'
                }`}
              ></div>
              <div
                className={`w-1 h-1 rounded-full ${
                  isSelected ? 'bg-white/50' : 'bg-gray-400'
                }`}
              ></div>
              <div
                className={`w-1 h-1 rounded-full ${
                  isSelected ? 'bg-white/50' : 'bg-gray-400'
                }`}
              ></div>
            </div>
            <div>{route.end_location}</div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Clock
              className={`w-4 h-4 ${
                isSelected ? 'text-white/90' : 'text-gray-500'
              }`}
            />
            <span className={isSelected ? 'text-white/90' : 'text-gray-600'}>
              {totalTime} min
            </span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin
              className={`w-4 h-4 ${
                isSelected ? 'text-white/90' : 'text-gray-500'
              }`}
            />
            <span className={isSelected ? 'text-white/90' : 'text-gray-600'}>
              {route.stops.length} stops
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
