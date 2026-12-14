import React from 'react';
import { Mail, Phone, Shield, LogOut, Ticket, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
const ProfilePage = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    return (<div className="min-h-screen bg-amber-50/40 py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border border-amber-200/80 shadow-warm space-y-8">
        {/* Header */}
        <div className="flex items-center gap-5 pb-6 border-b border-stone-100">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-warm">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="text-2xl font-black text-stone-900">{user?.name || 'User Profile'}</h1>
            <p className="text-xs text-stone-500">{user?.email}</p>
            <span className="mt-2 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-orange-100 text-orange-800">
              Role: {user?.role || 'Passenger'}
            </span>
          </div>
        </div>

        {/* Details list */}
        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/60">
            <div className="flex items-center gap-3 text-stone-600">
              <Mail size={18} className="text-orange-600"/>
              <span>Email Address</span>
            </div>
            <span className="font-bold text-stone-900">{user?.email}</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/60">
            <div className="flex items-center gap-3 text-stone-600">
              <Phone size={18} className="text-orange-600"/>
              <span>Phone</span>
            </div>
            <span className="font-bold text-stone-900">{user?.phone || '+91 9800000004'}</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/60">
            <div className="flex items-center gap-3 text-stone-600">
              <Shield size={18} className="text-orange-600"/>
              <span>Account Security</span>
            </div>
            <span className="text-xs font-semibold text-emerald-600">JWT Authenticated</span>
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button onClick={() => navigate('/bookings')} className="p-3.5 rounded-2xl bg-stone-100 hover:bg-stone-200 font-bold text-xs text-stone-800 flex items-center justify-center gap-2 transition-all">
            <Ticket size={16}/>
            <span>My Bookings</span>
          </button>
          <button onClick={() => navigate('/track')} className="p-3.5 rounded-2xl bg-stone-100 hover:bg-stone-200 font-bold text-xs text-stone-800 flex items-center justify-center gap-2 transition-all">
            <Compass size={16}/>
            <span>Live Tracking</span>
          </button>
        </div>

        {/* Logout */}
        <div className="pt-4 border-t border-stone-100 flex justify-end">
          <button onClick={() => {
            logout();
            navigate('/login');
        }} className="px-5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-all flex items-center gap-1.5">
            <LogOut size={16}/>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>);
};
export default ProfilePage;
