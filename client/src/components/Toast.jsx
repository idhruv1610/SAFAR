import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
// Global toast state
let toastListeners = [];
let toasts = [];
function notify() {
    toastListeners.forEach((fn) => fn([...toasts]));
}
export const toast = {
    success: (message) => addToast('success', message),
    error: (message) => addToast('error', message),
    warning: (message) => addToast('warning', message),
    info: (message) => addToast('info', message),
};
function addToast(type, message) {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    toasts = [...toasts, { id, type, message }];
    notify();
    setTimeout(() => removeToast(id), 4000);
}
function removeToast(id) {
    toasts = toasts.filter((t) => t.id !== id);
    notify();
}
const iconMap = {
    success: CheckCircle,
    error: XCircle,
    warning: AlertTriangle,
    info: Info,
};
const colorMap = {
    success: 'bg-green-50 border-green-400 text-green-800',
    error: 'bg-red-50 border-red-400 text-red-800',
    warning: 'bg-amber-50 border-amber-400 text-amber-800',
    info: 'bg-blue-50 border-blue-400 text-blue-800',
};
const iconColorMap = {
    success: 'text-green-500',
    error: 'text-red-500',
    warning: 'text-amber-500',
    info: 'text-blue-500',
};
const ToastContainer = () => {
    const [items, setItems] = useState([]);
    useEffect(() => {
        toastListeners.push(setItems);
        return () => {
            toastListeners = toastListeners.filter((fn) => fn !== setItems);
        };
    }, []);
    const dismiss = useCallback((id) => removeToast(id), []);
    if (items.length === 0)
        return null;
    return (<div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full">
      {items.map((t) => {
            const Icon = iconMap[t.type];
            return (<div key={t.id} className={`flex items-start gap-3 px-4 py-3 rounded-xl border-l-4 shadow-lg animate-slide-down ${colorMap[t.type]}`}>
            <Icon size={20} className={`mt-0.5 shrink-0 ${iconColorMap[t.type]}`}/>
            <p className="text-sm font-medium flex-1">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="shrink-0 p-0.5 hover:opacity-70 transition-opacity">
              <X size={16}/>
            </button>
          </div>);
        })}
    </div>);
};
export default ToastContainer;
