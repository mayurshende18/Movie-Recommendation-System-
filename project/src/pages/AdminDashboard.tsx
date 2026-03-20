import { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Bus,
  Route as RouteIcon,
  MapPin,
  Edit,
  Trash2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useBuses } from '../hooks/useBuses';
import { useRoutes } from '../hooks/useRoutes';

interface AdminDashboardProps {
  onBack: () => void;
}

export function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'buses' | 'routes' | 'stops'>('buses');
  const [showAddForm, setShowAddForm] = useState(false);
  const { buses, refetch: refetchBuses } = useBuses();
  const { routes, refetch: refetchRoutes } = useRoutes();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-slate-700 to-slate-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold">Admin Dashboard</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('buses')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'buses'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Bus className="w-4 h-4" />
                  Buses
                </div>
              </button>
              <button
                onClick={() => setActiveTab('routes')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'routes'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <RouteIcon className="w-4 h-4" />
                  Routes
                </div>
              </button>
              <button
                onClick={() => setActiveTab('stops')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'stops'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Stops
                </div>
              </button>
            </nav>
          </div>

          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Manage {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </h2>
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add {activeTab === 'buses' ? 'Bus' : activeTab === 'routes' ? 'Route' : 'Stop'}
              </button>
            </div>

            {activeTab === 'buses' && <BusesTab buses={buses} />}
            {activeTab === 'routes' && <RoutesTab routes={routes} />}
            {activeTab === 'stops' && <StopsTab />}
          </div>
        </div>

        {showAddForm && (
          <AddFormModal
            type={activeTab}
            onClose={() => {
              setShowAddForm(false);
              if (activeTab === 'buses') refetchBuses();
              if (activeTab === 'routes') refetchRoutes();
            }}
          />
        )}
      </main>
    </div>
  );
}

function BusesTab({ buses }: { buses: any[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Bus Number
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Registration
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Capacity
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Route
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {buses.map((bus) => (
            <tr key={bus.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {bus.bus_number}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {bus.registration_number}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {bus.capacity}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    bus.location
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {bus.location ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {bus.route ? `${bus.route.route_number} - ${bus.route.route_name}` : 'Not assigned'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RoutesTab({ routes }: { routes: any[] }) {
  return (
    <div className="space-y-4">
      {routes.map((route) => (
        <div
          key={route.id}
          className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl font-bold text-blue-600">
                  {route.route_number}
                </span>
                <h3 className="text-lg font-semibold text-gray-900">
                  {route.route_name}
                </h3>
              </div>
              <div className="text-sm text-gray-600 mb-3">
                <p>
                  <span className="font-medium">From:</span> {route.start_location}
                </p>
                <p>
                  <span className="font-medium">To:</span> {route.end_location}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>{route.stops.length} stops</span>
                <span>
                  {route.stops.length > 0
                    ? `~${route.stops[route.stops.length - 1].estimated_time_minutes} min`
                    : '0 min'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function StopsTab() {
  return (
    <div className="text-center py-12">
      <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-500">Stops management coming soon</p>
      <p className="text-sm text-gray-400 mt-2">
        View and manage all bus stops in your network
      </p>
    </div>
  );
}

function AddFormModal({
  type,
  onClose,
}: {
  type: 'buses' | 'routes' | 'stops';
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (type === 'buses') {
        await supabase.from('buses').insert({
          bus_number: formData.bus_number,
          registration_number: formData.registration_number,
          capacity: parseInt(formData.capacity) || 40,
          is_active: true,
        });
      } else if (type === 'routes') {
        await supabase.from('routes').insert({
          route_number: formData.route_number,
          route_name: formData.route_name,
          start_location: formData.start_location,
          end_location: formData.end_location,
          is_active: true,
        });
      }
      onClose();
    } catch (error) {
      console.error('Error adding item:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Add {type === 'buses' ? 'Bus' : type === 'routes' ? 'Route' : 'Stop'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'buses' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bus Number
                </label>
                <input
                  type="text"
                  required
                  value={formData.bus_number || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, bus_number: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., B-101"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Registration Number
                </label>
                <input
                  type="text"
                  required
                  value={formData.registration_number || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, registration_number: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., DL-1CA-1234"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity
                </label>
                <input
                  type="number"
                  value={formData.capacity || 40}
                  onChange={(e) =>
                    setFormData({ ...formData, capacity: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}
          {type === 'routes' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Route Number
                </label>
                <input
                  type="text"
                  required
                  value={formData.route_number || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, route_number: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 12A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Route Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.route_name || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, route_name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., City Center to Airport"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Location
                </label>
                <input
                  type="text"
                  required
                  value={formData.start_location || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, start_location: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., City Center"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Location
                </label>
                <input
                  type="text"
                  required
                  value={formData.end_location || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, end_location: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Airport"
                />
              </div>
            </>
          )}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Adding...' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
