// ──────────────────────────────────────────────
// SAFAR — In-Memory Data Store with Seed Data
// ──────────────────────────────────────────────
import bcrypt from 'bcryptjs';
// ──────────────────────────────────────────────
// Helper – generate dates relative to today
// ──────────────────────────────────────────────
function dateStr(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
export const TODAY = dateStr(0);
export const TOMORROW = dateStr(1);
export const DAY_AFTER = dateStr(2);
export const DAY_3 = dateStr(3);
// ──────────────────────────────────────────────
// Password hashes (sync for seed — runs once)
// ──────────────────────────────────────────────
const HASH = bcrypt.hashSync('password123', 10);
// ══════════════════════════════════════════════
// SEED DATA
// ══════════════════════════════════════════════
// ── Users ────────────────────────────────────
export const users = [
    { id: 'u1', name: 'Admin Singh', email: 'admin@safar.in', password: HASH, role: 'admin', phone: '9800000001', createdAt: new Date('2025-01-01') },
    { id: 'u2', name: 'Rajesh Operator', email: 'rajesh@hrtc.in', password: HASH, role: 'operator', phone: '9800000002', createdAt: new Date('2025-02-01') },
    { id: 'u3', name: 'Sunita Operator', email: 'sunita@volvo.in', password: HASH, role: 'operator', phone: '9800000003', createdAt: new Date('2025-02-15') },
    { id: 'u4', name: 'Ankit Sharma', email: 'ankit@gmail.com', password: HASH, role: 'passenger', phone: '9800000004', createdAt: new Date('2025-03-01') },
    { id: 'u5', name: 'Priya Thakur', email: 'priya@gmail.com', password: HASH, role: 'passenger', phone: '9800000005', createdAt: new Date('2025-03-10') },
    { id: 'u6', name: 'Mohit Verma', email: 'mohit@gmail.com', password: HASH, role: 'passenger', phone: '9800000006', createdAt: new Date('2025-04-01') },
    { id: 'u7', name: 'Haryana Roadways (Delhi / Ambala)', email: 'roadways@haryana.gov.in', password: HASH, role: 'operator', phone: '9800000007', createdAt: new Date('2025-01-01') },
    { id: 'u8', name: 'Haryana Roadways (Karnal Depot)', email: 'karnal@haryana.gov.in', password: HASH, role: 'operator', phone: '9800000008', createdAt: new Date('2025-01-01') },
];
// ── Stops (real coordinates, North India) ────
export const stops = [
    { id: 's1', name: 'Hamirpur Bus Stand', city: 'Hamirpur', state: 'Himachal Pradesh', lat: 31.6862, lng: 76.5213 },
    { id: 's2', name: 'Una Bus Stand', city: 'Una', state: 'Himachal Pradesh', lat: 31.4685, lng: 76.2708 },
    { id: 's3', name: 'Chandigarh ISBT', city: 'Chandigarh', state: 'Chandigarh', lat: 30.7117, lng: 76.8019 },
    { id: 's4', name: 'Delhi ISBT Kashmere Gate', city: 'Delhi', state: 'Delhi', lat: 28.6674, lng: 77.2282 },
    { id: 's5', name: 'Shimla ISBT', city: 'Shimla', state: 'Himachal Pradesh', lat: 31.1048, lng: 77.1734 },
    { id: 's6', name: 'Manali Bus Stand', city: 'Manali', state: 'Himachal Pradesh', lat: 32.2432, lng: 77.1892 },
    { id: 's7', name: 'Dharamshala Bus Stand', city: 'Dharamshala', state: 'Himachal Pradesh', lat: 32.2190, lng: 76.3234 },
    { id: 's8', name: 'Kullu Bus Stand', city: 'Kullu', state: 'Himachal Pradesh', lat: 31.9579, lng: 77.1090 },
    { id: 's9', name: 'Mandi Bus Stand', city: 'Mandi', state: 'Himachal Pradesh', lat: 31.7084, lng: 76.9318 },
    { id: 's10', name: 'Pathankot Bus Stand', city: 'Pathankot', state: 'Punjab', lat: 32.2643, lng: 75.6421 },
    { id: 's11', name: 'Amritsar Bus Stand', city: 'Amritsar', state: 'Punjab', lat: 31.6340, lng: 74.8723 },
    { id: 's12', name: 'Jalandhar ISBT', city: 'Jalandhar', state: 'Punjab', lat: 31.3260, lng: 75.5762 },
    { id: 's13', name: 'Ludhiana Bus Terminal', city: 'Ludhiana', state: 'Punjab', lat: 30.9010, lng: 75.8573 },
    { id: 's14', name: 'Dehradun ISBT', city: 'Dehradun', state: 'Uttarakhand', lat: 30.3165, lng: 78.0322 },
    { id: 's15', name: 'Haridwar Bus Stand', city: 'Haridwar', state: 'Uttarakhand', lat: 29.9457, lng: 78.1642 },
    { id: 's16', name: 'Rishikesh Bus Stand', city: 'Rishikesh', state: 'Uttarakhand', lat: 30.0869, lng: 78.2676 },
    { id: 's17', name: 'Jaipur Sindhi Camp', city: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
    { id: 's18', name: 'Bilaspur Bus Stand', city: 'Bilaspur', state: 'Himachal Pradesh', lat: 31.3256, lng: 76.7570 },
    { id: 's19', name: 'Solan Old Bus Stand', city: 'Solan', state: 'Himachal Pradesh', lat: 30.9045, lng: 77.0967 },
    { id: 's20', name: 'Panipat Toll Plaza / Bus Stand', city: 'Panipat', state: 'Haryana', lat: 29.3909, lng: 76.9635 },
    { id: 's21', name: 'Karnal Nirmal Kutiya', city: 'Karnal', state: 'Haryana', lat: 29.6857, lng: 76.9905 },
    { id: 's22', name: 'Kurukshetra Pipli Stand', city: 'Kurukshetra', state: 'Haryana', lat: 29.9695, lng: 76.8783 },
    { id: 's23', name: 'Ambala Cantt Bus Stand', city: 'Ambala', state: 'Haryana', lat: 30.3782, lng: 76.7767 },
    { id: 's24', name: 'Sonipat By-Pass', city: 'Sonipat', state: 'Haryana', lat: 28.9931, lng: 77.0151 },
];
// ── Routes ───────────────────────────────────
export const routes = [
    {
        id: 'r1',
        name: 'Delhi → Manali Express',
        stops: [
            { stopId: 's4', order: 1, boardingAllowed: true, dropOffAllowed: false },
            { stopId: 's3', order: 2, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's9', order: 3, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's8', order: 4, boardingAllowed: false, dropOffAllowed: true },
            { stopId: 's6', order: 5, boardingAllowed: false, dropOffAllowed: true },
        ],
    },
    {
        id: 'r2',
        name: 'Chandigarh → Dharamshala via Hamirpur',
        stops: [
            { stopId: 's3', order: 1, boardingAllowed: true, dropOffAllowed: false },
            { stopId: 's2', order: 2, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's1', order: 3, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's10', order: 4, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's7', order: 5, boardingAllowed: false, dropOffAllowed: true },
        ],
    },
    {
        id: 'r3',
        name: 'Delhi → Shimla Volvo',
        stops: [
            { stopId: 's4', order: 1, boardingAllowed: true, dropOffAllowed: false },
            { stopId: 's3', order: 2, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's5', order: 3, boardingAllowed: false, dropOffAllowed: true },
        ],
    },
    {
        id: 'r4',
        name: 'Hamirpur → Delhi Express',
        stops: [
            { stopId: 's1', order: 1, boardingAllowed: true, dropOffAllowed: false },
            { stopId: 's2', order: 2, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's3', order: 3, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's4', order: 4, boardingAllowed: false, dropOffAllowed: true },
        ],
    },
    {
        id: 'r5',
        name: 'Amritsar → Delhi Grand Trunk Express',
        stops: [
            { stopId: 's11', order: 1, boardingAllowed: true, dropOffAllowed: false },
            { stopId: 's12', order: 2, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's13', order: 3, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's3', order: 4, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's4', order: 5, boardingAllowed: false, dropOffAllowed: true },
        ],
    },
    {
        id: 'r6',
        name: 'Delhi → Rishikesh Devbhoomi Express',
        stops: [
            { stopId: 's4', order: 1, boardingAllowed: true, dropOffAllowed: false },
            { stopId: 's3', order: 2, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's14', order: 3, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's15', order: 4, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's16', order: 5, boardingAllowed: false, dropOffAllowed: true },
        ],
    },
    {
        id: 'r7',
        name: 'Delhi → Jaipur Pink City Superfast',
        stops: [
            { stopId: 's4', order: 1, boardingAllowed: true, dropOffAllowed: false },
            { stopId: 's17', order: 2, boardingAllowed: false, dropOffAllowed: true },
        ],
    },
    {
        id: 'r8',
        name: 'Chandigarh → Manali Hill Express',
        stops: [
            { stopId: 's3', order: 1, boardingAllowed: true, dropOffAllowed: false },
            { stopId: 's18', order: 2, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's9', order: 3, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's8', order: 4, boardingAllowed: true, dropOffAllowed: true },
            { stopId: 's6', order: 5, boardingAllowed: false, dropOffAllowed: true },
        ],
    },
    {
        id: 'r9',
        name: 'Delhi → Chandigarh GT Road Express (via Panipat, Karnal, Kurukshetra, Ambala)',
        stops: [
            { stopId: 's4', order: 1, boardingAllowed: true, dropOffAllowed: false },  // Delhi
            { stopId: 's24', order: 2, boardingAllowed: true, dropOffAllowed: true },  // Sonipat
            { stopId: 's20', order: 3, boardingAllowed: true, dropOffAllowed: true },  // Panipat
            { stopId: 's21', order: 4, boardingAllowed: true, dropOffAllowed: true },  // Karnal
            { stopId: 's22', order: 5, boardingAllowed: true, dropOffAllowed: true },  // Kurukshetra
            { stopId: 's23', order: 6, boardingAllowed: true, dropOffAllowed: true },  // Ambala
            { stopId: 's3', order: 7, boardingAllowed: false, dropOffAllowed: true },  // Chandigarh
        ],
    },
    {
        id: 'r10',
        name: 'Chandigarh → Delhi GT Road Express (via Ambala, Kurukshetra, Karnal, Panipat)',
        stops: [
            { stopId: 's3', order: 1, boardingAllowed: true, dropOffAllowed: false },  // Chandigarh
            { stopId: 's23', order: 2, boardingAllowed: true, dropOffAllowed: true },  // Ambala
            { stopId: 's22', order: 3, boardingAllowed: true, dropOffAllowed: true },  // Kurukshetra
            { stopId: 's21', order: 4, boardingAllowed: true, dropOffAllowed: true },  // Karnal
            { stopId: 's20', order: 5, boardingAllowed: true, dropOffAllowed: true },  // Panipat
            { stopId: 's24', order: 6, boardingAllowed: true, dropOffAllowed: true },  // Sonipat
            { stopId: 's4', order: 7, boardingAllowed: false, dropOffAllowed: true },  // Delhi
        ],
    },
];
// ── Buses ────────────────────────────────────
export const buses = [
    { id: 'b1', operatorId: 'u2', name: 'HRTC Volvo Himsuta', type: 'Volvo', totalSeats: 32, seatLayout: '2x2', amenities: ['AC', 'Charging', 'WiFi'] },
    { id: 'b2', operatorId: 'u2', name: 'HRTC Semi-Sleeper', type: 'Semi-Sleeper', totalSeats: 36, seatLayout: '2x2', amenities: ['AC', 'Blanket'] },
    { id: 'b3', operatorId: 'u3', name: 'Volvo Luxury Express', type: 'Volvo', totalSeats: 32, seatLayout: '2x2', amenities: ['AC', 'Charging', 'WiFi', 'Snacks'] },
    { id: 'b4', operatorId: 'u3', name: 'HPTDC Deluxe', type: 'AC', totalSeats: 40, seatLayout: '2x2', amenities: ['AC', 'Charging'] },
    // Haryana Roadways Fleet
    { id: 'hr1', operatorId: 'u7', name: 'Haryana Roadways (Yamuna Express)', type: 'Standard 2x2', totalSeats: 40, seatLayout: '2x2', amenities: ['Charging', 'Luggage Rack', 'Emergency Alarm'] },
    { id: 'hr2', operatorId: 'u7', name: 'Haryana Roadways Saarthi (Volvo AC)', type: 'Volvo', totalSeats: 36, seatLayout: '2x2', amenities: ['AC', 'Charging', 'WiFi', 'Water Bottle'] },
    { id: 'hr3', operatorId: 'u8', name: 'Haryana Roadways HVAC Deluxe', type: 'AC', totalSeats: 36, seatLayout: '2x2', amenities: ['AC', 'Charging', 'Reading Light'] },
    { id: 'hr4', operatorId: 'u8', name: 'Haryana Roadways (Karnal Flyer)', type: 'Superfast', totalSeats: 40, seatLayout: '2x2', amenities: ['Speed Governor', 'CCTV', 'Comfort Seats'] },
    { id: 'hr5', operatorId: 'u7', name: 'Haryana Roadways (Kurukshetra Express)', type: 'Superfast', totalSeats: 40, seatLayout: '2x2', amenities: ['Charging', 'Comfort Seats'] },
    { id: 'hr6', operatorId: 'u7', name: 'Haryana Roadways Saarthi (Multi-Axle)', type: 'Volvo', totalSeats: 34, seatLayout: '2x2', amenities: ['AC', 'WiFi', 'Charging', 'Blanket', 'Water Bottle'] },
    { id: 'hr7', operatorId: 'u8', name: 'Haryana Roadways (Panipat Intercity)', type: 'Semi-Sleeper', totalSeats: 36, seatLayout: '2x2', amenities: ['AC', 'Charging', 'Reclining Seats'] },
    { id: 'hr8', operatorId: 'u7', name: 'Haryana Roadways (Ambala Super Express)', type: 'AC', totalSeats: 38, seatLayout: '2x2', amenities: ['AC', 'Charging', 'CCTV'] },
];
// ── Seats ────────────────────────────────────
export function generateSeats(busId, total, type) {
    const seats = [];
    for (let i = 1; i <= total; i++) {
        seats.push({
            id: `${busId}-seat${i}`,
            busId,
            seatNumber: `${i}`,
            type,
            deck: 'lower',
        });
    }
    return seats;
}
export const seats = [
    ...generateSeats('b1', 32, 'seater'),
    ...generateSeats('b2', 36, 'semi_sleeper'),
    ...generateSeats('b3', 32, 'seater'),
    ...generateSeats('b4', 40, 'seater'),
    ...generateSeats('hr1', 40, 'seater'),
    ...generateSeats('hr2', 36, 'seater'),
    ...generateSeats('hr3', 36, 'seater'),
    ...generateSeats('hr4', 40, 'seater'),
    ...generateSeats('hr5', 40, 'seater'),
    ...generateSeats('hr6', 34, 'seater'),
    ...generateSeats('hr7', 36, 'semi_sleeper'),
    ...generateSeats('hr8', 38, 'seater'),
];
// ── Trips ────────────────────────────────────
export const trips = [
    // Route r1: Delhi → Manali
    {
        id: 't1', routeId: 'r1', busId: 'b1', operatorId: 'u2',
        date: TODAY, departureTime: '20:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '19:30', departureTime: '20:00' },
            { stopId: 's3', order: 2, arrivalTime: '00:30', departureTime: '00:45' },
            { stopId: 's9', order: 3, arrivalTime: '06:00', departureTime: '06:15' },
            { stopId: 's8', order: 4, arrivalTime: '08:00', departureTime: '08:10' },
            { stopId: 's6', order: 5, arrivalTime: '09:30', departureTime: '09:30' },
        ],
    },
    {
        id: 't2', routeId: 'r1', busId: 'b3', operatorId: 'u3',
        date: TOMORROW, departureTime: '21:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '20:30', departureTime: '21:00' },
            { stopId: 's3', order: 2, arrivalTime: '01:30', departureTime: '01:45' },
            { stopId: 's9', order: 3, arrivalTime: '07:00', departureTime: '07:15' },
            { stopId: 's8', order: 4, arrivalTime: '09:00', departureTime: '09:10' },
            { stopId: 's6', order: 5, arrivalTime: '10:30', departureTime: '10:30' },
        ],
    },
    // Route r2: Chandigarh → Dharamshala
    {
        id: 't3', routeId: 'r2', busId: 'b2', operatorId: 'u2',
        date: TODAY, departureTime: '06:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's3', order: 1, arrivalTime: '05:30', departureTime: '06:00' },
            { stopId: 's2', order: 2, arrivalTime: '09:00', departureTime: '09:15' },
            { stopId: 's1', order: 3, arrivalTime: '10:30', departureTime: '10:45' },
            { stopId: 's10', order: 4, arrivalTime: '13:00', departureTime: '13:15' },
            { stopId: 's7', order: 5, arrivalTime: '15:00', departureTime: '15:00' },
        ],
    },
    {
        id: 't4', routeId: 'r2', busId: 'b4', operatorId: 'u3',
        date: TOMORROW, departureTime: '07:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's3', order: 1, arrivalTime: '06:30', departureTime: '07:00' },
            { stopId: 's2', order: 2, arrivalTime: '10:00', departureTime: '10:15' },
            { stopId: 's1', order: 3, arrivalTime: '11:30', departureTime: '11:45' },
            { stopId: 's10', order: 4, arrivalTime: '14:00', departureTime: '14:15' },
            { stopId: 's7', order: 5, arrivalTime: '16:00', departureTime: '16:00' },
        ],
    },
    {
        id: 't5', routeId: 'r2', busId: 'b2', operatorId: 'u2',
        date: DAY_AFTER, departureTime: '06:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's3', order: 1, arrivalTime: '05:30', departureTime: '06:00' },
            { stopId: 's2', order: 2, arrivalTime: '09:00', departureTime: '09:15' },
            { stopId: 's1', order: 3, arrivalTime: '10:30', departureTime: '10:45' },
            { stopId: 's10', order: 4, arrivalTime: '13:00', departureTime: '13:15' },
            { stopId: 's7', order: 5, arrivalTime: '15:00', departureTime: '15:00' },
        ],
    },
    // Route r3: Delhi → Shimla
    {
        id: 't6', routeId: 'r3', busId: 'b3', operatorId: 'u3',
        date: TODAY, departureTime: '22:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '21:30', departureTime: '22:00' },
            { stopId: 's3', order: 2, arrivalTime: '03:00', departureTime: '03:15' },
            { stopId: 's5', order: 3, arrivalTime: '07:00', departureTime: '07:00' },
        ],
    },
    {
        id: 't7', routeId: 'r3', busId: 'b1', operatorId: 'u2',
        date: TOMORROW, departureTime: '22:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '21:30', departureTime: '22:00' },
            { stopId: 's3', order: 2, arrivalTime: '03:00', departureTime: '03:15' },
            { stopId: 's5', order: 3, arrivalTime: '07:00', departureTime: '07:00' },
        ],
    },
    {
        id: 't8', routeId: 'r3', busId: 'b3', operatorId: 'u3',
        date: DAY_AFTER, departureTime: '22:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '21:30', departureTime: '22:00' },
            { stopId: 's3', order: 2, arrivalTime: '03:00', departureTime: '03:15' },
            { stopId: 's5', order: 3, arrivalTime: '07:00', departureTime: '07:00' },
        ],
    },
    // Route r4: Hamirpur → Delhi
    {
        id: 't9', routeId: 'r4', busId: 'b4', operatorId: 'u3',
        date: TODAY, departureTime: '18:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's1', order: 1, arrivalTime: '17:30', departureTime: '18:00' },
            { stopId: 's2', order: 2, arrivalTime: '19:30', departureTime: '19:45' },
            { stopId: 's3', order: 3, arrivalTime: '23:00', departureTime: '23:15' },
            { stopId: 's4', order: 4, arrivalTime: '04:00', departureTime: '04:00' },
        ],
    },
    {
        id: 't10', routeId: 'r4', busId: 'b4', operatorId: 'u3',
        date: TOMORROW, departureTime: '18:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's1', order: 1, arrivalTime: '17:30', departureTime: '18:00' },
            { stopId: 's2', order: 2, arrivalTime: '19:30', departureTime: '19:45' },
            { stopId: 's3', order: 3, arrivalTime: '23:00', departureTime: '23:15' },
            { stopId: 's4', order: 4, arrivalTime: '04:00', departureTime: '04:00' },
        ],
    },
    {
        id: 't11', routeId: 'r1', busId: 'b1', operatorId: 'u2',
        date: DAY_3, departureTime: '20:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '19:30', departureTime: '20:00' },
            { stopId: 's3', order: 2, arrivalTime: '00:30', departureTime: '00:45' },
            { stopId: 's9', order: 3, arrivalTime: '06:00', departureTime: '06:15' },
            { stopId: 's8', order: 4, arrivalTime: '08:00', departureTime: '08:10' },
            { stopId: 's6', order: 5, arrivalTime: '09:30', departureTime: '09:30' },
        ],
    },
    {
        id: 't12', routeId: 'r4', busId: 'b2', operatorId: 'u2',
        date: DAY_AFTER, departureTime: '19:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's1', order: 1, arrivalTime: '18:30', departureTime: '19:00' },
            { stopId: 's2', order: 2, arrivalTime: '20:30', departureTime: '20:45' },
            { stopId: 's3', order: 3, arrivalTime: '00:00', departureTime: '00:15' },
            { stopId: 's4', order: 4, arrivalTime: '05:00', departureTime: '05:00' },
        ],
    },
    // Route r5: Amritsar → Delhi GT Express
    {
        id: 't13', routeId: 'r5', busId: 'b1', operatorId: 'u2',
        date: TODAY, departureTime: '06:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's11', order: 1, arrivalTime: '05:30', departureTime: '06:00' },
            { stopId: 's12', order: 2, arrivalTime: '07:15', departureTime: '07:30' },
            { stopId: 's13', order: 3, arrivalTime: '08:45', departureTime: '09:00' },
            { stopId: 's3', order: 4, arrivalTime: '11:30', departureTime: '11:45' },
            { stopId: 's4', order: 5, arrivalTime: '16:00', departureTime: '16:00' },
        ],
    },
    {
        id: 't14', routeId: 'r5', busId: 'b3', operatorId: 'u3',
        date: TOMORROW, departureTime: '07:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's11', order: 1, arrivalTime: '06:30', departureTime: '07:00' },
            { stopId: 's12', order: 2, arrivalTime: '08:15', departureTime: '08:30' },
            { stopId: 's13', order: 3, arrivalTime: '09:45', departureTime: '10:00' },
            { stopId: 's3', order: 4, arrivalTime: '12:30', departureTime: '12:45' },
            { stopId: 's4', order: 5, arrivalTime: '17:00', departureTime: '17:00' },
        ],
    },
    // Route r6: Delhi → Rishikesh Devbhoomi
    {
        id: 't15', routeId: 'r6', busId: 'b2', operatorId: 'u2',
        date: TODAY, departureTime: '08:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '07:30', departureTime: '08:00' },
            { stopId: 's3', order: 2, arrivalTime: '13:00', departureTime: '13:15' },
            { stopId: 's14', order: 3, arrivalTime: '17:00', departureTime: '17:15' },
            { stopId: 's15', order: 4, arrivalTime: '18:30', departureTime: '18:45' },
            { stopId: 's16', order: 5, arrivalTime: '19:30', departureTime: '19:30' },
        ],
    },
    // Route r7: Delhi → Jaipur Pink City
    {
        id: 't16', routeId: 'r7', busId: 'b4', operatorId: 'u3',
        date: TODAY, departureTime: '09:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '08:30', departureTime: '09:00' },
            { stopId: 's17', order: 2, arrivalTime: '14:30', departureTime: '14:30' },
        ],
    },
    // Route r8: Chandigarh → Manali Hill Express
    {
        id: 't17', routeId: 'r8', busId: 'b1', operatorId: 'u2',
        date: TODAY, departureTime: '10:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's3', order: 1, arrivalTime: '09:30', departureTime: '10:00' },
            { stopId: 's18', order: 2, arrivalTime: '12:30', departureTime: '12:45' },
            { stopId: 's9', order: 3, arrivalTime: '14:45', departureTime: '15:00' },
            { stopId: 's8', order: 4, arrivalTime: '17:00', departureTime: '17:15' },
            { stopId: 's6', order: 5, arrivalTime: '18:30', departureTime: '18:30' },
        ],
    },
    // Route r9: Delhi → Chandigarh GT Road (via Karnal, Ambala) - Seed trips
    {
        id: 't18', routeId: 'r9', busId: 'hr4', operatorId: 'u8',
        date: TODAY, departureTime: '06:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '05:30', departureTime: '06:00' },  // Delhi
            { stopId: 's24', order: 2, arrivalTime: '06:45', departureTime: '06:50' }, // Sonipat
            { stopId: 's20', order: 3, arrivalTime: '07:30', departureTime: '07:35' }, // Panipat
            { stopId: 's21', order: 4, arrivalTime: '08:15', departureTime: '08:25' }, // Karnal
            { stopId: 's22', order: 5, arrivalTime: '09:00', departureTime: '09:05' }, // Kurukshetra
            { stopId: 's23', order: 6, arrivalTime: '09:45', departureTime: '09:55' }, // Ambala
            { stopId: 's3', order: 7, arrivalTime: '10:45', departureTime: '10:45' },  // Chandigarh
        ],
    },
    {
        id: 't19', routeId: 'r9', busId: 'hr2', operatorId: 'u7',
        date: TODAY, departureTime: '14:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '13:30', departureTime: '14:00' },  // Delhi
            { stopId: 's24', order: 2, arrivalTime: '14:45', departureTime: '14:50' }, // Sonipat
            { stopId: 's20', order: 3, arrivalTime: '15:30', departureTime: '15:35' }, // Panipat
            { stopId: 's21', order: 4, arrivalTime: '16:15', departureTime: '16:25' }, // Karnal
            { stopId: 's22', order: 5, arrivalTime: '17:00', departureTime: '17:05' }, // Kurukshetra
            { stopId: 's23', order: 6, arrivalTime: '17:45', departureTime: '17:55' }, // Ambala
            { stopId: 's3', order: 7, arrivalTime: '18:45', departureTime: '18:45' },  // Chandigarh
        ],
    },
    {
        id: 't20', routeId: 'r9', busId: 'hr3', operatorId: 'u8',
        date: TOMORROW, departureTime: '07:30', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's4', order: 1, arrivalTime: '07:00', departureTime: '07:30' },
            { stopId: 's24', order: 2, arrivalTime: '08:15', departureTime: '08:20' },
            { stopId: 's20', order: 3, arrivalTime: '09:00', departureTime: '09:05' },
            { stopId: 's21', order: 4, arrivalTime: '09:45', departureTime: '09:55' },
            { stopId: 's22', order: 5, arrivalTime: '10:30', departureTime: '10:35' },
            { stopId: 's23', order: 6, arrivalTime: '11:15', departureTime: '11:25' },
            { stopId: 's3', order: 7, arrivalTime: '12:15', departureTime: '12:15' },
        ],
    },
    // Route r10: Chandigarh → Delhi GT Road (via Ambala, Karnal)
    {
        id: 't21', routeId: 'r10', busId: 'hr4', operatorId: 'u8',
        date: TODAY, departureTime: '08:00', status: 'scheduled',
        tripStopTimes: [
            { stopId: 's3', order: 1, arrivalTime: '07:30', departureTime: '08:00' },  // Chandigarh
            { stopId: 's23', order: 2, arrivalTime: '08:50', departureTime: '09:00' }, // Ambala
            { stopId: 's22', order: 3, arrivalTime: '09:40', departureTime: '09:45' }, // Kurukshetra
            { stopId: 's21', order: 4, arrivalTime: '10:25', departureTime: '10:35' }, // Karnal
            { stopId: 's20', order: 5, arrivalTime: '11:15', departureTime: '11:20' }, // Panipat
            { stopId: 's24', order: 6, arrivalTime: '12:00', departureTime: '12:05' }, // Sonipat
            { stopId: 's4', order: 7, arrivalTime: '13:00', departureTime: '13:00' },  // Delhi
        ],
    },
    // ── High-Frequency Haryana Roadways GT Road Fleet (Every 1-2 hours) ──
    ...generateGTFleet(),
];

