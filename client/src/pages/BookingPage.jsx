import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Bus, ShieldCheck, CreditCard, QrCode, CheckCircle2, AlertCircle, Lock, User, Phone, Mail, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
const BookingPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const tripId = searchParams.get('tripId') || '';
    const originStopId = searchParams.get('originStopId') || '';
    const destStopId = searchParams.get('destStopId') || '';
    const originName = searchParams.get('originName') || 'Origin Stop';
    const destName = searchParams.get('destName') || 'Destination Stop';
    const originOrder = searchParams.get('originOrder') || '1';
    const destOrder = searchParams.get('destOrder') || '2';
    const fare = Number(searchParams.get('fare')) || 250;
    const date = searchParams.get('date') || '';
    const seatIdsStr = searchParams.get('seatIds') || '';
    const seatNumbersStr = searchParams.get('seatNumbers') || '';
    const seatIds = seatIdsStr ? seatIdsStr.split(',') : [];
    const seatNumbers = seatNumbersStr ? seatNumbersStr.split(',') : [];
    // Passenger form states
    const [passengers, setPassengers] = useState(seatNumbers.map((s) => ({
        seatNumber: s,
        name: user?.name || '',
        age: '24',
        gender: 'male',
    })));
    const [contactEmail, setContactEmail] = useState(user?.email || 'traveler@safar.in');
    const [contactPhone, setContactPhone] = useState(user?.phone || '9876543210');
    const [paymentMethod, setPaymentMethod] = useState('upi');
    const [upiId, setUpiId] = useState('user@okhdfcbank');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [confirmedBooking, setConfirmedBooking] = useState(null);
    const totalFare = seatIds.length * fare;
    const handlePassengerChange = (index, field, value) => {
        setPassengers((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };
    const handleConfirmAndPay = async (e) => {
        e.preventDefault();
        if (seatIds.length === 0) {
            setError('No seats selected.');
            return;
        }
        setLoading(true);
        setError(null);
        try {
            // 1. Create booking (reserves seats with interval lock)
            const bookingRes = await api.post('/bookings', {
                tripId,
                originStopId,
                destStopId,
                seatIds,
            });
            const booking = bookingRes.data.booking;
            // 2. Process simulated payment
            const paymentRes = await api.post(`/bookings/${booking.id}/payment`, {
                amount: totalFare,
                method: paymentMethod,
            });
            setConfirmedBooking({
                ...booking,
                paymentStatus: 'completed',
                transactionId: paymentRes.data?.payment?.id || `TXN-${Date.now()}`,
            });
        }
        catch (err) {
            console.error(err);
            setError(err.response?.data?.error ||
                'Could not complete booking. If you are not logged in, please log in with a passenger account first.');
        }
        finally {
            setLoading(false);
        }
    };
    if (confirmedBooking) {
        return (<div className="min-h-screen bg-amber-50/40 py-16 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-10 shadow-warm-lg border border-amber-200 text-center">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <CheckCircle2 size={48}/>
          </div>

          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Payment Confirmed • E-Ticket Generated
          </span>
          <h1 className="text-3xl font-black text-stone-900 mt-2 mb-2">
            Journey Booked Successfully!
          </h1>
          <p className="text-stone-500 text-sm mb-6">
            Your booking reference is <strong className="text-stone-900 font-mono text-base">{confirmedBooking.bookingRef}</strong>
          </p>

          {/* Ticket preview card */}
          <div className="bg-amber-50/80 rounded-2xl p-6 border border-amber-200/80 text-left space-y-4 mb-8">
            <div className="flex justify-between items-center pb-3 border-b border-amber-200">
              <div className="flex items-center gap-2">
                <Bus size={18} className="text-orange-600"/>
                <span className="font-bold text-stone-900">SAFAR Intercity Express</span>
              </div>
              <span className="text-xs bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-full">
                CONFIRMED
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-stone-400 text-xs block">Segment Boarding</span>
                <span className="font-bold text-stone-900">{originName} (Stop #{originOrder})</span>
              </div>
              <div>
                <span className="text-stone-400 text-xs block">Segment Destination</span>
                <span className="font-bold text-stone-900">{destName} (Stop #{destOrder})</span>
              </div>
              <div>
                <span className="text-stone-400 text-xs block">Date & Seats</span>
                <span className="font-bold text-stone-900">{date} • Seat(s): {seatNumbers.join(', ')}</span>
              </div>
              <div>
                <span className="text-stone-400 text-xs block">Total Paid (Simulated)</span>
                <span className="font-black text-orange-600 text-lg">₹{totalFare}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={() => navigate('/bookings')} className="w-full sm:w-auto px-6 py-3.5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl text-sm transition-all">
              View My Bookings
            </button>
            <button onClick={() => navigate(`/track/${tripId}`)} className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-sm shadow-warm transition-all flex items-center justify-center gap-2">
              <Bus size={18}/>
              <span>Track Bus Live</span>
            </button>
          </div>
        </div>
      </div>);
    }
    return (<div className="min-h-screen bg-amber-50/40 pb-20">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 py-6 text-white shadow-warm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-2xl sm:text-3xl font-black">Checkout & Passenger Details</h1>
          <p className="text-xs text-amber-100 mt-1">
            Segment: {originName} → {destName} • Travel Date: {date}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        <form onSubmit={handleConfirmAndPay} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Columns: Passenger Forms & Payment */}
          <div className="lg:col-span-2 space-y-6">
            {error && (<div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
                <AlertCircle size={20} className="shrink-0 mt-0.5 text-red-500"/>
                <div>
                  <div className="font-bold">Booking Error</div>
                  <div>{error}</div>
                  {!isAuthenticated && (<div className="mt-2 font-semibold underline cursor-pointer" onClick={() => navigate('/login')}>
                      Click here to Login first (e.g. ankit@gmail.com / password123)
                    </div>)}
                </div>
              </div>)}

            {/* Passenger Information */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-6">
              <h2 className="text-lg font-black text-stone-900 pb-3 border-b border-stone-100 flex items-center gap-2">
                <User size={20} className="text-orange-600"/>
                <span>Passenger Information</span>
              </h2>

              {passengers.map((p, idx) => (<div key={idx} className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-3">
                  <div className="font-bold text-xs uppercase text-orange-700">
                    Passenger {idx + 1} — Seat {p.seatNumber}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-stone-700 block mb-1">Full Name</label>
                      <input type="text" required value={p.name} onChange={(e) => handlePassengerChange(idx, 'name', e.target.value)} placeholder="e.g. Ankit Sharma" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-stone-700 block mb-1">Age</label>
                      <input type="number" required min="1" max="120" value={p.age} onChange={(e) => handlePassengerChange(idx, 'age', e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                    </div>
                  </div>
                </div>))}

              {/* Contact info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1 flex items-center gap-1.5">
                    <Mail size={14} className="text-stone-400"/>
                    <span>Email for E-Ticket</span>
                  </label>
                  <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1 flex items-center gap-1.5">
                    <Phone size={14} className="text-stone-400"/>
                    <span>SMS / WhatsApp Phone</span>
                  </label>
                  <input type="tel" required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                </div>
              </div>
            </div>

            {/* Payment Section - SIMULATED */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <h2 className="text-lg font-black text-stone-900 flex items-center gap-2">
                  <CreditCard size={20} className="text-orange-600"/>
                  <span>Payment Method</span>
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
                  ⚡ Demo Simulated Mode
                </span>
              </div>

              {/* Payment Tabs */}
              <div className="grid grid-cols-3 gap-3">
                {[
            { id: 'upi', label: 'UPI / QR', icon: QrCode },
            { id: 'card', label: 'Debit / Card', icon: CreditCard },
            { id: 'netbanking', label: 'Net Banking', icon: Lock },
        ].map((m) => (<button type="button" key={m.id} onClick={() => setPaymentMethod(m.id)} className={`p-3 rounded-2xl border text-center font-bold text-xs flex flex-col items-center gap-1.5 transition-all ${paymentMethod === m.id
                ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
                : 'border-stone-200 text-stone-500 hover:border-stone-300'}`}>
                    <m.icon size={20}/>
                    <span>{m.label}</span>
                  </button>))}
              </div>

              {paymentMethod === 'upi' && (<div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/70 space-y-3">
                  <label className="text-xs font-semibold text-stone-700 block">Virtual Payment Address (VPA)</label>
                  <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                  <p className="text-[11px] text-stone-500">
                    Supports Google Pay, PhonePe, Paytm, BHIM. Simulated checkout completes immediately.
                  </p>
                </div>)}

              {paymentMethod === 'card' && (<div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                  <input type="text" disabled value="4242 •••• •••• 4242 (Demo Test Card)" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-mono bg-stone-100 text-stone-600"/>
                  <div className="grid grid-cols-2 gap-3 text-xs text-stone-500">
                    <span>Expiry: 12/28</span>
                    <span>CVV: 123</span>
                  </div>
                </div>)}

              {paymentMethod === 'netbanking' && (<div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600">
                  Select Bank: State Bank of India, HDFC Bank, ICICI Bank, Punjab National Bank.
                </div>)}
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-amber-200/80 shadow-warm space-y-6 sticky top-24">
              <h3 className="text-lg font-black text-stone-900 pb-3 border-b border-stone-100">
                Booking Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-xs text-stone-400">Boarding Point</div>
                  <div className="font-bold text-stone-900">{originName}</div>
                  <div className="text-xs text-stone-500">Stop #{originOrder} on route</div>
                </div>

                <div className="pt-2 border-t border-stone-100">
                  <div className="text-xs text-stone-400">Destination Point</div>
                  <div className="font-bold text-stone-900">{destName}</div>
                  <div className="text-xs text-stone-500">Stop #{destOrder} on route</div>
                </div>

                <div className="pt-2 border-t border-stone-100">
                  <div className="text-xs text-stone-400">Reserved Seats</div>
                  <div className="font-black text-orange-600">
                    {seatNumbers.join(', ')} ({seatNumbers.length} seats)
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-100 flex justify-between">
                  <span className="text-stone-500">Rate / Seat:</span>
                  <span className="font-semibold text-stone-900">₹{fare}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 flex justify-between items-center">
                <div>
                  <div className="text-xs text-stone-400 font-medium">Total Amount</div>
                  <div className="text-3xl font-black text-orange-600">₹{totalFare}</div>
                </div>
                <ShieldCheck size={28} className="text-emerald-500"/>
              </div>

              <button type="submit" disabled={loading} className="w-full py-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm shadow-warm transition-all flex items-center justify-center gap-2">
                {loading ? (<LoadingSpinner size="sm" message=""/>) : (<>
                    <span>Confirm & Pay ₹{totalFare}</span>
                    <ArrowRight size={16}/>
                  </>)}
              </button>

              <div className="text-[11px] text-stone-400 text-center">
                Instant segment release policy on cancellation. Free hold expires after 10m.
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>);
};
export default BookingPage;
