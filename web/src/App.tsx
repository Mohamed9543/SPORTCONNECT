import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LocationProvider } from './contexts/LocationContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ToastProvider } from './contexts/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './layouts/AppLayout';
import { AdminLayout } from './layouts/AdminLayout';

import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/public/ResetPasswordPage';
import { VerifyEmailPage } from './pages/public/VerifyEmailPage';

import { HomePage } from './pages/app/HomePage';
import { SearchPage } from './pages/app/SearchPage';
import { SportsPage } from './pages/app/SportsPage';
import { SportDetailPage } from './pages/app/SportDetailPage';
import { ClubDetailPage } from './pages/app/ClubDetailPage';
import { FacilityDetailPage } from './pages/app/FacilityDetailPage';
import { ActivitiesPage } from './pages/app/ActivitiesPage';
import { ActivityDetailPage } from './pages/app/ActivityDetailPage';
import { EventDetailPage } from './pages/app/EventDetailPage';
import { MapPage } from './pages/app/MapPage';
import { FavoritesPage } from './pages/app/FavoritesPage';
import { BookingsPage } from './pages/app/BookingsPage';
import { ProfilePage } from './pages/app/ProfilePage';
import { GroupsPage } from './pages/app/GroupsPage';
import { GroupDetailPage } from './pages/app/GroupDetailPage';
import { MessagesPage } from './pages/app/MessagesPage';
import { NotificationsPage } from './pages/app/NotificationsPage';
import { FriendsPage } from './pages/app/FriendsPage';
import { LeaderboardPage } from './pages/app/LeaderboardPage';
import { ClubOwnerDashboardPage } from './pages/app/ClubOwnerDashboardPage';
import { SettingsPage } from './pages/app/SettingsPage';
import { OnboardingPage } from './pages/app/OnboardingPage';

import { DashboardPage } from './pages/admin/DashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminClubsPage } from './pages/admin/AdminClubsPage';
import { AdminFacilitiesPage } from './pages/admin/AdminFacilitiesPage';
import { AdminActivitiesPage } from './pages/admin/AdminActivitiesPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminGroupsPage } from './pages/admin/AdminGroupsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <LocationProvider>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                  <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

                  <Route
                    path="/onboarding"
                    element={
                      <ProtectedRoute>
                        <OnboardingPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/app"
                    element={
                      <ProtectedRoute>
                        <AppLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Navigate to="discover" replace />} />
                    <Route path="discover" element={<HomePage />} />
                    <Route path="search" element={<SearchPage />} />
                    <Route path="sports" element={<SportsPage />} />
                    <Route path="sports/:name" element={<SportDetailPage />} />
                    <Route path="clubs/:id" element={<ClubDetailPage />} />
                    <Route path="facilities/:id" element={<FacilityDetailPage />} />
                    <Route path="activities" element={<ActivitiesPage />} />
                    <Route path="activities/:id" element={<ActivityDetailPage />} />
                    <Route path="events/:id" element={<EventDetailPage />} />
                    <Route path="map" element={<MapPage />} />
                    <Route path="favorites" element={<FavoritesPage />} />
                    <Route path="bookings" element={<BookingsPage />} />
                    <Route path="groups" element={<GroupsPage />} />
                    <Route path="groups/:id" element={<GroupDetailPage />} />
                    <Route path="messages" element={<MessagesPage />} />
                    <Route path="notifications" element={<NotificationsPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="friends" element={<FriendsPage />} />
                    <Route path="leaderboard" element={<LeaderboardPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route
                      path="club-owner"
                      element={
                        <ProtectedRoute roles={['ORGANIZER', 'ADMIN']}>
                          <ClubOwnerDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                  </Route>

                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<DashboardPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                    <Route path="clubs" element={<AdminClubsPage />} />
                    <Route path="facilities" element={<AdminFacilitiesPage />} />
                    <Route path="activities" element={<AdminActivitiesPage />} />
                    <Route path="reviews" element={<AdminReviewsPage />} />
                    <Route path="reservations" element={<AdminReservationsPage />} />
                    <Route path="events" element={<AdminEventsPage />} />
                    <Route path="groups" element={<AdminGroupsPage />} />
                    <Route path="reports" element={<AdminReportsPage />} />
                    <Route path="analytics" element={<AdminAnalyticsPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                    <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </LocationProvider>
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
