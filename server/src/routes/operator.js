// ──────────────────────────────────────────────
// SAFAR — Dedicated Bus Operator Portal Routes
// Allows State Transport Undertakings (Haryana Roadways, PRTC, HRTC, etc.)
// to register buses, configure intermediate stop times, driver & conductor details.
// Role-based Access Control (RBAC): Operator & Admin Only
// ──────────────────────────────────────────────
import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { 
    buses, 
    trips, 
    routes, 
    stops, 
    seats, 
    generateSeats, 
    findBusById, 
    findRouteById, 
    findTripById, 
    findStopById 
} from '../models/store.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Standard State Corporations
const STATE_CORPORATIONS = [
    { id: 'haryana_roadways', name: 'Haryana Roadways', state: 'Haryana', tag: 'State Carrier' },
    { id: 'prtc', name: 'PRTC (PEPSU / Punjab Roadways)', state: 'Punjab', tag: 'State Carrier' },
    { id: 'hrtc', name: 'HRTC (Himachal Road Transport)', state: 'Himachal Pradesh', tag: 'Hill Specialist' },
    { id: 'ctu', name: 'CTU (Chandigarh Transport Undertaking)', state: 'Chandigarh UT', tag: 'Intercity Urban' },
    { id: 'utc', name: 'UTC (Uttarakhand Transport Corp)', state: 'Uttarakhand', tag: 'State Carrier' },
    { id: 'rsrtc', name: 'RSRTC (Rajasthan State Roadways)', state: 'Rajasthan', tag: 'State Carrier' },
    { id: 'private_luxury', name: 'Private Intercity Volvo Express', state: 'Interstate', tag: 'Private Fleet' },
];

const BUS_TYPES = [
    { id: 'Standard 2x2', name: 'Standard 2x2 Ordinary / Express', defaultSeats: 40, category: 'standard' },
    { id: 'Superfast', name: 'Superfast Non-Stop / Fast Passenger', defaultSeats: 40, category: 'superfast' },
    { id: 'HVAC Deluxe AC', name: 'HVAC Deluxe Air-Conditioned (2x2)', defaultSeats: 36, category: 'ac' },
    { id: 'Volvo', name: 'Saarthi Multi-Axle Volvo Luxury (2x2)', defaultSeats: 34, category: 'volvo' },
    { id: 'Semi-Sleeper', name: 'Semi-Sleeper Reclining Express', defaultSeats: 36, category: 'semi-sleeper' },
];

const STANDARD_AMENITIES = [
    'Air Conditioning',
    'Charging Ports',
    'High-Speed WiFi',
    'CCTV Surveillance',
    'Emergency Alarm / Panic Button',
    'Hydraulic Low-Floor Wheelchair Ramp',
    'Luggage Rack',
    'Reading Lights',
    'Water Bottle & Blanket',
    'Fire Extinguisher & First-Aid Box',
];

// ── GET /api/operator/metadata ─────────────────
// Returns reference data for building the operator bus insertion form
router.get('/metadata', authenticate, authorize('operator', 'admin'), (_req, res) => {
    res.json({
        corporations: STATE_CORPORATIONS,
        busTypes: BUS_TYPES,
        amenitiesList: STANDARD_AMENITIES,
        routes: routes.map((r) => ({
            id: r.id,
            name: r.name,
            stops: r.stops.map((rs) => ({
                order: rs.order,
                stopId: rs.stopId,
                stop: findStopById(rs.stopId),
                boardingAllowed: rs.boardingAllowed,
                dropOffAllowed: rs.dropOffAllowed,
            })),
        })),
        stops: stops.map((s) => ({
            id: s.id,
            name: s.name,
            city: s.city,
            state: s.state,
            lat: s.lat,
            lng: s.lng,
        })),
    });
});

// ── GET /api/operator/my-buses ─────────────────
// Returns buses and scheduled trips for the current operator
router.get('/my-buses', authenticate, authorize('operator', 'admin'), (req, res) => {
    const isMasterAdmin = req.user.role === 'admin';
    const operatorId = req.user.id;

    // Filter trips belonging to this operator (or all for admin)
    const operatorTrips = trips
        .filter((t) => isMasterAdmin || t.operatorId === operatorId)
        .map((t) => {
            const bus = findBusById(t.busId);
            const route = findRouteById(t.routeId);
            return {
                ...t,
                bus,
                route,
                tripStopTimes: t.tripStopTimes.map((tst) => ({
                    ...tst,
                    stop: findStopById(tst.stopId),
                })),
            };
        });

    res.json({
        total: operatorTrips.length,
        trips: operatorTrips,
    });
});

