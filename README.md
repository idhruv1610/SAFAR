# 🚌 SAFAR - AI Powered Bus Tracking & Smart Booking System

> Chitkara University CSE Capstone Project  
> **Supervisor:** Dr. Rajat Takkar  
> **Team Members:** Dhruv (2310991367), Sukrant (2310991423), Maneet (2310991396), Devansh (2310990407)

---

## 🌟 Executive Summary

**SAFAR** is a modern, unified web platform engineered in **pure React.js and Node.js** solving three fundamental problems in Indian bus passenger logistics:

1. **Intermediate Stop Search**: Any intermediate boarding or dropping station on a corridor (e.g., *Una → Chandigarh* on a *Delhi → Dharamshala* line) is automatically searchable with correct scheduled timing and stage fares.
2. **Segment-Based Seat Inventory $[i, j)$**: Mathematical interval-based seat management allowing seat reuse. When a passenger books a seat between stops $i$ and $j$, that seat remains available and re-sellable for subsequent non-overlapping legs $[j, k)$ on the exact same trip.
3. **Community-Powered Live GPS Tracking**: Passengers with confirmed bookings share real-time GPS locations validated against corridor boundaries, freshness limits, and speed filters, computing dynamic ETAs for upcoming stations.

---

## 🛠️ Technology Stack (100% Pure JavaScript)

| Tier | Technology | Description |
|---|---|---|
| **Frontend** | **React.js (JSX)** + Tailwind CSS + Lucide Icons + Vite | Warm, modern, professional UI matching transport themes |
| **Backend** | **Node.js + Express.js** (ES Modules) | High-performance RESTful APIs & WebSocket handling |
| **Real-Time** | **Socket.IO** | Bi-directional streaming for GPS pings and bus movement |
| **Authentication**| **JWT + bcryptjs + RBAC** | Passenger, Operator, and Admin roles |
| **State Storage** | **In-Memory Store** (PostgreSQL-compatible schema) | Zero external database dependencies required for evaluation |

---

## 🚀 How to Run the Project

### 1. Start the Backend Server (Port 5000)

```bash
cd server
npm start
```

*Runs on `http://localhost:5000` with pre-seeded North India routes (Delhi, Chandigarh, Una, Hamirpur, Shimla, Manali, Dharamshala).*

### 2. Start the React.js Frontend (Port 5173)

In a second terminal window:

```bash
cd client
npm run dev
```

*Open your browser at `http://localhost:5173`.*

---

## 🔑 Demo Login Credentials

All seed accounts use the default password: **`password123`**

| Role | Email | Password | Features Accessible |
|---|---|---|---|
| **Admin** | `admin@safar.in` | `password123` | Route management, fleet monitor, analytics, all bookings |
| **Operator** | `rajesh@hrtc.in` | `password123` | HRTC fleet overview, seat occupancy, trip dispatch |
| **Operator** | `sunita@volvo.in` | `password123` | Northern Volvo luxury fleet scheduling |
| **Passenger** | `ankit@gmail.com` | `password123` | Pre-seeded booking (Chandigarh → Hamirpur), live tracking contributor |
| **Passenger** | `priya@gmail.com` | `password123` | Pre-seeded booking (Delhi → Chandigarh), ticket download |
| **Passenger** | `mohit@gmail.com` | `password123` | Booking workflow, simulated UPI payment, e-ticket |

---

## 💡 Key Innovations & Evaluation Highlights

- **Visual Seat Map with Segment Availability**: Live visual layout of 2x2 and 2x1 sleeper/semi-sleeper decks with color-coded booked/available states per queried journey segment.
- **Simulated GPS Corridor Generator**: Live Tracking page includes an automated demo simulator moving a bus from Una to Chandigarh with speed, bearing, and ETA updates every 3 seconds.
- **Warm Color Palette**: Professional UI engineered using Amber, Orange, and Terracotta styling matching state transport and travel aesthetics.
