import React from 'react';
const colorVariants = {
    orange: { bg: 'bg-orange-100', icon: 'text-orange-600', ring: 'ring-orange-200' },
    amber: { bg: 'bg-amber-100', icon: 'text-amber-600', ring: 'ring-amber-200' },
    green: { bg: 'bg-green-100', icon: 'text-green-600', ring: 'ring-green-200' },
    blue: { bg: 'bg-blue-100', icon: 'text-blue-600', ring: 'ring-blue-200' },
    red: { bg: 'bg-red-100', icon: 'text-red-600', ring: 'ring-red-200' },
    purple: { bg: 'bg-purple-100', icon: 'text-purple-600', ring: 'ring-purple-200' },
};
const StatsCard = ({ title, value, icon: Icon, trend, color = 'orange' }) => {
    const variant = colorVariants[color];
    return (<div className="card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {trend && (<p className={`mt-1 text-sm font-medium ${trend.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
            </p>)}
        </div>
        <div className={`p-3 rounded-xl ${variant.bg} ring-4 ${variant.ring}`}>
          <Icon size={24} className={variant.icon}/>
        </div>
      </div>
    </div>);
};
export default StatsCard;
