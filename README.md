# 🏙️ CityZen - Civic Engagement Platform

A full-stack gamified civic engagement platform for Bengaluru residents to report issues to BBMP (Bruhat Bengaluru Mahanagara Palike).

## 🎯 Project Overview

**Problem**: Fragmented civic issue reporting with no transparent feedback loop, leading to resident frustration and inefficient municipal resource allocation.

**Solution**: Single intuitive platform with gamification system that transforms civic duty into engaging, rewarding experience through points, badges, and public recognition.

## 🚀 Features

### 🔐 1. User & Authentication Module
- ✅ Secure registration/login (Email/Password)
- ✅ JWT-based session management
- ✅ Google OAuth 2.0 integration (mock implementation)
- ✅ User profile management

### 🗺️ 2. Issue Reporting & Geospatial Module
- ✅ Interactive Leaflet.js map for precise geotagging
- ✅ Issue reporting form with categories and image uploads
- ✅ Real-time status tracking (Pending, In Progress, Resolved)
- ✅ Public map view showing all reported issues
- ✅ Geolocation integration

### 🎮 3. Gamification Engine
- ✅ Points System: Awards for submitting reports, upvotes, resolved issues
- ✅ Badge System: 5 achievement badges
  - 🎯 First Reporter
  - 🛣️ Pothole Patroller
  - 🏆 Community Champion
  - 💡 Lighting Hero
  - ♻️ Waste Warrior
- ✅ Leaderboard: Rankings of most active citizens

### 👨‍💼 4. Municipal Admin Dashboard
- ✅ Analytics Dashboard with issue statistics
- ✅ Issue Management: centralized table to view, filter, sort, manage reports
- ✅ Status Updates with automatic notifications
- ✅ Role-Based Access Control

### 🔔 5. Notifications Module
- ✅ In-App Alerts: Notify users when report status changes or badges unlock
- ✅ Auto-dismiss notifications
- ✅ Multiple notification types (success, error, warning, info, badge, points)

## 🛠️ Tech Stack

### Frontend
- **React 19** with **Vite**
- **Tailwind CSS** for styling
- **Leaflet.js** for interactive maps
- **Redux Toolkit** for state management
- **React Router** for navigation
- **Formik & Yup** for form handling

### Backend
- **Node.js** with **Express.js**
- **PostgreSQL** with **PostGIS** extension
- **JWT** for authentication
- **Cloudinary** for image storage
- **Bcrypt** for password hashing

## 📁 Project Structure

```
cityzen/
├── apps/
│   └── web/
│       └── web/                 # React frontend
├── packages/
│   └── backend/                 # Node.js backend
├── infra/
│   └── docker-compose.yml       # Database setup
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL (or Docker for database)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd cityzen
```

### 2. Setup Backend
```bash
cd packages/backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

### 3. Setup Database (Optional - with Docker)
```bash
cd infra
docker compose up -d
```

### 4. Setup Frontend
```bash
cd apps/web/web
npm install
cp .env.example .env
# Edit .env with your API URL
npm run dev
```

## 🌐 Available Routes

- `/` - Homepage with project information
- `/login` - User authentication
- `/register` - User registration
- `/map` - Interactive map with civic issues
- `/report` - Submit new issues
- `/leaderboard` - Gamification leaderboard
- `/admin` - BBMP admin dashboard

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Issues
- `GET /api/issues` - List all issues
- `POST /api/issues` - Create new issue
- `PUT /api/issues/:id` - Update issue status
- `POST /api/issues/:id/vote` - Vote on issue

### Gamification
- `GET /api/leaderboard` - Get leaderboard
- `GET /api/user/points` - Get user points
- `POST /api/user/award-points` - Award points
- `GET /api/user/badges` - Get user badges

## 🎯 User Workflow

1. **Citizen reports issue** via map interface
2. **Backend saves** to PostgreSQL, stores image on Cloudinary
3. **Gamification Engine** awards points
4. **BBMP admin** reviews in dashboard
5. **Status updates** trigger notifications (in-app)
6. **Resolution** awards bonus points
7. **Closed-loop** transparency system

## 🏆 Gamification System

### Points System
- Submit issue: +10 points
- Issue gets upvoted: +5 points
- Issue gets resolved: +20 points

### Badge System
- **First Reporter** (🎯): Submit your first issue
- **Pothole Patroller** (🛣️): Report 5 pothole issues
- **Community Champion** (🏆): Earn 100 points
- **Lighting Hero** (💡): Report 3 streetlight issues
- **Waste Warrior** (♻️): Report 3 waste management issues

## 🔒 Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:4000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### Backend (.env)
```
PORT=4000
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=cityzen
DB_USER=cityzen
DB_PASSWORD=cityzen
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## 🚀 Deployment

### Frontend
```bash
cd apps/web/web
npm run build
# Deploy dist/ folder to your hosting provider
```

### Backend
```bash
cd packages/backend
# Deploy to your Node.js hosting provider
# Ensure PostgreSQL database is available
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- BBMP for civic engagement inspiration
- OpenStreetMap for map tiles
- Leaflet.js for mapping capabilities
- React and Node.js communities

---

**Made with ❤️ for Bengaluru citizens and BBMP officials**
