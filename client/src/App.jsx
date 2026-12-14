import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import SearchResultsPage from './pages/SearchResultsPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import BookingPage from './pages/BookingPage';
import MyBookingsPage from './pages/MyBookingsPage';
import LiveTrackingPage from './pages/LiveTrackingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OperatorDashboard from './pages/OperatorDashboard';
import OperatorAddBusPage from './pages/OperatorAddBusPage';
import AdminDashboard from './pages/AdminDashboard';
import ProfilePage from './pages/ProfilePage';
import { useAuth } from './context/AuthContext';
// Protected Route wrapper
const ProtectedRoute = ({ children, allowedRoles, }) => {
    const { isAuthenticated, user, loading } = useAuth();
    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }
    if (!isAuthenticated) {
        return <Navigate to="/login" replace/>;
    }
    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace/>;
    }
    return <>{children}</>;
};
const App = () => {
    return (<Layout>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />}/>
        <Route path="/search" element={<SearchResultsPage />}/>
        <Route path="/trip/:id/seats" element={<SeatSelectionPage />}/>
        <Route path="/seats/:id" element={<SeatSelectionPage />}/>
        <Route path="/booking" element={<BookingPage />}/>
        <Route path="/track" element={<LiveTrackingPage />}/>
        <Route path="/track/:tripId" element={<LiveTrackingPage />}/>
        <Route path="/track/:tripId/*" element={<LiveTrackingPage />}/>
        <Route path="/login" element={<LoginPage />}/>
        <Route path="/register" element={<RegisterPage />}/>

        {/* Authenticated Passenger Routes */}
        <Route path="/bookings" element={<ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>}/>
        <Route path="/profile" element={<ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>}/>

        {/* Operator Dashboard */}
        <Route path="/operator" element={<ProtectedRoute allowedRoles={['operator', 'admin']}>
              <OperatorDashboard />
            </ProtectedRoute>}/>
        <Route path="/operator/add-bus" element={<ProtectedRoute allowedRoles={['operator', 'admin']}>
              <OperatorAddBusPage />
            </ProtectedRoute>}/>

        {/* Administrator Dashboard */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>}/>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </Layout>);
};
export default App;
