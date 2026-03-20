import { useState } from 'react';
import { Bus, MapPin, Route, Settings } from 'lucide-react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { StatsCard } from './components/StatsCard';
import { BusMap } from './components/BusMap';
import { RouteCard } from './components/RouteCard';
import { BusCard } from './components/BusCard';
import { useBuses } from './hooks/useBuses';
import { useRoutes } from './hooks/useRoutes';
import { AdminDashboard } from './pages/AdminDashboard';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { buses, loading: busesLoading } = useBuses();
  const { routes, loading: routesLoading } = useRoutes();

  const activeBuses = buses.filter((b) => b.location);
  const filteredRoutes = routes.filter(
    (route) =>
      route.route_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.route_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.start_location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.end_location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (showAdmin) {
    return <AdminDashboard onBack={() => setShowAdmin(false)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={Bus}
            label="Active Buses"
            value={activeBuses.length}
            color="bg-gradient-to-br from-green-400 to-green-600"
          />
          <StatsCard
            icon={Route}
            label="Total Routes"
            value={routes.length}
            color="bg-gradient-to-br from-blue-400 to-blue-600"
          />
          <StatsCard
            icon={MapPin}
            label="Bus Stops"
            value={routes.reduce((acc, r) => acc + r.stops.length, 0)}
            color="bg-gradient-to-br from-orange-400 to-orange-600"
          />
          <button
            onClick={() => setShowAdmin(true)}
            className="bg-gradient-to-br from-slate-600 to-slate-800 hover:from-slate-700 hover:to-slate-900 rounded-xl shadow-md hover:shadow-lg transition-all p-5 flex items-center gap-4 text-white"
          >
            <Settings className="w-6 h-6" />
            <div className="text-left">
              <p className="text-sm font-medium opacity-90">Admin</p>
              <p className="text-2xl font-bold">Dashboard</p>
            </div>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Live Bus Tracking</h2>
              <div className="h-96">
                {busesLoading || routesLoading ? (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl">
                    <div className="text-center">
                      <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                      <p className="text-gray-500">Loading map...</p>
                    </div>
                  </div>
                ) : (
                  <BusMap
                    buses={buses}
                    routes={routes}
                    selectedRoute={selectedRoute}
                  />
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Active Buses</h2>
              {activeBuses.length === 0 ? (
                <div className="text-center py-8">
                  <Bus className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No buses currently active</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeBuses.map((bus) => (
                    <BusCard key={bus.id} bus={bus} />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Routes</h2>
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search routes..."
              />
              <div className="mt-4 space-y-3 max-h-[600px] overflow-y-auto">
                {filteredRoutes.length === 0 ? (
                  <div className="text-center py-8">
                    <Route className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No routes found</p>
                  </div>
                ) : (
                  filteredRoutes.map((route) => (
                    <RouteCard
                      key={route.id}
                      route={route}
                      buses={buses}
                      isSelected={selectedRoute === route.id}
                      onClick={() =>
                        setSelectedRoute(
                          selectedRoute === route.id ? null : route.id
                        )
                      }
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
