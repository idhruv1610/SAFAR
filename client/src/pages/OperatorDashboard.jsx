import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bus, Calendar, Users, Clock, TrendingUp, ShieldAlert, AlertTriangle, CheckCircle, ShieldCheck, PlusCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const OperatorDashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [trips, setTrips] = useState([]);
    const [anomalies, setAnomalies] = useState([]);
    const [stats, setStats] = useState({
        busesCount: 4,
        activeTrips: 3,
        totalBookings: 14,
        revenue: 12450,
    });

    useEffect(() => {
        loadOperatorData();
    }, []);

    const loadOperatorData = async () => {
        try {
            const [tripsRes, anomaliesRes] = await Promise.allSettled([
                api.get('/trips'),
                api.get('/anomalies'),
            ]);

            if (tripsRes.status === 'fulfilled' && tripsRes.value.data?.trips) {
                setTrips(tripsRes.value.data.trips);
            }
            if (anomaliesRes.status === 'fulfilled' && anomaliesRes.value.data?.anomalies) {
                setAnomalies(anomaliesRes.value.data.anomalies);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleResolveAnomaly = async (id) => {
        try {
            await api.post(`/anomalies/${id}/resolve`, {
                actionTaken: 'Driver notified via radio dispatch; speed governor compliance acknowledged.',
            });
            setAnomalies((prev) =>
                prev.map((a) =>
                    a.id === id
                        ? { ...a, status: 'resolved', actionTaken: 'Driver notified via radio dispatch.' }
                        : a
                )
            );
        } catch (err) {
            alert('Could not resolve anomaly: ' + (err.response?.data?.error || err.message));
        }
    };

    const activeAnomaliesCount = anomalies.filter((a) => a.status === 'active').length;
    return (<div className="min-h-screen bg-amber-50/40 pb-20">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 py-8 text-white shadow-warm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase font-bold tracking-wider text-amber-200">
                Fleet Management Portal
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">
                Operator Dashboard: {user?.name || 'HRTC Operations'}
              </h1>
              <p className="text-xs text-amber-100 mt-1">
                Manage bus schedules, route assignments, and intermediate segment revenue
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/operator/add-bus"
                className="px-4 py-2 bg-white text-orange-600 hover:bg-amber-50 font-black rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <PlusCircle size={15} />
                <span>+ Register New Bus</span>
              </Link>
              <div className="px-3.5 py-1.5 rounded-full bg-white/20 text-xs font-bold backdrop-blur-md">
                Role: Bus Operator
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* KPI Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-orange-100 text-orange-600 rounded-2xl">
              <Bus size={24}/>
            </div>
            <div>
              <div className="text-xs text-stone-400 font-bold uppercase">Active Buses</div>
              <div className="text-2xl font-black text-stone-900">{stats.busesCount}</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-amber-100 text-amber-700 rounded-2xl">
              <Clock size={24}/>
            </div>
            <div>
              <div className="text-xs text-stone-400 font-bold uppercase">Scheduled Trips</div>
              <div className="text-2xl font-black text-stone-900">{trips.length}</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-emerald-100 text-emerald-600 rounded-2xl">
              <Users size={24}/>
            </div>
            <div>
              <div className="text-xs text-stone-400 font-bold uppercase">Segment Bookings</div>
              <div className="text-2xl font-black text-stone-900">{stats.totalBookings}</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-yellow-100 text-yellow-700 rounded-2xl">
              <TrendingUp size={24}/>
            </div>
            <div>
              <div className="text-xs text-stone-400 font-bold uppercase">Simulated Revenue</div>
              <div className="text-2xl font-black text-orange-600">₹{stats.revenue}</div>
            </div>
          </div>
        </div>

        {/* Trips Schedule Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
            <div>
              <h2 className="text-lg font-black text-stone-900 flex items-center gap-2">
                <Calendar size={20} className="text-orange-600"/>
                <span>Scheduled Trips & Intermediate Segments</span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Every service allows segment reservations [i, j) with zero overlapping conflict
              </p>
            </div>
            <Link
              to="/operator/add-bus"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs rounded-xl shadow-warm transition-all self-start sm:self-auto cursor-pointer"
            >
              <PlusCircle size={15} />
              <span>Add Service Schedule</span>
            </Link>
          </div>

          {loading ? (<LoadingSpinner size="md" message="Loading operator fleet status..."/>) : (<div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-400 uppercase tracking-wider">
                    <th className="py-3 px-4 font-bold">Bus Name & Type</th>
                    <th className="py-3 px-4 font-bold">Route Name</th>
                    <th className="py-3 px-4 font-bold">Date & Departure</th>
                    <th className="py-3 px-4 font-bold">Total Seats</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {trips.map((trip) => (<tr key={trip.id} className="hover:bg-amber-50/50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-bold text-stone-900">{trip.bus?.name || 'Bus Service'}</div>
                        <div className="text-[11px] text-stone-400 capitalize">{trip.bus?.type || 'Deluxe'}</div>
                      </td>
                      <td className="py-4 px-4 font-medium">{trip.route?.name || 'Intercity Corridor'}</td>
                      <td className="py-4 px-4 font-mono">
                        <div>{trip.date}</div>
                        <div className="text-[11px] text-orange-600 font-bold">{trip.departureTime}</div>
                      </td>
                      <td className="py-4 px-4 font-semibold">{trip.bus?.totalSeats || 36} seats</td>
                      <td className="py-4 px-4">
                        <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase">
                          {trip.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <a href={`/track/${trip.id}`} className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold text-[11px] transition-all inline-block">
                          Live Track
                        </a>
                      </td>
                    </tr>))}
                </tbody>
              </table>
            </div>)}
        </div>

        {/* ── AI Safety Sentinel & Fleet Anomaly Center ── */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 shadow-xs">
                <ShieldAlert size={22} />
              </div>
              <div>
                <h2 className="text-lg font-black text-stone-900 flex items-center gap-2">
                  <span>AI Safety Sentinel & Fleet Anomaly Center</span>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full">
                    Live Telemetry Audit
                  </span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Automated detection of overspeeding, prolonged unscheduled halts, and corridor deviations
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                activeAnomaliesCount > 0
                  ? 'bg-red-100 text-red-800 animate-pulse'
                  : 'bg-emerald-100 text-emerald-800'
              }`}>
                {activeAnomaliesCount > 0 ? `● ${activeAnomaliesCount} Anomaly Needing Attention` : '✓ All Fleet Telemetry Normal'}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-400 uppercase tracking-wider">
                  <th className="py-3 px-4 font-bold">Bus & Trip ID</th>
                  <th className="py-3 px-4 font-bold">Anomaly Type</th>
                  <th className="py-3 px-4 font-bold">Severity</th>
                  <th className="py-3 px-4 font-bold">Diagnostic Description</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {anomalies.map((anom) => (
                  <tr key={anom.id} className="hover:bg-amber-50/50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-bold text-stone-900">{anom.busName || 'Bus'}</div>
                      <div className="text-[11px] font-mono text-stone-500">{anom.busNumber || anom.tripId}</div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        anom.type === 'OVERSPEED'
                          ? 'bg-red-100 text-red-800 border border-red-200'
                          : anom.type === 'PROLONGED_HALT'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {anom.type}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        anom.severity === 'critical'
                          ? 'bg-red-500 text-white'
                          : anom.severity === 'warning'
                          ? 'bg-amber-500 text-white'
                          : 'bg-stone-200 text-stone-700'
                      }`}>
                        {anom.severity}
                      </span>
                    </td>
                    <td className="py-4 px-4 max-w-sm">
                      <div className="text-stone-800 font-medium">{anom.message}</div>
                      {anom.actionTaken && (
                        <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                          ↳ Resolution: {anom.actionTaken}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {anom.status === 'active' ? (
                        <span className="bg-red-100 text-red-800 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                          Active
                        </span>
                      ) : (
                        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                          Resolved
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      {anom.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => handleResolveAnomaly(anom.id)}
                          className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-bold text-[11px] transition-all cursor-pointer inline-flex items-center gap-1 shadow-sm"
                        >
                          <CheckCircle size={13} className="text-emerald-400" />
                          <span>Resolve</span>
                        </button>
                      ) : (
                        <span className="text-emerald-600 font-bold text-[11px] inline-flex items-center gap-1">
                          <ShieldCheck size={14} />
                          <span>Reviewed</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>);
};
export default OperatorDashboard;
