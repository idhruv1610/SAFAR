import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bus, Lock, Mail, User, Phone, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
const RegisterPage = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('passenger');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await register({ name, email, phone, password, role });
            navigate('/');
        }
        catch (err) {
            setError(err.response?.data?.error || 'Registration failed.');
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-amber-200/80 shadow-warm-lg">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-warm">
            <Bus size={32}/>
          </div>
          <h2 className="mt-4 text-3xl font-black text-stone-900 tracking-tight">
            Join SAFAR Transit
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Create an account as a passenger or bus service operator
          </p>
        </div>

        {error && (<div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0 text-red-500"/>
            <span>{error}</span>
          </div>)}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setRole('passenger')} className={`py-2 rounded-xl text-xs font-bold border transition-all ${role === 'passenger'
            ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
            : 'border-stone-200 text-stone-500 hover:border-stone-300'}`}>
              Passenger
            </button>
            <button type="button" onClick={() => setRole('operator')} className={`py-2 rounded-xl text-xs font-bold border transition-all ${role === 'operator'
            ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
            : 'border-stone-200 text-stone-500 hover:border-stone-300'}`}>
              Bus Operator
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-700 block mb-1">Full Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <User size={16}/>
              </div>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Devansh Sharma" className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-700 block mb-1">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Mail size={16}/>
              </div>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="devansh@example.com" className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-700 block mb-1">Mobile Number</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Phone size={16}/>
              </div>
              <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9812345678" className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-700 block mb-1">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Lock size={16}/>
              </div>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create strong password" className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"/>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm shadow-warm transition-all flex items-center justify-center gap-2">
            {loading ? 'Creating Account...' : 'Register & Continue'}
            <ArrowRight size={16}/>
          </button>
        </form>

        <div className="text-center text-xs text-stone-500 pt-2 border-t border-stone-100">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-orange-600 hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>);
};
export default RegisterPage;