// Helper to generate full daily schedule of Haryana Roadways buses
function generateGTFleet() {
    const list = [];
    const dates = [
        { label: 'today', val: TODAY },
        { label: 'tomorrow', val: TOMORROW },
        { label: 'day_after', val: DAY_AFTER },
    ];

    const r9Schedules = [
        { h: 1, m: 30, bus: 'hr7', op: 'u8' },
        { h: 3, m: 45, bus: 'hr1', op: 'u7' },
        { h: 5, m: 15, bus: 'hr4', op: 'u8' },
        { h: 7, m: 0,  bus: 'hr2', op: 'u7' },
        { h: 8, m: 30, bus: 'hr3', op: 'u8' },
        { h: 9, m: 45, bus: 'hr5', op: 'u7' },
        { h: 11, m: 0, bus: 'hr6', op: 'u7' },
        { h: 12, m: 15, bus: 'hr1', op: 'u7' },
        { h: 13, m: 30, bus: 'hr4', op: 'u8' },
        { h: 15, m: 0, bus: 'hr8', op: 'u7' },
        { h: 16, m: 30, bus: 'hr2', op: 'u7' },
        { h: 17, m: 45, bus: 'hr3', op: 'u8' },
        { h: 19, m: 15, bus: 'hr6', op: 'u7' },
        { h: 20, m: 45, bus: 'hr7', op: 'u8' },
        { h: 22, m: 15, bus: 'hr2', op: 'u7' },
        { h: 23, m: 30, bus: 'hr1', op: 'u7' },
    ];

    const r10Schedules = [
        { h: 2, m: 0,  bus: 'hr8', op: 'u7' },
        { h: 4, m: 30, bus: 'hr2', op: 'u7' },
        { h: 6, m: 15, bus: 'hr4', op: 'u8' },
        { h: 7, m: 30, bus: 'hr1', op: 'u7' },
        { h: 9, m: 0,  bus: 'hr3', op: 'u8' },
        { h: 10, m: 30, bus: 'hr5', op: 'u7' },
        { h: 11, m: 45, bus: 'hr6', op: 'u7' },
        { h: 13, m: 15, bus: 'hr7', op: 'u8' },
        { h: 14, m: 45, bus: 'hr2', op: 'u7' },
        { h: 16, m: 15, bus: 'hr4', op: 'u8' },
        { h: 17, m: 30, bus: 'hr3', op: 'u8' },
        { h: 19, m: 0,  bus: 'hr6', op: 'u7' },
        { h: 20, m: 30, bus: 'hr1', op: 'u7' },
        { h: 22, m: 0,  bus: 'hr8', op: 'u7' },
        { h: 23, m: 15, bus: 'hr2', op: 'u7' },
    ];

    const pad = (n) => String(n).padStart(2, '0');
    const addMinutes = (h, m, mins) => {
        let total = h * 60 + m + mins;
        while (total < 0) total += 1440;
        const nh = Math.floor(total / 60) % 24;
        const nm = total % 60;
        return `${pad(nh)}:${pad(nm)}`;
    };

    dates.forEach(({ label, val: dateStr }) => {
        // Delhi -> Chandigarh (r9)
        r9Schedules.forEach((sc, idx) => {
            const dep0 = `${pad(sc.h)}:${pad(sc.m)}`;
            const arr0 = addMinutes(sc.h, sc.m, -30);
            list.push({
                id: `gt_r9_${label}_${idx + 1}`,
                routeId: 'r9',
                busId: sc.bus,
                operatorId: sc.op,
                date: dateStr,
                departureTime: dep0,
                status: 'scheduled',
                tripStopTimes: [
                    { stopId: 's4', order: 1, arrivalTime: arr0, departureTime: dep0 },  // Delhi
                    { stopId: 's24', order: 2, arrivalTime: addMinutes(sc.h, sc.m, 45), departureTime: addMinutes(sc.h, sc.m, 50) }, // Sonipat
                    { stopId: 's20', order: 3, arrivalTime: addMinutes(sc.h, sc.m, 90), departureTime: addMinutes(sc.h, sc.m, 95) }, // Panipat
                    { stopId: 's21', order: 4, arrivalTime: addMinutes(sc.h, sc.m, 135), departureTime: addMinutes(sc.h, sc.m, 145) }, // Karnal
                    { stopId: 's22', order: 5, arrivalTime: addMinutes(sc.h, sc.m, 180), departureTime: addMinutes(sc.h, sc.m, 185) }, // Kurukshetra
                    { stopId: 's23', order: 6, arrivalTime: addMinutes(sc.h, sc.m, 225), departureTime: addMinutes(sc.h, sc.m, 235) }, // Ambala
                    { stopId: 's3', order: 7, arrivalTime: addMinutes(sc.h, sc.m, 285), departureTime: addMinutes(sc.h, sc.m, 285) },  // Chandigarh
                ],
            });
        });

        // Chandigarh -> Delhi (r10)
        r10Schedules.forEach((sc, idx) => {
            const dep0 = `${pad(sc.h)}:${pad(sc.m)}`;
            const arr0 = addMinutes(sc.h, sc.m, -30);
            list.push({
                id: `gt_r10_${label}_${idx + 1}`,
                routeId: 'r10',
                busId: sc.bus,
                operatorId: sc.op,
                date: dateStr,
                departureTime: dep0,
                status: 'scheduled',
                tripStopTimes: [
                    { stopId: 's3', order: 1, arrivalTime: arr0, departureTime: dep0 },  // Chandigarh
                    { stopId: 's23', order: 2, arrivalTime: addMinutes(sc.h, sc.m, 50), departureTime: addMinutes(sc.h, sc.m, 60) }, // Ambala
                    { stopId: 's22', order: 3, arrivalTime: addMinutes(sc.h, sc.m, 100), departureTime: addMinutes(sc.h, sc.m, 105) }, // Kurukshetra
                    { stopId: 's21', order: 4, arrivalTime: addMinutes(sc.h, sc.m, 145), departureTime: addMinutes(sc.h, sc.m, 155) }, // Karnal
                    { stopId: 's20', order: 5, arrivalTime: addMinutes(sc.h, sc.m, 195), departureTime: addMinutes(sc.h, sc.m, 200) }, // Panipat
                    { stopId: 's24', order: 6, arrivalTime: addMinutes(sc.h, sc.m, 240), departureTime: addMinutes(sc.h, sc.m, 245) }, // Sonipat
                    { stopId: 's4', order: 7, arrivalTime: addMinutes(sc.h, sc.m, 290), departureTime: addMinutes(sc.h, sc.m, 290) },  // Delhi
                ],
            });
        });
    });

    return list;
}
// ── Fares ────────────────────────────────────
// Generate fares for every valid (from < to) pair on each route
function generateFares(routeId, maxOrder, baseFare) {
    const fares = [];
    for (let i = 1; i <= maxOrder; i++) {
        for (let j = i + 1; j <= maxOrder; j++) {
            let amount = baseFare * (j - i);
            // Consistency for common Delhi ↔ Chandigarh intercity segments
            if (routeId === 'r1' && i === 1 && j === 2) amount = 1000;
            if (routeId === 'r3' && i === 1 && j === 2) amount = 1000;
            if (routeId === 'r4' && i === 3 && j === 4) amount = 1000;
            fares.push({
                routeId,
                fromOrder: i,
                toOrder: j,
                amount,
            });
        }
    }
    return fares;
}

