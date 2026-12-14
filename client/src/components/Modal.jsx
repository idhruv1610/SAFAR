import React, { useEffect } from 'react';
import { X } from 'lucide-react';
const sizeMap = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
};
const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape')
                onClose();
        };
        if (isOpen)
            window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);
    if (!isOpen)
        return null;
    return (<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose}/>
      {/* Panel */}
      <div className={`relative ${sizeMap[size]} w-full bg-white rounded-2xl shadow-warm-xl animate-scale-in max-h-[90vh] overflow-y-auto`}>
        {title && (<div className="flex items-center justify-between px-6 py-4 border-b border-orange-100">
            <h2 className="text-lg font-bold text-gray-800">{title}</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-orange-50 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={20}/>
            </button>
          </div>)}
        <div className="p-6">{children}</div>
      </div>
    </div>);
};
export default Modal;
