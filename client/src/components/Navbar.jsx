import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Bus, Search, Ticket, User, LogOut, Settings, LayoutDashboard, Menu, X, ChevronDown, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);
    useEffect(() => {
        setMobileOpen(false);
        setDropdownOpen(false);
    }, [location.pathname]);
    const handleLogout = () => {
        logout();
        navigate('/');
    };
    const isActive = (path) => location.pathname === path;
    const navLinks = [
        { to: '/search', label: 'Search', icon: Search },
        { to: '/bookings', label: 'My Bookings', icon: Ticket, auth: true },
    ];
    return (<nav className="sticky top-0 z-40 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 shadow-warm-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-white/20 rounded-xl group-hover:bg-white/30 transition-colors">
              <Bus size={22} className="text-white"/>
            </div>
            <span className="text-xl font-display font-bold text-white tracking-wide">
              SAFAR
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (!link.auth || isAuthenticated) && (<Link key={link.to} to={link.to} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive(link.to)
                ? 'bg-white/20 text-white'
                : 'text-white/80 hover:text-white hover:bg-white/10'}`}>
                    <link.icon size={16}/>
                    {link.label}
                  </Link>))}
            {isAuthenticated && user?.role === 'operator' && (<Link to="/operator" className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive('/operator')
                ? 'bg-white/20 text-white'
                : 'text-white/80 hover:text-white hover:bg-white/10'}`}>
                <LayoutDashboard size={16}/>
                Dashboard
              </Link>)}
            {isAuthenticated && (user?.role === 'operator' || user?.role === 'admin') && (<Link to="/operator/add-bus" className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 ${isActive('/operator/add-bus')
                ? 'bg-amber-400 text-stone-900 shadow'
                : 'bg-white/20 hover:bg-white/30 text-white'}`}>
                <PlusCircle size={15}/>
                <span>+ Add Bus</span>
              </Link>)}
            {isAuthenticated && user?.role === 'admin' && (<Link to="/admin" className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive('/admin')
                ? 'bg-white/20 text-white'
                : 'text-white/80 hover:text-white hover:bg-white/10'}`}>
                <LayoutDashboard size={16}/>
                Admin
              </Link>)}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (<div className="relative" ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors">
                  <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                    <User size={14}/>
                  </div>
                  <span className="max-w-24 truncate">{user?.name}</span>
                  <ChevronDown size={14} className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}/>
                </button>
                {dropdownOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-warm-lg border border-orange-100 py-1 animate-slide-down">
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors">
                      <Settings size={16} className="text-orange-500"/>
                      Profile
                    </Link>
                    <Link to="/bookings" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors">
                      <Ticket size={16} className="text-orange-500"/>
                      My Bookings
                    </Link>
                    {(user?.role === 'operator' || user?.role === 'admin') && (
                      <Link to="/operator/add-bus" className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50 transition-colors">
                        <PlusCircle size={16} className="text-orange-500"/>
                        + Add Bus Service
                      </Link>
                    )}
                    <hr className="my-1 border-orange-100"/>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                      <LogOut size={16}/>
                      Logout
                    </button>
                  </div>)}
              </div>) : (<div className="flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-all">
                  Login
                </Link>
                <Link to="/register" className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-orange-600 hover:bg-orange-50 transition-all shadow-sm">
                  Register
                </Link>
              </div>)}
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors">
            {mobileOpen ? <X size={22}/> : <Menu size={22}/>}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (<div className="md:hidden pb-4 pt-2 animate-slide-down border-t border-white/10">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (!link.auth || isAuthenticated) && (<Link key={link.to} to={link.to} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white/90 hover:bg-white/10 transition-colors">
                      <link.icon size={16}/>
                      {link.label}
                    </Link>))}
              {isAuthenticated && user?.role === 'operator' && (<Link to="/operator" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white/90 hover:bg-white/10 transition-colors">
                  <LayoutDashboard size={16}/>
                  Operator Dashboard
                </Link>)}
              {isAuthenticated && (user?.role === 'operator' || user?.role === 'admin') && (<Link to="/operator/add-bus" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-bold bg-white/20 text-white hover:bg-white/30 transition-colors">
                  <PlusCircle size={16}/>
                  + Add Bus Service
                </Link>)}
              {isAuthenticated && user?.role === 'admin' && (<Link to="/admin" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white/90 hover:bg-white/10 transition-colors">
                  <LayoutDashboard size={16}/>
                  Admin Panel
                </Link>)}
              <hr className="my-2 border-white/10"/>
              {isAuthenticated ? (<>
                  <Link to="/profile" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white/90 hover:bg-white/10 transition-colors">
                    <User size={16}/>
                    Profile
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white/90 hover:bg-white/10 transition-colors text-left">
                    <LogOut size={16}/>
                    Logout
                  </button>
                </>) : (<>
                  <Link to="/login" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white/90 hover:bg-white/10 transition-colors">
                    Login
                  </Link>
                  <Link to="/register" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold bg-white text-orange-600 text-center justify-center transition-colors">
                    Register
                  </Link>
                </>)}
            </div>
          </div>)}
      </div>
    </nav>);
};
export default Navbar;