// Dedicated Segment-Wise Fares for Grand Trunk Corridor (Delhi ↔ Chandigarh via Karnal & Ambala)
function generateGTFares(routeId) {
    const fares = [];
    for (let i = 1; i <= 7; i++) {
        for (let j = i + 1; j <= 7; j++) {
            let amount = 0;
            // Full Route: Delhi to Chandigarh (orders 1 to 7) = ₹1000
            if (i === 1 && j === 7) {
                amount = 1000;
            }
            // Intermediate Segment: Karnal to Ambala (orders 4 to 6) = ₹200
            else if (i === 4 && j === 6) {
                amount = 200;
            }
            // Intermediate Segment: Karnal to Kurukshetra = ₹100
            else if (i === 4 && j === 5) {
                amount = 100;
            }
            // Intermediate Segment: Kurukshetra to Ambala = ₹100
            else if (i === 5 && j === 6) {
                amount = 100;
            }
            // Delhi to Karnal (orders 1 to 4) = ₹500
            else if (i === 1 && j === 4) {
                amount = 500;
            }
            // Karnal to Chandigarh (orders 4 to 7) = ₹500
            else if (i === 4 && j === 7) {
                amount = 500;
            }
            // Delhi to Panipat = ₹350
            else if (i === 1 && j === 3) {
                amount = 350;
            }
            // Panipat to Karnal = ₹150
            else if (i === 3 && j === 4) {
                amount = 150;
            }
            // Ambala to Chandigarh = ₹150
            else if (i === 6 && j === 7) {
                amount = 150;
            }
            else {
                // Proportional stage fare
                amount = Math.max(100, Math.round(((j - i) / 6) * 1000));
            }
            fares.push({ routeId, fromOrder: i, toOrder: j, amount });
        }
    }
    return fares;
}

