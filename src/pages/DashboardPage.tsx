import { useQuery } from '@tanstack/react-query';
import { 
  Home, 
  Users, 
  CalendarCheck, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { propertyApi } from '../api/propertyApi';
import { bookingApi } from '../api/bookingApi';
import { roleApi } from '../api/roleApi';

const StatCard = ({ title, value, icon: Icon, color, trend, trendValue }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      {trend && (
        <div className={`flex items-center space-x-1 text-sm font-medium ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
          <span>{trendValue}%</span>
          {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        </div>
      )}
    </div>
    <div className="mt-4">
      <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
      <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const { data: properties } = useQuery({ queryKey: ['properties'], queryFn: propertyApi.getProperties });
  const { data: bookings } = useQuery({ queryKey: ['bookings'], queryFn: bookingApi.getBookings });
  const { data: roles } = useQuery({ queryKey: ['roles'], queryFn: roleApi.getRoles });

  const stats = [
    { 
      title: 'Total Properties', 
      value: properties?.data?.length || 0, 
      icon: Home, 
      color: 'bg-sky-500', 
      trend: 'up', 
      trendValue: 12 
    },
    { 
      title: 'Active Bookings', 
      value: bookings?.data?.length || 0, 
      icon: CalendarCheck, 
      color: 'bg-indigo-500', 
      trend: 'up', 
      trendValue: 8 
    },
    { 
      title: 'Admin Roles', 
      value: roles?.data?.length || 0, 
      icon: Users, 
      color: 'bg-violet-500' 
    },
    { 
      title: 'Total Revenue', 
      value: '$45,210', 
      icon: TrendingUp, 
      color: 'bg-emerald-500', 
      trend: 'up', 
      trendValue: 15 
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500">Welcome back to Propout administration.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Bookings</h2>
          <div className="space-y-4">
            {bookings?.data?.slice(0, 5).map((booking: any) => (
              <div key={booking._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                    {booking.username?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{booking.username || 'Guest'}</p>
                    <p className="text-xs text-slate-500">{new Date(booking.booking_date).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 
                  booking.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                  'bg-rose-100 text-rose-700'
                }`}>
                  {booking.status}
                </span>
              </div>
            )) || <p className="text-slate-400 text-center py-8 italic">No recent bookings</p>}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">New Properties</h2>
          <div className="space-y-4">
            {properties?.data?.slice(0, 5).map((property: any) => (
              <div key={property._id} className="flex items-center space-x-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                <div className="w-12 h-12 rounded-lg bg-slate-200 overflow-hidden">
                  {property.media?.[0] ? (
                    <img src={property.media[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-200">
                      <Home size={20} className="text-slate-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{property.title}</p>
                  <p className="text-xs text-slate-500 truncate">{property.location}</p>
                </div>
              </div>
            )) || <p className="text-slate-400 text-center py-8 italic">No new properties</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
