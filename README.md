# 🏙️ CivicSync

**CivicSync** is a unified, real-time civic grievance and community management platform. Its central mission is to digitize and radically accelerate the way citizens report local infrastructure issues—and the way municipal departments prioritize and resolve them.

---

## 🎯 Main Purpose & Problem Solved
Historically, reporting a civic issue (like a burst water pipe, a shattered streetlamp, or irregular sanitation pickup) meant navigating fragmented municipal phone lines, filling out physical paperwork, and staring into a black box with zero visibility on progress.

**CivicSync solves this by creating a totally transparent, interconnected digital ecosystem.**
- **For Citizens:** It provides a frictionless portal to instantly file a categorized complaint from their phone or computer, alongside live progress tracking. 
- **For Municipal Departments:** It injects order into chaos by automatically sorting complaints into department-specific digital dashboards (e.g., Water Board, Public Works, Local Police), turning messy backlogs into organized, actionable queues.
- **For the Master Administrator:** It provides a macro-level, city-wide command console to oversee every single complaint, ensuring localized accountability and enforcing strict deadlines.

---

## 🚨 The Emergency SOS Feature
The SOS feature is a critical safety protocol embedded directly into the citizen's authenticated portal. 
If a user is in sudden distress or spots a highly dangerous civic hazard, they can click the floating red SOS button on any screen.

**How it works:**
1. The system immediately taps into the browser's HTML5 Geolocation API, forcing `High Accuracy` mode to capture exact longitude and latitude coordinates in real-time.
2. It bundles these coordinates into an interactive Google Maps hyperlink and automatically dispatches a high-priority, branded email alert to the citizen's pre-registered Emergency Contact.
3. This guarantees immediate offline awareness without the citizen needing to dial a phone or explain their location during a crisis.

---

## ⏱️ The 24-48 Hour Overdue Escalation Protocol
To prevent municipal stagnation, CivicSync features a rigid **Escalation Protocol** for complaints that are ignored or remain unresolved past their 24-48 hour window in a standard department queue.

**How the protocol works:**
1. The Master Administrator monitors the central database for aging "Pending" or "In Progress" complaints.
2. If a local department (e.g., *Sanitation*) fails to resolve it in time, the Admin selects the complaint and clicks **Dispatch to Higher Authority**.
3. **The Interception:** The backend system immediately strips the complaint from the standard local department queue, forcibly updates its status to `Escalated`, and prepends its assignment label to `Higher Authority - Sanitation`.
4. **The Notification:** The citizen instantly receives an automated apology and notification email explaining that their ticket has bypassed the local queue and is now under the direct supervision of the administrative oversight committee.
5. **The Resolution Room:** The complaint appears inside a highly restricted, heavily-monitored secondary dashboard accessible only via a dedicated password , ensuring maximum accountability.

---

## 🤖 CivicBot (Smart AI Assistant)
CivicSync features a persistent, floating chat assistant engineered to provide instant data retrieval without requiring the user to manually sift through tables or navigate distinct portals. 

**Comprehensive Chatbot Features:**
1. **Contextual Role Authentication:** The bot intelligently parses the user's active session token. It knows whether the user is an unregistered guest, an authenticated Citizen, a localized Department Official, or the Master Administrator, and exclusively tailors its data and vocabulary to that specific role.
2. **Instant Ticket Extraction (Citizens):** Without leaving their current page, a citizen can simply type their assigned Complaint Track ID (e.g., `TRS-2026-004`) directly into the chat window. CivicBot silently queries the database and instantly echoes back the real-time status, the exact Department handling it, and the complaint description.
3. **Live Statistical Audits (Admins/Departments):** By typing the command `"summary"` or `"stats"`, the chatbot detects the administrator's department sector and executes a restricted mathematical audit. It calculates the total volume of `Pending`, `In Progress`, `Escalated`, and `Resolved` complaints exclusively assigned to their jurisdiction and returns a formatted statistical breakdown right in the chat window.
4. **Intelligent Keyword Parsing & Routing:** CivicBot handles conversational prompts intelligently. If a user asks "how do I file a complaint?", it provides step-by-step instructions. If a user types "emergency" or "help me", the bot immediately interrupts standard flow and provides bolded instructions directing the citizen to the high-priority, globally accessible Red SOS Button to ensure safety.
5. **Persistence & Disruption-Free UI:** Because CivicBot is a floating UI component, manipulating data inside the chatbot has absolutely zero impact on the primary dashboard behind it. It never forces a page reload, preserving the user's current scrolling position and workflow.

---

## 📊 Live Data Analytics & Graphing
CivicSync is equipped with an integrated real-time analytics engine to help departments and city planners instantly measure municipal efficiency.