export const fares = [
    ...generateFares('r1', 5, 350), // Delhi → Manali segments at ₹350/segment
    ...generateFares('r2', 5, 250), // Chandigarh → Dharamshala at ₹250/segment
    ...generateFares('r3', 3, 500), // Delhi → Shimla at ₹500/segment
    ...generateFares('r4', 4, 300), // Hamirpur → Delhi at ₹300/segment
    ...generateFares('r5', 5, 220), // Amritsar → Delhi at ₹220/segment
    ...generateFares('r6', 5, 280), // Delhi → Rishikesh at ₹280/segment
    ...generateFares('r7', 2, 450), // Delhi → Jaipur at ₹450
    ...generateFares('r8', 5, 260), // Chandigarh → Manali at ₹260/segment
    ...generateGTFares('r9'),       // Delhi → Chandigarh GT Road (Full = ₹1000, Karnal to Ambala = ₹200)
    ...generateGTFares('r10'),      // Chandigarh → Delhi GT Road (Full = ₹1000, Ambala to Karnal = ₹200)
];
// ══════════════════════════════════════════════
// MUTABLE COLLECTIONS (booking, payments, etc.)
// ══════════════════════════════════════════════
export const bookings = [
    {
        id: 'bk_demo_1',
        passengerId: 'u4', // Ankit Sharma
        tripId: 't18',     // Delhi → Chandigarh GT Road
        originStopId: 's21', // Karnal
        destStopId: 's23',   // Ambala
        originOrder: 4,
        destOrder: 6,
        seatIds: ['b1-seat1'],
        seats: [{ seatId: 'b1-seat1', seatNumber: '1', fare: 200 }],
        totalFare: 200,
        bookingRef: 'SAFAR-KR-AM-201',
        status: 'confirmed',
        createdAt: new Date(Date.now() - 3600000),
    },
    {
        id: 'bk_demo_2',
        passengerId: 'u5', // Priya Thakur
        tripId: 't18',     // Delhi → Chandigarh GT Road
        originStopId: 's4', // Delhi
        destStopId: 's3',   // Chandigarh
        originOrder: 1,
        destOrder: 7,
        seatIds: ['b1-seat3', 'b1-seat4'],
        seats: [
            { seatId: 'b1-seat3', seatNumber: '3', fare: 1000 },
            { seatId: 'b1-seat4', seatNumber: '4', fare: 1000 }
        ],
        totalFare: 2000,
        bookingRef: 'SAFAR-DL-CH-1000',
        status: 'confirmed',
        createdAt: new Date(Date.now() - 7200000),
    }
];
export const seatHolds = [];
export const payments = [
    {
        id: 'pay_demo_1',
        bookingId: 'bk_demo_1',
        amount: 350,
        method: 'upi',
        status: 'completed',
        idempotencyKey: 'idem_seed_1',
        createdAt: new Date(Date.now() - 3500000),
    },
    {
        id: 'pay_demo_2',
        bookingId: 'bk_demo_2',
        amount: 1100,
        method: 'card',
        status: 'completed',
        idempotencyKey: 'idem_seed_2',
        createdAt: new Date(Date.now() - 7100000),
    }
];
export const trackingSessions = [
    {
        id: 'ts_demo_1',
        tripId: 't3',
        userId: 'u4',
        status: 'live',
        startedAt: new Date(Date.now() - 1800000),
    }
];
export const locationReports = [
    {
        id: 'lr_demo_1',
        tripId: 't3',
        userId: 'u4',
        lat: 31.4685,
        lng: 76.2708,
        accuracy: 12,
        speed: 48,
        timestamp: new Date(),
        isValid: true,
    }
];
export const notifications = [];
// ══════════════════════════════════════════════
// LOOK-UP HELPERS
// ══════════════════════════════════════════════
export function findUserByEmail(email) {
    return users.find((u) => u.email === email);
}
export function findUserById(id) {
    return users.find((u) => u.id === id);
}
export function findStopById(id) {
    return stops.find((s) => s.id === id);
}
export function findRouteById(id) {
    return routes.find((r) => r.id === id);
}
export function findTripById(id) {
    return trips.find((t) => t.id === id);
}
export function findBusById(id) {
    return buses.find((b) => b.id === id);
}
export function findBookingById(id) {
    return bookings.find((b) => b.id === id);
}
export function findSeatsByBus(busId) {
    return seats.filter((s) => s.busId === busId);
}
export function findFare(routeId, fromOrder, toOrder) {
    return fares.find((f) => f.routeId === routeId && f.fromOrder === fromOrder && f.toOrder === toOrder);
}

