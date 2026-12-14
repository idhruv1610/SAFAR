import React from 'react';
import { Link } from 'react-router-dom';
import { Bus, MapPin, Phone, Mail, Heart, Shield, Award, Clock } from 'lucide-react';
const Footer = () => {
    return (<footer className="bg-gradient-to-b from-stone-900 to-stone-950 text-stone-300 pt-16 pb-8 border-t border-amber-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          
          {/* Brand & Project Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-warm text-white">
                <Bus size={24}/>
              </div>
              <span className="text-2xl font-black tracking-wider text-white">
                SAFAR<span className="text-amber-500">.</span>
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              AI-Powered Bus Tracking and Segment-Based Intermediate Seat Booking Platform. 
              Designed for seamless regional transit across North India.
            </p>
            <div className="text-xs text-amber-400/90 font-medium">
              Chitkara University CSE Project (SAFAR)
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-base tracking-wide flex items-center gap-2">
              <Clock size={16} className="text-amber-500"/>
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors">Home & Search</Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-amber-400 transition-colors">Bus Discovery & Routes</Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-amber-400 transition-colors">My Tickets & Bookings</Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-amber-400 transition-colors">Community Live Tracking</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-amber-400 transition-colors">Passenger & Operator Portal</Link>
              </li>
            </ul>
          </div>

          {/* Core Innovation Highlights */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-base tracking-wide flex items-center gap-2">
              <Award size={16} className="text-amber-500"/>
              Key Innovations
            </h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li className="flex items-start gap-2">
                <span className="text-amber-500 font-bold">•</span>
                <span><strong className="text-stone-200">Segment Inventory:</strong> [i, j) interval locking prevents double-booking</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 font-bold">•</span>
                <span><strong className="text-stone-200">Intermediate Stops:</strong> Full forward sequence discovery</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 font-bold">•</span>
                <span><strong className="text-stone-200">Community GPS:</strong> Verified crowd-sourced location stream</span>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-base tracking-wide flex items-center gap-2">
              <Shield size={16} className="text-amber-500"/>
              Support & Demo
            </h4>
            <div className="space-y-3 text-sm text-stone-400">
              <p className="flex items-center gap-2">
                <MapPin size={16} className="text-amber-500 shrink-0"/>
                <span>Punjab & Himachal Pradesh Corridor</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail size={16} className="text-amber-500 shrink-0"/>
                <span>support@safar.in</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone size={16} className="text-amber-500 shrink-0"/>
                <span>+91 1800-SAFAR-BUS</span>
              </p>
            </div>
            <div className="mt-4 p-2.5 rounded-lg bg-stone-800/60 border border-stone-700/50 text-xs text-amber-300">
              ⚡ Demo mode: Simulated payments enabled
            </div>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <div>
            © {new Date().getFullYear()} SAFAR Project. Developed by Dhruv, Sukrant, Maneet & Devansh. Supervised by Dr. Rajat Takkar.
          </div>
          <div className="flex items-center gap-1 text-stone-400">
            Built with <Heart size={14} className="text-orange-500 fill-orange-500 mx-1"/> for Smart Transit in India
          </div>
        </div>
      </div>
    </footer>);
};
export default Footer;
