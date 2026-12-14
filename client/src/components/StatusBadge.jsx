import React from 'react';
const colorMap = {
    // Booking
    confirmed: 'bg-green-100 text-green-700 border-green-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    // Trip
    scheduled: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    boarding: 'bg-orange-100 text-orange-700 border-orange-200',
    'in-transit': 'bg-cyan-100 text-cyan-700 border-cyan-200',
    // Payment
    failed: 'bg-red-100 text-red-700 border-red-200',
    refunded: 'bg-purple-100 text-purple-700 border-purple-200',
    // Tracking
    live: 'bg-green-100 text-green-700 border-green-200',
    stale: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    unavailable: 'bg-gray-100 text-gray-700 border-gray-200',
};
const StatusBadge = ({ status, size = 'sm', className = '' }) => {
    const colors = colorMap[status] || 'bg-gray-100 text-gray-600 border-gray-200';
    const sizeClasses = size === 'sm' ? 'text-xs px-2.5 py-0.5' : 'text-sm px-3 py-1';
    return (<span className={`inline-flex items-center font-semibold rounded-full border capitalize ${sizeClasses} ${colors} ${className}`}>
      {status.replace(/-/g, ' ')}
    </span>);
};
export default StatusBadge;