// ──────────────────────────────────────────────
// Calculate segment fare with bus-type differentiation
// (Standard State Bus vs Semi-Sleeper vs HVAC Deluxe vs Volvo)
// ──────────────────────────────────────────────
export function calculateSegmentFare(routeId, fromOrder, toOrder, busType = 'standard') {
    const type = (busType || '').toLowerCase();

    // Check if this segment represents the core Delhi ↔ Chandigarh intercity corridor
    const isDelhiChdLeg = 
        (routeId === 'r1' && fromOrder === 1 && toOrder === 2) ||
        (routeId === 'r3' && fromOrder === 1 && toOrder === 2) ||
        (routeId === 'r4' && fromOrder === 3 && toOrder === 4) ||
        (routeId === 'r5' && fromOrder === 4 && toOrder === 5) ||
        (routeId === 'r6' && fromOrder === 1 && toOrder === 2);

    if (isDelhiChdLeg) {
        if (type.includes('volvo')) return 1000;
        if (type.includes('ac') || type.includes('deluxe') || type.includes('hvac')) return 750;
        if (type.includes('semi-sleeper') || type.includes('semi_sleeper')) return 620;
        return 450;
    }
    
    // Dedicated stage fares for GT Road (Delhi ↔ Chandigarh corridor: r9 and r10)
    if (routeId === 'r9' || routeId === 'r10') {
        const isFull = (fromOrder === 1 && toOrder === 7);
        const isKarnalAmbala = (fromOrder === 4 && toOrder === 6) || (fromOrder === 2 && toOrder === 4 && routeId === 'r10');
        const isDelhiKarnal = (fromOrder === 1 && toOrder === 4) || (fromOrder === 4 && toOrder === 7 && routeId === 'r10');
        const isKarnalChd = (fromOrder === 4 && toOrder === 7) || (fromOrder === 1 && toOrder === 4 && routeId === 'r10');
        const isSingleStage = (toOrder - fromOrder === 1);
        
        if (type.includes('volvo')) {
            // Volvo Luxury Class (Full Route = ₹1000, Karnal to Ambala = ₹200)
            if (isFull) return 1000;
            if (isKarnalAmbala) return 200;
            if (isDelhiKarnal || isKarnalChd) return 500;
            if (isSingleStage) return 100;
            return Math.min(1000, Math.round(((toOrder - fromOrder) / 6) * 1000));
        } else if (type.includes('ac') || type.includes('deluxe') || type.includes('hvac')) {
            // HVAC Deluxe State Bus (Full Route = ₹750, Karnal to Ambala = ₹150)
            if (isFull) return 750;
            if (isKarnalAmbala) return 150;
            if (isDelhiKarnal || isKarnalChd) return 380;
            if (isSingleStage) return 80;
            return Math.min(750, Math.round(((toOrder - fromOrder) / 6) * 750));
        } else if (type.includes('semi-sleeper') || type.includes('semi_sleeper')) {
            // Semi-Sleeper State Bus (Full Route = ₹620, Karnal to Ambala = ₹130)
            if (isFull) return 620;
            if (isKarnalAmbala) return 130;
            if (isDelhiKarnal || isKarnalChd) return 310;
            if (isSingleStage) return 70;
            return Math.min(620, Math.round(((toOrder - fromOrder) / 6) * 620));
        } else {
            // Standard / Superfast State Transport Bus (Full Route = ₹450, Karnal to Ambala = ₹100)
            if (isFull) return 450;
            if (isKarnalAmbala) return 100;
            if (isDelhiKarnal || isKarnalChd) return 230;
            if (isSingleStage) return 50;
            return Math.min(450, Math.round(((toOrder - fromOrder) / 6) * 450));
        }
    }
    
    // For all other routes across North India (e.g. r1 to r8):
    const baseEntry = findFare(routeId, fromOrder, toOrder);
    const baseAmt = baseEntry?.amount || Math.max(150, (toOrder - fromOrder) * 250);
    
    if (type.includes('volvo')) {
        return Math.round(baseAmt * 1.0);
    } else if (type.includes('ac') || type.includes('deluxe') || type.includes('hvac')) {
        return Math.round(baseAmt * 0.75);
    } else if (type.includes('semi-sleeper') || type.includes('semi_sleeper')) {
        return Math.round(baseAmt * 0.65);
    } else {
        // Standard State Bus
        return Math.round(baseAmt * 0.48);
    }
}
