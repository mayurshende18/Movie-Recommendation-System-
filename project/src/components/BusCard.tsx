import { Bus, MapPin, Clock, Navigation2 } from 'lucide-react';
import type { BusWithLocation } from '../lib/database.types';

interface BusCardProps {
  bus: BusWithLocation;
}

export function BusCard({ bus }: BusCardProps) {
  const hasLocation = bus.location !== null;

  return (
    <div className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center shadow-md">
            <Bus className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-gray-900">{bus.bus_number}</h3>
            <p className="text-sm text-gray-500">{bus.registration_number}</p>
          </div>
        </div>
        {hasLocation && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></div>
            Live
          </span>
        )}
      </div>

      {bus.route && (
        <div className="bg-blue-50 rounded-lg p-3 mb-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-blue-600 uppercase">
              Route {bus.route.route_number}
            </span>
          </div>
          <p className="text-sm text-gray-700 font-medium">{bus.route.route_name}</p>
        </div>
      )}

      {hasLocation && bus.location && (
        <div className="space-y-2">
          {bus.location.estimated_arrival_minutes !== null && (
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-gray-700">
                <span className="font-semibold text-blue-600">
                  {bus.location.estimated_arrival_minutes} min
                </span>{' '}
                to next stop
              </span>
            </div>
          )}
          {bus.location.speed > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <Navigation2 className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">
                Moving at{' '}
                <span className="font-semibold">{Math.round(bus.location.speed)} km/h</span>
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-gray-500 mt-2 pt-2 border-t border-gray-200">
            <MapPin className="w-3 h-3" />
            <span>
              {bus.location.latitude.toFixed(4)}, {bus.location.longitude.toFixed(4)}
            </span>
          </div>
        </div>
      )}

      {!hasLocation && (
        <div className="text-center py-3">
          <p className="text-sm text-gray-500">Location not available</p>
        </div>
      )}
    </div>
  );
}
