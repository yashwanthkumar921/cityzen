import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import 'leaflet/dist/leaflet.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from './store'
import AdminDashboard from './pages/AdminDashboard.tsx'
import Notifications from './components/Notifications'

// Import functional pages
import Login from './pages/LoginSimple'
import Register from './pages/RegisterSimple'
import Leaderboard from './pages/LeaderboardSimple'
import Report from './pages/ReportSimple'
import MapPage from './pages/MapSimple'
import MapTest from './pages/MapTest'
import CommunitySupport from './pages/CommunitySupport'
import ProtectedRoute from './components/ProtectedRoute'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/report" element={
            <ProtectedRoute>
              <Report />
            </ProtectedRoute>
          } />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/community" element={
            <ProtectedRoute>
              <CommunitySupport />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } />
        </Routes>
        <Notifications />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
)
