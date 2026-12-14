// ──────────────────────────────────────────────
// SAFAR — Date & Time Utility for Exact Local Time
// ──────────────────────────────────────────────

export function getLocalDateString(date = new Date(), offsetDays = 0) {
    const d = new Date(date);
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export function getCurrentTimeString() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
}

/**
 * Returns true if the departure time on this date is in the past.
 * If tripDate < today => true
 * If tripDate > today => false
 * If tripDate === today => departureTime <= currentTime
 */
export function isTripDeparted(tripDate, departureTime) {
    if (!tripDate) return false;
    const today = getLocalDateString();
    if (tripDate < today) return true;
    if (tripDate > today) return false;
    const nowTime = getCurrentTimeString();
    return (departureTime || '00:00') <= nowTime;
}
