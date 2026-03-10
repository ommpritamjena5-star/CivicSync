# CivicSync - Smart Civic Complaint & Resolution Platform

## Table of Contents
1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Key Features](#key-features)
4. [Project Structure](#project-structure)
5. [Getting Started](#getting-started)
6. [User Guide](#user-guide)
7. [API Reference](#api-reference)
8. [Real-Time Synchronization](#real-time-synchronization)
9. [Development & Troubleshooting](#development--troubleshooting)

## 1. Overview
**CivicSync** is a professional, high-end civic technology platform designed to bridge the gap between citizens and government departments. It streamlines the process of registering, routing, and resolving public grievances through a modern, responsive interface.

## 2. Tech Stack
### Frontend
- **React 18** + **TypeScript**
- **Vite** (Build Tool)
- **Framer Motion** (Premium Animations)
- **Lucide React** (Modern Iconography)
- **Recharts** (Data Visualization)
- **CSS3** (Custom Modern Layouts)

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose** (Database)
- **Server-Sent Events (SSE)** (Real-time updates)
- **Dotenv** (Environment Management)

## 3. Key Features
- **Smart Registration**: Report civic issues with auto-location detection and multimedia (Image/PDF) evidence support.
- **Intelligent Routing**: Automated department assignment based on complaint category.
- **Real-Time Dashboards**: Instant updates for admins and departments without page refreshes using SSE.
- **Master Admin Console**: Global view of all complaints with interactive resolution analytics.
- **Departmental Portals**: Dedicated workspaces for departments like 'Power Board', 'Water Board', etc.
- **End-to-End Tracking**: Citizens can track the status of their complaints using unique IDs.
- **Email Notifications**: Integrated email confirmation for registered complaints (EmailJS).

## 4. Project Structure
```
civicsync/
├── backend/
│   ├── models/           # Mongoose schemas
│   ├── server.js         # Core API & SSE Hub
│   ├── seed_data.js      # Dummy data generator
│   └── .env              # Configuration
├── src/
│   ├── components/       # Shared UI components
│   ├── pages/            # Dashboard & Form views
│   ├── store/            # Auth & API services
│   └── App.tsx           # Route configuration
├── public/               # Static assets (Logos)
└── README.md             # This documentation
```

## 5. Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Running on `localhost:27017`)

### Installation

1. **Install Dependencies** (Root & Backend)
   ```bash
   npm install
   cd backend && npm install
   ```

2. **Database Setup**
   Ensure MongoDB is running. The app uses `civicsync_db` by default.

3. **Start the Application**
   - **Start Backend**: `cd backend && node server.js`
   - **Start Frontend**: `npm run dev` (from root)

4. **Seed Dummy Data** (Optional)
   To populate the dashboard with test data:
   ```bash
   cd backend && node seed_data.js
   ```

## 6. User Guide

### For Citizens
1. **Report Issue**: Navigate to "Register Complaint". Fill in your details. Optional: Attach a photo or use GPS location.
2. **Confirmation**: You will receive a unique ID (e.g., `TRS-2026-001`).
3. **Track Status**: Use the "Track Complaint" page with your ID to see live updates.

### For Master Admin
1. **Login**: Use the Admin Login with PIN `1122`.
2. **Monitor**: View global statistics, pending counts, and resolution graphs.
3. **Control**: Filter all complaints by department, status, or search for citizens.

### For Department Admin
1. **Login**: Select your department and use the secure PIN.
   - *Example PINS*: Water Board (1010), Power Board (2020), etc.
2. **Resolve**: View only complaints assigned to your department. Click "Mark as Resolved" once the field work is done.

## 7. API Reference
- `GET /api/complaints`: Fetch all complaints (supports `?category=x`)
- `POST /api/complaints`: Register a new complaint.
- `PATCH /api/complaints/status`: Update multiple records.
- `GET /api/stats`: Real-time statistics aggregation.
- `GET /api/events`: SSE endpoint for real-time dashboard pushing.

## 8. Real-Time Synchronization
Unlike traditional polling, CivicSync uses **Server-Sent Events (SSE)**. 
- When a citizen hits "Submit", the backend broadcasts a `NEW_COMPLAINT` event.
- Connected dashboards receive this event and refresh instantly without any user interaction.

## 9. Development & Troubleshooting
- **Blank Page?**: Ensure the backend is running. The frontend has safety checks, but it needs an active API to populate data.
- **Persistence**: CivicSync uses MongoDB. If you shut down the app, your data is permanently saved and will reappear upon restart.
- **Logo Changes**: The logo is located at `/public/logo.png`. Typography is handled in `Navbar.tsx`.

---
*© 2026 CivicSync Initiative. A professional solution for smarter cities.*
