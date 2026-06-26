# Emergency Blood Donor Finder — "LifeStream"

LifeStream is a complete full-stack web application designed to help patients find nearby blood donors during medical emergencies. It enables registration of donors and recipients, automated matching queries, distance computations via geolocation, and email notification simulations.

---

## Technical Stack
- **Frontend**: Responsive HTML5, Custom CSS3, ES6 JavaScript, Bootstrap 5, FontAwesome 6 icons.
- **Backend**: Node.js, Express.js.
- **Security**: Password hashing with `bcryptjs`, session security via JWT (`jsonwebtoken`).
- **Database**: Dual-mode support.
  - **MySQL** (Default production database).
  - **SQLite** (Auto-fallback local database for zero-config testing).

---

## Features
- **User Authentication**: Register/Login endpoints with secure JWT sessions stored client-side.
- **Donor Registry Profile**: Includes age limits (18–60), blood group, contact phone, city, coordinate geolocation, availability toggle, and last donation tracking.
- **Nearby Search (Haversine Formula)**: Finds donors within a user-defined radius (km) relative to GPS or city centers, sorting closest-first.
- **Blood Request Alerts**: Recipient posts requirements which automatically dispatches simulated emails to matching donors.
- **Direct Emergency Alerts**: Recipient triggers alert on individual donors from their profiles.
- **Admin Verification Console**: Admins approve/reject profiles, delete accounts, view search history analytics, and inspect notification email queues.
- **Zero-Config Run**: Automatically falls back to SQLite and seeds **100 realistic donor records** across cities if MySQL is not configured.

---

## Folder Structure
```
emergency-blood-donor-finder/
├── README.md                   <- Complete project documentation
├── schema.sql                  <- MySQL schema tables & 100 donor records
├── backend/
│   ├── package.json
│   ├── server.js               <- Server bootstrapper & Static hosts
│   ├── blood_donor.sqlite      <- Local SQLite DB (Generated on start)
│   ├── config/
│   │   └── db.js               <- Dual MySQL/SQLite connection adapter
│   ├── middleware/
│   │   └── authMiddleware.js   <- JWT guard validator
│   ├── controllers/
│   │   ├── authController.js   <- Registrations & logins
│   │   ├── donorController.js  <- Profiles & search filters
│   │   ├── requestController.js<- Requests matching & alert logs
│   │   └── adminController.js  <- Stats calculations & validations
│   └── routes/
│       ├── authRoutes.js
│       ├── donorRoutes.js
│       ├── requestRoutes.js
│       └── adminRoutes.js
└── frontend/
    ├── index.html              <- 1. Home Landing Page
    ├── login.html              <- 2. Unified Login Page
    ├── register-donor.html     <- 3. Donor Registration Form
    ├── register-recipient.html <- 4. Recipient Registration Form
    ├── dashboard.html          <- 5. Portal Dashboard (Donor/Recipient)
    ├── search.html             <- 6. Advanced Donor Search & GPS Radius
    ├── request.html            <- 7. Create Emergency Blood Request Form
    ├── donor-details.html      <- 8. Detailed Donor Profile & Map link
    ├── admin.html              <- 9. Admin Verification Portal
    ├── contact.html            <- 10. Helpline Contacts & Feedback
    ├── css/
    │   └── styles.css          <- Glassmorphism visual rules
    └── js/
        ├── config.js           <- API endpoint resolver
        ├── auth.js             <- JWT checks, guards, navbar link updates
        ├── main.js             <- Stats counter loader & notification toasts
        ├── dashboard.js        <- Toggle states & matching requests fetches
        ├── search.js           <- Geo location trackers & card builders
        ├── request.js          <- Request posts & toast handlers
        └── admin.js            <- Stats loads, status PUT, emails loops
```

---

## Quick Start (Local Setup)

### Prerequisites
- Node.js installed on your system.
- (Optional) MySQL Server.

### Installation
1. Clone this repository or copy the project files to a local folder.
2. Open your terminal and navigate to the backend directory:
   ```bash
   cd emergency-blood-donor-finder/backend
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```

### Running with Zero-Config Fallback (SQLite)
If you don't have MySQL running, the application will automatically create an SQLite file (`blood_donor.sqlite`) and seed it with all tables and 100 sample donor profiles on start.
1. Run the server:
   ```bash
   npm start
   ```
