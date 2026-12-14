import React from 'react';
import { Loader2 } from 'lucide-react';
const sizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
const LoadingSpinner = ({ size = 'md', className = '', message, }) => (<div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
    <Loader2 className={`${sizeMap[size]} text-orange-500 animate-spin`}/>
    {message && <p className="text-sm text-gray-500 font-medium">{message}</p>}
  </div>);
export default LoadingSpinner;
