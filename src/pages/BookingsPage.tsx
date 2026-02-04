import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, User, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { bookingApi } from '../api/bookingApi';

const BookingsPage = () => {
  const queryClient = useQueryClient();
  const { data: bookings, isLoading } = useQuery({ 
    queryKey: ['bookings'], 
    queryFn: bookingApi.getBookings 
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      bookingApi.updateBookingStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="animate-spin text-sky-500" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
        <p className="text-slate-500">Manage and track property viewing requests</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Client</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Property</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {bookings?.data?.map((booking: any) => (
              <tr key={booking._id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                      <User size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{booking.fullName}</p>
                      <p className="text-xs text-slate-500">{booking.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-slate-900 font-medium truncate max-w-xs">{booking.property?.title || 'Unknown Property'}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col text-xs text-slate-600">
                    <span className="flex items-center"><Calendar size={12} className="mr-1" /> Check-in: {new Date(booking.checkInDate).toLocaleDateString()}</span>
                    <span className="flex items-center mt-1"><Clock size={12} className="mr-1" /> Check-out: {new Date(booking.checkOutDate).toLocaleDateString()}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 
                    booking.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                    'bg-rose-100 text-rose-700'
                  }`}>
                    {booking.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex space-x-2">
                    {booking.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => statusMutation.mutate({ id: booking._id, status: 'confirmed' })}
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Confirm"
                        >
                          <CheckCircle size={18} />
                        </button>
                        <button 
                          onClick={() => statusMutation.mutate({ id: booking._id, status: 'cancelled' })}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Cancel"
                        >
                          <XCircle size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!bookings?.data || bookings.data.length === 0) && (
          <div className="py-20 text-center text-slate-400 italic">
            No bookings found
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingsPage;
