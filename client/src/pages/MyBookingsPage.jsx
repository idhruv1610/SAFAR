import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, Ticket, Compass, QrCode, Download } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
const MyBookingsPage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(true);
    const [bookings, setBookings] = useState([]);
    const [activeTab, setActiveTab] = useState('all');
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [cancellingId, setCancellingId] = useState(null);
    useEffect(() => {
        fetchBookings();
    }, []);
    const fetchBookings = async () => {
        setLoading(true);
        try {
            const res = await api.get('/bookings');
            if (res.data?.bookings) {
                setBookings(res.data.bookings);
            }
        }
        catch (err) {
            console.error('Error fetching bookings:', err);
        }
        finally {
            setLoading(false);
        }
    };
    const handleCancel = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking? The seat segment [i, j) will be immediately released back to the general inventory.')) {
            return;
        }
        setCancellingId(bookingId);
        try {
            await api.post(`/bookings/${bookingId}/cancel`);
            alert('Booking cancelled successfully. Simulated refund processed.');
            fetchBookings();
        }
        catch (err) {
            alert(err.response?.data?.error || 'Failed to cancel booking.');
        }
        finally {
            setCancellingId(null);
        }
    };
    const filteredBookings = bookings.filter((b) => {
        if (activeTab === 'all')
            return true;
        return b.status === activeTab;
    });
    return (<div className="min-h-screen bg-amber-50/40 pb-20">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 py-8 text-white shadow-warm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
              <Ticket size={28}/>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black">My Bookings & E-Tickets</h1>
              <p className="text-xs text-amber-100 mt-1">
                Manage your segment-based reservations and community live tracking
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        {/* Filter Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-stone-200 pb-3">
          {['all', 'confirmed', 'cancelled'].map((tab) => (<button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-xl font-bold text-xs capitalize transition-all ${activeTab === tab
                ? 'bg-orange-600 text-white shadow-warm'
                : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'}`}>
              {tab} Bookings
            </button>))}
        </div>

        {/* Bookings List */}
        {loading ? (<div className="bg-white rounded-3xl p-16 text-center border border-amber-200 shadow-sm">
            <LoadingSpinner size="lg" message="Loading your tickets and segment passes..."/>
          </div>) : filteredBookings.length === 0 ? (<div className="bg-white rounded-3xl p-12 text-center border border-amber-200/80 shadow-sm space-y-4">
            <div className="w-16 h-16 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center mx-auto">
              <Ticket size={32}/>
            </div>
            <h3 className="text-lg font-bold text-stone-900">No Bookings Found</h3>
            <p className="text-sm text-stone-500 max-w-sm mx-auto">
              You haven't booked any bus trips on this account yet. Search for a bus between intermediate or end stops.
            </p>
            <button onClick={() => navigate('/search')} className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl text-sm shadow-warm">
              Search Buses Now
            </button>
          </div>) : (<div className="space-y-4">
            {filteredBookings.map((b) => (<div key={b.id} className="bg-white rounded-3xl p-6 border border-amber-200/80 shadow-sm hover:shadow-warm transition-all duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-black bg-stone-100 px-3 py-1 rounded-lg text-stone-700">
                      REF: {b.bookingRef}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full capitalize ${b.status === 'confirmed'
                    ? 'bg-emerald-100 text-emerald-800'
                    : b.status === 'cancelled'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'}`}>
                      {b.status}
                    </span>
                  </div>

                  <div className="text-xs text-stone-400">
                    Booked on: {new Date(b.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="py-4 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  {/* Route & stops */}
                  <div className="md:col-span-2 space-y-2">
                    <div className="text-xs font-bold text-orange-600">
                      {b.busName || 'SAFAR Intercity'} • {b.routeName || 'Corridor Route'}
                    </div>

                    <div className="flex items-center gap-4 text-sm font-black text-stone-900">
                      <div>
                        <div>{b.originStop?.name || b.originStopName || `Stop #${b.originOrder}`}</div>
                        <div className="text-xs font-medium text-stone-500">Boarding</div>
                      </div>
                      <span className="text-amber-500 text-lg">→</span>
                      <div>
                        <div>{b.destStop?.name || b.destStopName || `Stop #${b.destOrder}`}</div>
                        <div className="text-xs font-medium text-stone-500">Drop-off</div>
                      </div>
                    </div>

                    <div className="text-xs text-stone-600 flex items-center gap-4 pt-1">
                      <span>Date: <strong>{b.trip?.date || 'Today'}</strong></span>
                      <span>Seats: <strong className="text-orange-600 font-bold">{b.seats?.map((s) => s.seatNumber).join(', ')}</strong></span>
                      <span>Total: <strong className="text-stone-900 font-bold">₹{b.totalFare}</strong></span>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-wrap md:flex-col items-stretch justify-end gap-2 shrink-0">
                    <button onClick={() => setSelectedTicket(b)} className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5">
                      <QrCode size={14}/>
                      <span>View E-Ticket</span>
                    </button>

                    {b.status === 'confirmed' && (<button onClick={() => navigate(`/track/${b.tripId}`)} className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-warm transition-all flex items-center justify-center gap-1.5">
                        <Compass size={14}/>
                        <span>Track Bus</span>
                      </button>)}

                    {b.status === 'confirmed' && (<button disabled={cancellingId === b.id} onClick={() => handleCancel(b.id)} className="px-4 py-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl text-xs font-medium transition-all text-center">
                        {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>)}
                  </div>
                </div>
              </div>))}
          </div>)}
      </div>

      {/* ── E-Ticket Modal ── */}
      {selectedTicket && (<Modal isOpen={true} onClose={() => setSelectedTicket(null)} title="Electronic Bus Ticket (SAFAR)" size="md">
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-warm">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-xs uppercase tracking-wider text-amber-200 font-bold">
                    Official Travel Voucher
                  </div>
                  <h3 className="text-2xl font-black mt-1">SAFAR Transit</h3>
                  <div className="text-xs text-amber-100">
                    {selectedTicket.busName || 'HRTC Express'}
                  </div>
                </div>
                <div className="p-2 bg-white/20 rounded-xl">
                  <Bus size={28}/>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/20 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-amber-200 block">PNR Reference:</span>
                  <span className="font-mono text-base font-black text-white">{selectedTicket.bookingRef}</span>
                </div>
                <div>
                  <span className="text-amber-200 block">Status:</span>
                  <span className="font-bold uppercase text-white bg-white/20 px-2 py-0.5 rounded-md inline-block">
                    {selectedTicket.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Travel Details */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Boarding Station:</span>
                <span className="font-bold text-stone-900">{selectedTicket.originStopName || `Stop #${selectedTicket.originOrder}`}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Drop-off Station:</span>
                <span className="font-bold text-stone-900">{selectedTicket.destStopName || `Stop #${selectedTicket.destOrder}`}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Seat(s):</span>
                <span className="font-bold text-orange-600">{selectedTicket.seats?.map((s) => s.seatNumber).join(', ')}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-stone-100">
                <span className="text-stone-500">Total Fare:</span>
                <span className="font-black text-stone-900">₹{selectedTicket.totalFare}</span>
              </div>
            </div>

            {/* QR Code Placeholder */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-center gap-4">
              <div className="p-3 bg-white rounded-xl shadow-sm border border-stone-200">
                <QrCode size={64} className="text-stone-900"/>
              </div>
              <div className="text-xs text-stone-500 max-w-[200px]">
                Scan at boarding point by bus conductor for electronic check-in.
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => window.print()} className="px-5 py-2.5 bg-stone-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-stone-800 transition-all">
                <Download size={14}/>
                <span>Print Ticket</span>
              </button>
            </div>
          </div>
        </Modal>)}
    </div>);
};
export default MyBookingsPage;