- **Master Administrator Metrics:** The global command console renders a massive visual representation of city-wide metrics. It automatically graphs all historical reports across all categories to identify which sectors (e.g., Water Supply vs Sanitation) are generating the highest volume of civic grievances.
- **Department Localized Analytics:** When a localized department (e.g., *Public Works*) accesses their portal, the system generates targeted mathematical graphs reflecting their explicit ticket throughput. It displays the direct volume ratio of Pending, In Progress, Escalated, and Resolved tickets.
- **Dynamic Re-rendering (Recharts):** Because these SVGs are heavily intertwined with our Server-Sent Events (SSE) pipeline, the moment a complaint's status shifts anywhere in the database, the affected Bar Charts morph and dynamically re-render the new data live on screen without requiring a page refresh.

---

## 💻 Technology Stack & Architecture

The architecture of CivicSync is split into two primary layers: a highly reactive client interface (**Frontend**) and a persistent, real-time data API (**Backend**).

### 🎨 Frontend (Client Interface)
The frontend is responsible for delivering the buttery-smooth, "glassmorphism" aesthetic and orchestrating instant UI updates without forcing the user's browser to reload.

- **React.js + Vite:** The core UI framework and build tool. Vite compiles the code lightning fast, while React handles component rendering and local state management (like tracking what the user types into a form).
- **TypeScript:** The strict programming language that catches bugs *before* the code runs. It ensures that whenever a complaint object is passed between components, it guarantees exactly what data it contains (like an ID, a Citizen Name, and a strictly enforced Status).
- **Framer Motion:** The animation engine. It powers the smooth page transitions, fading alerts, and the interactive hover-glows on the dashboard cards, making the application feel premium and responsive.
- **Recharts:** A composable charting library built on React components. It takes the raw complaint statistics from the backend and visually renders them into the dynamic SVG bar charts on the admin dashboards so users can digest metrics at a glance.
- **Lucide React:** Supplies the clean, scalable vector icons (like the crowns, shields, and checkboxes) used throughout the navigation.
- **Pure CSS3:** All of the advanced styling—including the frosted glass ("glassmorphism") effects, translucent backgrounds, and responsive flexbox grids—is written natively in CSS, bypassing heavy external UI libraries for maximum speed.
- **HTML5 Geolocation API:** Securely pings the device's GPS hardware to capture live location data when the SOS button is pressed.

### ⚙️ Backend (Server, Real-time Engine, & Database)
The backend is responsible for permanently storing user data, managing security, dispatching emails, and broadcasting live updates across the entire system.

- **Node.js + Express.js:** The underlying web server. It handles incoming HTTP requests from the React frontend (like "Create Complaint", "Get Stats", or "Login"), routes them to the correct database logic, and returns the requested JSON data seamlessly.
- **MongoDB + Mongoose:** 
  - **MongoDB** is the NoSQL document database perfectly suited for saving unstructured text data like citizen complaints.
  - **Mongoose** is the strict Object Data Modeling (ODM) library. It enforces rules on the database (e.g., rejecting a save if a complaint's status isn't exactly `Pending`, `In Progress`, `Escalated`, or `Resolved`).
- **Nodemailer:** The automated SMTP email engine. Whenever a user registers, triggers an SOS, or has a complaint escalated, Nodemailer builds a beautifully branded HTML envelope (using inline CID image attachments for the CivicSync logo) and dispatches it directly to their inbox via Google's Gmail API.
- **Server-Sent Events (SSE):** A persistent, one-way HTTP connection between the Express server and the React frontend. The very millisecond a complaint status is changed in the database, the server fires an SSE signal to every single connected dashboard, telling React to instantly refresh the table—achieving true live-synchronization across all active users.
- **CORS & Dotenv:** Security middleware. `CORS` ensures only the official CivicSync frontend is allowed to talk to the API. `Dotenv` hides sensitive credentials (like the Gmail password and MongoDB connection strings) from the public codebase.

---

## 🚀 Installation & Local Setup

If you are cloning this repository, you will need to set up both the **Frontend** and **Backend** environments locally.

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/civicsync.git
cd civicsync
```

### 2. Backend Setup
The backend requires a local instance of MongoDB running on port `27017`.
```bash
cd backend
npm install

# Set up your environment variables
cp .env.example .env
```
Open the newly created `backend/.env` file and insert your Gmail App Password to enable the automated NodeMailer dispatch system. Once configured, start the server:
```bash
npm start
# Server will boot on http://localhost:5001
```

### 3. Frontend Setup
Open a new terminal window to configure the React client.
```bash
# Return to the root folder
cd ..
npm install

# Set up your environment variables
cp .env.example .env
```
Open the newly created `.env` file in the root directory and configure the custom PIN codes you wish to use to lock down the Admin and Department dashboards.

Finally, boot up the frontend:
```bash
npm run dev
# The CivicSync UI will automatically open in your browser
```
