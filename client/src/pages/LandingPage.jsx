import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Zap, Compass, ArrowRight, Navigation, Layers } from 'lucide-react';
import SearchForm from '../components/SearchForm';
import { getLocalDateString } from '../utils/dateUtils';
const POPULAR_ROUTES = [
    { from: 'Delhi', to: 'Chandigarh', duration: '4h 30m', price: 1000, tag: 'Full GT Route' },
    { from: 'Karnal', to: 'Ambala', duration: '1h 15m', price: 200, tag: 'Intermediate Segment' },
    { from: 'Delhi', to: 'Manali', duration: '12h 00m', price: 1200, tag: 'Volvo AC' },
    { from: 'Chandigarh', to: 'Shimla', duration: '3h 30m', price: 450, tag: 'Scenic Hill Route' },
];
const LandingPage = () => {
    const navigate = useNavigate();
    return (<div className="flex flex-col min-h-screen">
      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-amber-600 to-amber-700 text-white py-16 md:py-24">
        {/* Decorative background grid and blurs */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"/>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl pointer-events-none"/>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-orange-800/30 rounded-full blur-3xl pointer-events-none"/>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-amber-200 text-xs sm:text-sm font-medium mb-4 border border-white/20">
              <Zap size={14} className="text-amber-300 animate-pulse"/>
              <span>Next-Gen Transit • AI Powered Bus Tracking & Smart Inventory</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white mb-6">
              Travel Any Segment. <br />
              <span className="text-amber-300">Track in Real-Time.</span>
            </h1>
            
            <p className="text-base sm:text-lg text-amber-100/90 leading-relaxed font-normal">
              Book intermediate stops conventional platforms hide. Enjoy non-overlapping interval seat locks 
              and verified community-powered live tracking across North India.
            </p>
          </div>

          {/* Central Search Form */}
          <div className="max-w-4xl mx-auto drop-shadow-2xl">
            <SearchForm variant="hero"/>
          </div>

          {/* Quick Route Shortcuts */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-amber-100">
            <span className="font-medium text-white">Popular Segment Searches:</span>
            {POPULAR_ROUTES.map((route, i) => (
              <button
                key={i}
                onClick={() => {
                  const today = getLocalDateString();
                  navigate(`/search?origin=${route.from}&destination=${route.to}&date=${today}`);
                }}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>{route.from}</span>
                <ArrowRight size={12} className="text-amber-300"/>
                <span>{route.to}</span>
                <span className="text-amber-300 font-semibold ml-1">₹{route.price}</span>
              </button>))}
          </div>
        </div>
      </section>

      {/* ── Breakthrough Innovations from Synopsis ── */}
      <section className="py-16 bg-white border-b border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-2">
              Why SAFAR is Revolutionary
            </h2>
            <p className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              Engineered to Solve Regional Transit Gaps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Innovation 1 */}
            <div className="bg-gradient-to-b from-amber-50/60 to-white p-7 rounded-2xl border border-amber-200/70 hover:shadow-warm transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-orange-600 text-white flex items-center justify-center mb-5 shadow-warm">
                <Navigation size={24}/>
              </div>
              <h3 className="text-lg font-bold text-stone-900 mb-2">
                1. Intermediate-Stop Discovery
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                Conventional portals only show start-to-end terminals. SAFAR orders every stop along a route 
                so passengers can easily find & book trips between intermediate towns like <strong>Karnal to Ambala</strong> on a <strong>Delhi to Chandigarh</strong> bus.
              </p>
              <div className="text-xs font-semibold text-orange-700 bg-orange-100/70 px-2.5 py-1.5 rounded-md inline-block">
                Delhi → Sonipat → Panipat → Karnal → Kurukshetra → Ambala → Chandigarh
              </div>
            </div>

            {/* Innovation 2 */}
            <div className="bg-gradient-to-b from-amber-50/60 to-white p-7 rounded-2xl border border-amber-200/70 hover:shadow-warm transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center mb-5 shadow-warm">
                <Layers size={24}/>
              </div>
              <h3 className="text-lg font-bold text-stone-900 mb-2">
                2. Segment-Based Inventory [i, j) & Fair Pricing
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                Seats and fares are calculated on intervals. If Delhi to Chandigarh is ₹1000, booking an intermediate segment like <strong>Karnal to Ambala is only ₹200</strong>, leaving preceding and subsequent legs available for others.
              </p>
              <div className="text-xs font-semibold text-amber-800 bg-amber-100/70 px-2.5 py-1.5 rounded-md inline-block">
                Mathematical Exclusion Constraint
              </div>
            </div>

            {/* Innovation 3 */}
            <div className="bg-gradient-to-b from-amber-50/60 to-white p-7 rounded-2xl border border-amber-200/70 hover:shadow-warm transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center mb-5 shadow-warm">
                <Compass size={24}/>
              </div>
              <h3 className="text-lg font-bold text-stone-900 mb-2">
                3. Community Live GPS Tracking
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                No official GPS installed on the bus? Verified passengers on board share authenticated location 
                with speed, timestamp freshness, and corridor plausibility validation.
              </p>
              <div className="text-xs font-semibold text-emerald-800 bg-emerald-100/70 px-2.5 py-1.5 rounded-md inline-block">
                Transparent Data Freshness & Status
              </div>
            </div>

            {/* Innovation 4: AI Crowd Prediction */}
            <div className="bg-gradient-to-b from-amber-50/60 to-white p-7 rounded-2xl border border-amber-200/70 hover:shadow-warm transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-orange-600 text-white flex items-center justify-center mb-5 shadow-warm">
                <Zap size={24}/>
              </div>
              <h3 className="text-lg font-bold text-stone-900 mb-2">
                4. AI Crowd Prediction System
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                Predicts stop-by-stop passenger occupancy (Low, Medium, High) using historical GT Road transit data and peak-hour surge models. Automatically recommends less-crowded alternative buses.
              </p>
              <div className="text-xs font-semibold text-orange-800 bg-orange-100/70 px-2.5 py-1.5 rounded-md inline-block">
                Stop-Level Occupancy Forecasting
              </div>
            </div>

            {/* Innovation 5: Smart Get-Off Wake-Up Alarm */}
            <div className="bg-gradient-to-b from-amber-50/60 to-white p-7 rounded-2xl border border-amber-200/70 hover:shadow-warm transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center mb-5 shadow-warm">
                <Compass size={24}/>
              </div>
              <h3 className="text-lg font-bold text-stone-900 mb-2">
                5. Smart "Get-Off" Wake-Up Alert
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                Sleep or rest without anxiety. SAFAR monitors live bus ETA and triggers a synthesized acoustic chime alert when your chosen deboarding station is within 10 minutes of arrival.
              </p>
              <div className="text-xs font-semibold text-amber-800 bg-amber-100/70 px-2.5 py-1.5 rounded-md inline-block">
                Web Audio Acoustic Chime Proximity Alarm
              </div>
            </div>

            {/* Innovation 6: Accessibility-Aware Journey Planner */}
            <div className="bg-gradient-to-b from-blue-50/60 to-white p-7 rounded-2xl border border-blue-200/70 hover:shadow-warm transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-5 shadow-warm">
                <ShieldCheck size={24}/>
              </div>
              <h3 className="text-lg font-bold text-stone-900 mb-2">
                6. Accessibility-Aware Journey Planner
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed mb-4">
                Personalized journey recommendations evaluating low-floor wheelchair hydraulic ramps, station walking distances in meters, terminal elevator access, and reserved priority seating.
              </p>
              <div className="text-xs font-semibold text-blue-800 bg-blue-100/70 px-2.5 py-1.5 rounded-md inline-block">
                100% Step-Free & Wheelchair Compliant
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Segment Booking In Action (Synopsis Table 2.2 Visualized) ── */}
      <section className="py-16 bg-amber-50/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-warm-lg border border-amber-200/80">
            <div className="flex flex-col lg:flex-row items-center gap-10">
              <div className="lg:w-1/2">
                <span className="text-xs font-bold text-orange-600 uppercase tracking-widest">
                  Real Case Study
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-2 mb-4">
                  How Segment Availability & Pricing Unlocks Capacity
                </h3>
                <p className="text-stone-600 text-sm leading-relaxed mb-6">
                  Suppose <strong>Passenger A</strong> books Seat 12 for <strong>Karnal → Ambala [4, 6) for ₹200</strong> on the Delhi → Chandigarh bus. 
                  On conventional portals, the entire ₹1000 seat is wasted. In SAFAR:
                </p>

                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <span className="font-semibold">Delhi → Karnal [1, 4)</span>
                    <span className="bg-emerald-600 text-white text-xs px-2.5 py-1 rounded-full font-bold">Available (₹500)</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-orange-50 border border-orange-200 text-orange-900">
                    <span className="font-semibold">Karnal → Ambala [4, 6)</span>
                    <span className="bg-orange-600 text-white text-xs px-2.5 py-1 rounded-full font-bold">Booked by Passenger A (₹200)</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <span className="font-semibold">Ambala → Chandigarh [6, 7)</span>
                    <span className="bg-emerald-600 text-white text-xs px-2.5 py-1 rounded-full font-bold">Available (Can be re-sold! ₹150)</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-stone-100 border border-stone-200 text-stone-500">
                    <span>Delhi → Chandigarh [1, 7)</span>
                    <span className="bg-stone-300 text-stone-700 text-xs px-2.5 py-1 rounded-full font-medium">Overlaps A (₹1000)</span>
                  </div>
                </div>
              </div>

              <div className="lg:w-1/2 w-full bg-gradient-to-br from-orange-500 via-amber-500 to-amber-600 rounded-2xl p-6 md:p-8 text-white shadow-warm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-white/20 rounded-xl">
                    <ShieldCheck size={28}/>
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Safe & Transparent Transit</h4>
                    <p className="text-xs text-amber-100">Live booking simulator & verifiable e-tickets</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                    <div className="text-xs font-semibold text-amber-200 uppercase tracking-wider mb-1">Temporary Holds</div>
                    <div className="text-sm font-medium">10-minute hold lock during checkout prevents race conditions.</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                    <div className="text-xs font-semibold text-amber-200 uppercase tracking-wider mb-1">Simulated Checkout</div>
                    <div className="text-sm font-medium">Instant confirmation with UPI / Cards and QR-ready e-tickets.</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                    <div className="text-xs font-semibold text-amber-200 uppercase tracking-wider mb-1">Crowd-Sourced GPS Status</div>
                    <div className="text-sm font-medium">Know whether location is official GPS or verified passenger broadcast.</div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/20 flex items-center justify-between">
                  <span className="text-xs text-amber-100">Try searching for any route now:</span>
                  <Link to="/search" className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-orange-600 hover:bg-amber-50 font-bold rounded-xl text-sm transition-all">
                    <span>Browse All Trips</span>
                    <ArrowRight size={16}/>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Community Tracking CTA ── */}
      <section className="py-16 bg-gradient-to-r from-stone-900 to-stone-950 text-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-xl">
              <span className="text-amber-400 font-bold text-xs uppercase tracking-widest">
                Community-Powered Network
              </span>
              <h3 className="text-2xl sm:text-3xl font-black mt-2 mb-3">
                Waiting at the Bus Stand in Karnal or Ambala?
              </h3>
              <p className="text-stone-300 text-sm leading-relaxed">
                Check exact distance, estimated arrival time, and speed of incoming Delhi → Chandigarh buses. 
                Passengers currently on board share location securely to help everyone travel better.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/track" className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm shadow-warm transition-all flex items-center gap-2">
                <Compass size={18}/>
                <span>Open Live Bus Tracker</span>
              </Link>
              <Link to="/login" className="px-6 py-3.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-semibold text-sm border border-stone-700 transition-all">
                <span>Operator Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>);
};
export default LandingPage;