2. Open your browser and navigate to: [http://localhost:5000](http://localhost:5000)

---

## Configuration for MySQL

To run the application with a dedicated MySQL database:
1. Create a database in MySQL:
   ```sql
   CREATE DATABASE blood_donor_db;
   ```
2. Run the SQL statements inside `schema.sql` (found in the root folder) to create tables and seed 100 mock donors:
   ```bash
   mysql -u YOUR_USER -p blood_donor_db < ../schema.sql
   ```
3. Create a `.env` file in the `backend/` directory by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Update the `.env` variables with your MySQL credentials:
   ```ini
   PORT=5000
   JWT_SECRET=yoursupersecuresecretkey
   DB_HOST=127.0.0.1
   DB_USER=root
   DB_PASSWORD=yourpassword
   DB_NAME=blood_donor_db
   DB_PORT=3306
   ```
5. Run the application:
   ```bash
   npm start
   ```

---

## Sample Test Credentials
You can log in to the system using any of these seeded credentials (all accounts share the password: `password123`):

| Email | Role | Features |
| --- | --- | --- |
| `admin@bloodfinder.com` | **Admin** | Donor approval verification, deletion, query histories, email simulator logs. |
| `aarav.mehta@example.com` | **Donor** | Bengaluru A+ donor. Toggle availability status, modify donation date, view local requests. |
| `john.recipient@example.com` | **Recipient** | Place emergency requests, view matches, send direct notification email triggers. |
| `bobby.t@example.com` | **Recipient** | Recipient account to submit requirements. |

---

## API Documentation

### Auth Endpoint (`/api/auth`)
- `POST /register-recipient`
  - Body: `{ name, email, password }`
  - Response: `{ token, user: { id, name, email, role: 'recipient' } }`
- `POST /register-donor`
  - Body: `{ name, email, password, age, gender, bloodGroup, phone, city, lastDonationDate }`
  - Response: `{ token, user: { id, name, email, role: 'donor' }, message }`
- `POST /login`
  - Body: `{ email, password }`
  - Response: `{ token, user: { id, name, email, role } }`
- `GET /me` (Auth Required)
  - Returns logged-in profile data + donor profile extensions if role is `donor`.

### Donor Endpoint (`/api/donors`)
- `GET /`
  - Query params (optional): `bloodGroup`, `city`, `availability`, `radius`, `userLatitude`, `userLongitude`.
  - Calculates Haversine distance if radius filters are provided, returns sorted list.
- `GET /:id`
  - Returns detailed profile for donor.
- `PUT /status` (Auth Required - Donor only)
  - Body: `{ availabilityStatus, lastDonationDate }`
  - Updates availability flag and donation date.

### Blood Request Endpoint (`/api/requests`)
- `POST /` (Auth Required)
  - Body: `{ patientName, bloodGroup, hospitalName, city, phone, requiredDate, urgency, message }`
  - Automatically queries database matching donors and dispatches simulated email logs.
  - Response: `{ message, requestId, notifiedDonorsCount, simulatedNotifications: [...] }`
- `GET /`
  - Query filters: `bloodGroup`, `city`, `urgency`, `userId`.
- `PUT /:id/status` (Auth Required - Recipient Owner/Admin)
  - Body: `{ status }` ('Pending', 'Fulfilled', 'Cancelled')
- `GET /:id/matching`
  - Returns a list of active donors matching this request's city and blood group.
- `POST /:id/notify-donor/:donorId` (Auth Required)
  - Sends a simulated direct email alert to one individual donor.

### Admin Endpoint (`/api/admin`) (Auth Required - Admin Only)
- `GET /stats`
  - Computes counts of users, donors, request completions, blood group ratios, and recent requests.
- `GET /donors`
  - Lists all registered donors including pending/rejected entries.
- `PUT /donors/:id/approve`
  - Body: `{ status }` ('Approved' / 'Rejected')
- `DELETE /donors/:id`
  - Deletes profile and User login account.
- `GET /searches`
  - Returns the last 50 queries searched in the app.
- `GET /emails`
  - Returns the list of sent simulated email alerts.

---

## Deployment Guidelines
- **GitHub**: Commit the entire codebase including `backend` and `frontend`.
- **Render / Heroku (Full Stack Service)**:
  - Connect your GitHub repository to Render.
  - Create a **Web Service**.
  - Root directory: Leave blank (runs from repository root).
  - Build command: `npm install` inside the `backend` folder. In project root `package.json`, you can define: `"install": "cd backend && npm install"`.
  - Start command: `node backend/server.js`.
  - Add Environment variables (like `JWT_SECRET` and MySQL config details if connecting to a hosted DB).
- **Netlify / Vercel (Decoupled Frontend)**:
  - If you deploy the frontend static files separately to Netlify, update `frontend/js/config.js` to point `window.API_BASE_URL` to your hosted Render backend service URL.
