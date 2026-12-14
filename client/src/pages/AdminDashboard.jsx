import React, { useState, useEffect } from 'react';
import { Shield, Users, MapPin, DollarSign, Activity, CheckCircle2, ShieldAlert, CheckCircle, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [userList, setUserList] = useState([]);
    const [anomalies, setAnomalies] = useState([]);

    useEffect(() => {
        loadAdminData();
    }, []);

    const loadAdminData = async () => {
        try {
            const [statsRes, usersRes, anomaliesRes] = await Promise.all([
                api.get('/admin/stats').catch(() => ({ data: null })),
                api.get('/admin/users').catch(() => ({ data: null })),
                api.get('/anomalies').catch(() => ({ data: null })),
            ]);
            if (statsRes.data?.stats) setStats(statsRes.data.stats);
            if (usersRes.data?.users) setUserList(usersRes.data.users);
            if (anomaliesRes.data?.anomalies) setAnomalies(anomaliesRes.data.anomalies);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleResolveAnomaly = async (id) => {
        try {
            await api.post(`/anomalies/${id}/resolve`, {
                actionTaken: 'Admin safety audit review completed; operations acknowledged.',
            });
            setAnomalies((prev) =>
                prev.map((a) =>
                    a.id === id
                        ? { ...a, status: 'resolved', actionTaken: 'Admin safety audit review completed.' }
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
                Master Administration Portal
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">
                SAFAR Transit Control Center
              </h1>
              <p className="text-xs text-amber-100 mt-1">
                System health, role access control, segment inventory statistics, and location tracking sessions
              </p>
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-white/20 text-xs font-bold backdrop-blur-md">
              Admin: {user?.name || 'Administrator'}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-orange-100 text-orange-600 rounded-2xl">
              <Users size={24}/>
            </div>
            <div>
              <div className="text-xs text-stone-400 font-bold uppercase">Total Users</div>
              <div className="text-2xl font-black text-stone-900">{stats?.totalUsers || userList.length || 6}</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-amber-100 text-amber-700 rounded-2xl">
              <MapPin size={24}/>
            </div>
            <div>
              <div className="text-xs text-stone-400 font-bold uppercase">Stops & Routes</div>
              <div className="text-2xl font-black text-stone-900">
                {stats?.totalStops || 10} stops / {stats?.totalRoutes || 4} routes
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-emerald-100 text-emerald-600 rounded-2xl">
              <Activity size={24}/>
            </div>
            <div>
              <div className="text-xs text-stone-400 font-bold uppercase">Active Tracking Sessions</div>
              <div className="text-2xl font-black text-stone-900">{stats?.activeSessions || 2} live</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-yellow-100 text-yellow-700 rounded-2xl">
              <DollarSign size={24}/>
            </div>
            <div>
              <div className="text-xs text-stone-400 font-bold uppercase">Total Revenue (Simulated)</div>
              <div className="text-2xl font-black text-orange-600">
                ₹{stats?.totalRevenue || 18450}
              </div>
            </div>
          </div>
        </div>

        {/* System Registered Users Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-stone-100">
            <div>
              <h2 className="text-lg font-black text-stone-900 flex items-center gap-2">
                <Shield size={20} className="text-orange-600"/>
                <span>Role-Based Access Control (RBAC) Directory</span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Pre-seeded test accounts and registered passengers
              </p>
            </div>
          </div>

          {loading ? (<LoadingSpinner size="md" message="Loading administrative metrics..."/>) : (<div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-400 uppercase tracking-wider">
                    <th className="py-3 px-4 font-bold">User</th>
                    <th className="py-3 px-4 font-bold">Email</th>
                    <th className="py-3 px-4 font-bold">Role</th>
                    <th className="py-3 px-4 font-bold">Phone</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {(userList.length > 0 ? userList : [
                { name: 'Admin Singh', email: 'admin@safar.in', role: 'admin', phone: '9800000001' },
                { name: 'Rajesh Operator', email: 'rajesh@hrtc.in', role: 'operator', phone: '9800000002' },
                { name: 'Sunita Operator', email: 'sunita@volvo.in', role: 'operator', phone: '9800000003' },
                { name: 'Ankit Sharma', email: 'ankit@gmail.com', role: 'passenger', phone: '9800000004' },
                { name: 'Priya Thakur', email: 'priya@gmail.com', role: 'passenger', phone: '9800000005' },
                { name: 'Mohit Verma', email: 'mohit@gmail.com', role: 'passenger', phone: '9800000006' },
            ]).map((u, i) => (<tr key={i} className="hover:bg-amber-50/50 transition-colors">
                      <td className="py-3 px-4 font-bold text-stone-900">{u.name}</td>
                      <td className="py-3 px-4 font-mono">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${u.role === 'admin'
                    ? 'bg-purple-100 text-purple-800'
                    : u.role === 'operator'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-emerald-100 text-emerald-800'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">{u.phone || '—'}</td>
                      <td className="py-3 px-4">
                        <span className="text-emerald-600 font-bold flex items-center gap-1 text-[11px]">
                          <CheckCircle2 size={12}/> Active
                        </span>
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
                  <span>AI Safety Sentinel & Live Anomaly Audit</span>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full">
                    Executive Oversight
                  </span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Real-time telemetry audit for overspeeding (&gt;80 km/h), stationary halts, and corridor deviations
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                activeAnomaliesCount > 0
                  ? 'bg-red-100 text-red-800 animate-pulse'
                  : 'bg-emerald-100 text-emerald-800'
              }`}>
                {activeAnomaliesCount > 0 ? `● ${activeAnomaliesCount} Active Security/Speed Alerts` : '✓ All Fleet Telemetry Compliant'}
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
                          <span>Audited</span>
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
export default AdminDashboard;