// ── POST /api/operator/bus-service ─────────────
// Inserts a brand new bus, assigns route with intermediate stop arrival/departure times,
// driver & conductor crew details, generates seats, and publishes to the live schedule.
router.post('/bus-service', authenticate, authorize('operator', 'admin'), (req, res) => {
    try {
        const {
            stateCorporation,
            busType,
            busNumber,
            busName,
            totalSeats = 40,
            amenities = [],
            driverName,
            driverPhone,
            conductorName,
            conductorPhone,
            routeId,
            newRouteName,
            date,
            departureTime,
            stopsSchedule = [],
            accessibility = {},
        } = req.body;

        // Validation
        if (!stateCorporation || !busType || !busNumber || !driverName || !conductorName || !date || !departureTime) {
            res.status(400).json({ 
                error: 'Please fill all mandatory fields: state corporation, bus type, bus number, driver name, conductor name, date, and departure time.' 
            });
            return;
        }

        if (!stopsSchedule || stopsSchedule.length < 2) {
            res.status(400).json({ 
                error: 'A bus service must have at least 2 stops (origin and destination) with scheduled arrival & departure times.' 
            });
            return;
        }

        // 1. Determine or Create Route
        let targetRouteId = routeId;
        if (!targetRouteId || targetRouteId === 'new_custom_route') {
            const routeUid = `custom_r_${Date.now()}`;
            const firstStop = findStopById(stopsSchedule[0].stopId);
            const lastStop = findStopById(stopsSchedule[stopsSchedule.length - 1].stopId);
            const generatedRouteName = newRouteName || `${firstStop?.city || 'Origin'} ↔ ${lastStop?.city || 'Destination'} Express Corridor`;

            const newRoute = {
                id: routeUid,
                name: generatedRouteName,
                stops: stopsSchedule.map((st, idx) => ({
                    stopId: st.stopId,
                    order: idx + 1,
                    boardingAllowed: idx < stopsSchedule.length - 1,
                    dropOffAllowed: idx > 0,
                })),
            };
            routes.push(newRoute);
            targetRouteId = routeUid;
        }

        // 2. Create the Bus in Fleet
        const busUid = `bus_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const formattedBusName = busName || `${stateCorporation} (${busNumber})`;
        const seatType = busType.toLowerCase().includes('semi-sleeper') ? 'semi_sleeper' : 'seater';

        const isVolvoOrAC = busType.toLowerCase().includes('volvo') || busType.toLowerCase().includes('ac') || busType.toLowerCase().includes('deluxe');

        const newBus = {
            id: busUid,
            operatorId: req.user.id,
            name: formattedBusName,
            type: busType,
            stateCorporation,
            busNumber: busNumber.toUpperCase().trim(),
            totalSeats: Number(totalSeats) || 40,
            seatLayout: '2x2',
            amenities: amenities.length > 0 ? amenities : ['Charging', 'Luggage Rack', 'Emergency Alarm'],
            driver: {
                name: driverName.trim(),
                phone: driverPhone ? driverPhone.trim() : '9800000000',
            },
            conductor: {
                name: conductorName.trim(),
                phone: conductorPhone ? conductorPhone.trim() : '9800000001',
            },
            accessibility: {
                wheelchairAccessible: accessibility.wheelchairAccessible !== undefined ? accessibility.wheelchairAccessible : isVolvoOrAC,
                lowFloorRamp: accessibility.lowFloorRamp !== undefined ? accessibility.lowFloorRamp : isVolvoOrAC,
                prioritySeats: 4,
                audioVisualDisplay: accessibility.audioVisualDisplay !== undefined ? accessibility.audioVisualDisplay : isVolvoOrAC,
                assistanceAvailable: true,
                wheelchairSpaces: isVolvoOrAC ? 2 : 0,
            },
        };
        buses.push(newBus);

        // 3. Generate individual physical seats for inventory management
        const generatedBusSeats = generateSeats(busUid, newBus.totalSeats, seatType);
        seats.push(...generatedBusSeats);

        // 4. Create the Scheduled Trip with Intermediate Stop Times
        const tripUid = `trip_op_${Date.now()}`;
        const newTrip = {
            id: tripUid,
            routeId: targetRouteId,
            busId: busUid,
            operatorId: req.user.id,
            date,
            departureTime,
            status: 'scheduled',
            driver: newBus.driver,
            conductor: newBus.conductor,
            tripStopTimes: stopsSchedule.map((st, idx) => ({
                stopId: st.stopId,
                order: idx + 1,
                arrivalTime: st.arrivalTime || departureTime,
                departureTime: st.departureTime || departureTime,
            })),
        };
        trips.push(newTrip);

        res.status(201).json({
            success: true,
            message: `Bus service ${newBus.name} (${newBus.busNumber}) successfully registered and scheduled on ${date}.`,
            tripId: tripUid,
            busId: busUid,
            trip: {
                ...newTrip,
                bus: newBus,
                route: findRouteById(targetRouteId),
            },
        });
    } catch (err) {
        console.error('Operator service registration error:', err);
        res.status(500).json({ error: 'Server error while registering bus service: ' + err.message });
    }
});

// ── DELETE /api/operator/trips/:id ─────────────
// Allows operator or admin to remove a scheduled trip
router.delete('/trips/:id', authenticate, authorize('operator', 'admin'), (req, res) => {
    const isMasterAdmin = req.user.role === 'admin';
    const idx = trips.findIndex((t) => t.id === req.params.id && (isMasterAdmin || t.operatorId === req.user.id));
    if (idx === -1) {
        res.status(404).json({ error: 'Trip not found or unauthorized to delete.' });
        return;
    }
    const deletedTrip = trips.splice(idx, 1)[0];
    res.json({ success: true, message: 'Scheduled trip successfully canceled and removed from active roster.', tripId: deletedTrip.id });
});

export default router;
