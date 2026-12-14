import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bus, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await login(email, password);
            navigate('/');
        }
        catch (err) {
            setError(err.response?.data?.error || 'Invalid email or password.');
        }
        finally {
            setLoading(false);
        }
    };
    const handleQuickLogin = (quickEmail) => {
        setEmail(quickEmail);
        setPassword('password123');
    };
    return (<div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-amber-200/80 shadow-warm-lg">
        {/* Brand Header */}
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-warm">
            <Bus size={32}/>
          </div>
          <h2 className="mt-4 text-3xl font-black text-stone-900 tracking-tight">
            Welcome to SAFAR
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Sign in to book intermediate seats and track buses in real time
          </p>
        </div>

        {error && (<div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0 text-red-500"/>
            <span>{error}</span>
          </div>)}

        {/* Form */}
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs font-semibold text-stone-700 block mb-1">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Mail size={16}/>
              </div>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@safar.in" className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-700 block mb-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Lock size={16}/>
              </div>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm shadow-warm transition-all flex items-center justify-center gap-2">
            {loading ? 'Authenticating...' : 'Sign In to Account'}
            <ArrowRight size={16}/>
          </button>
        </form>

        {/* Demo One-Click Fillers */}
        <div className="pt-4 border-t border-stone-100">
          <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider text-center mb-2.5">
            Quick Fill Demo Credentials
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button type="button" onClick={() => handleQuickLogin('ankit@gmail.com')} className="p-2 rounded-xl border border-stone-200 hover:border-orange-400 hover:bg-orange-50 text-stone-700 font-medium transition-all">
              Passenger
            </button>
            <button type="button" onClick={() => handleQuickLogin('rajesh@hrtc.in')} className="p-2 rounded-xl border border-stone-200 hover:border-orange-400 hover:bg-orange-50 text-stone-700 font-medium transition-all">
              Operator
            </button>
            <button type="button" onClick={() => handleQuickLogin('admin@safar.in')} className="p-2 rounded-xl border border-stone-200 hover:border-orange-400 hover:bg-orange-50 text-stone-700 font-medium transition-all">
              Admin
            </button>
          </div>
          <p className="text-[10px] text-stone-400 text-center mt-2">
            (All demo accounts use password: <code className="font-mono text-stone-600">password123</code>)
          </p>
        </div>

        <div className="text-center text-xs text-stone-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-orange-600 hover:underline">
            Register New Account
          </Link>
        </div>
      </div>
    </div>);
};
export default LoginPage;
