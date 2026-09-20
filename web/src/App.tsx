import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LocationProvider } from './contexts/LocationContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ToastProvider } from './contexts/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './layouts/AppLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { RouteFallback } from './components/auth/RouteFallback';

import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
const RegisterPage = lazy(() => import('./pages/public/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./pages/public/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./pages/public/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const VerifyEmailPage = lazy(() => import('./pages/public/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })));

const HomePage = lazy(() => import('./pages/app/HomePage').then((m) => ({ default: m.HomePage })));
const SearchPage = lazy(() => import('./pages/app/SearchPage').then((m) => ({ default: m.SearchPage })));
const SportsPage = lazy(() => import('./pages/app/SportsPage').then((m) => ({ default: m.SportsPage })));
const SportDetailPage = lazy(() => import('./pages/app/SportDetailPage').then((m) => ({ default: m.SportDetailPage })));
const ClubDetailPage = lazy(() => import('./pages/app/ClubDetailPage').then((m) => ({ default: m.ClubDetailPage })));
const FacilityDetailPage = lazy(() => import('./pages/app/FacilityDetailPage').then((m) => ({ default: m.FacilityDetailPage })));
const ActivitiesPage = lazy(() => import('./pages/app/ActivitiesPage').then((m) => ({ default: m.ActivitiesPage })));
const ActivityDetailPage = lazy(() => import('./pages/app/ActivityDetailPage').then((m) => ({ default: m.ActivityDetailPage })));
const EventDetailPage = lazy(() => import('./pages/app/EventDetailPage').then((m) => ({ default: m.EventDetailPage })));
const MapPage = lazy(() => import('./pages/app/MapPage').then((m) => ({ default: m.MapPage })));
const FavoritesPage = lazy(() => import('./pages/app/FavoritesPage').then((m) => ({ default: m.FavoritesPage })));
const BookingsPage = lazy(() => import('./pages/app/BookingsPage').then((m) => ({ default: m.BookingsPage })));
const ProfilePage = lazy(() => import('./pages/app/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const GroupsPage = lazy(() => import('./pages/app/GroupsPage').then((m) => ({ default: m.GroupsPage })));
const GroupDetailPage = lazy(() => import('./pages/app/GroupDetailPage').then((m) => ({ default: m.GroupDetailPage })));
const MessagesPage = lazy(() => import('./pages/app/MessagesPage').then((m) => ({ default: m.MessagesPage })));
const NotificationsPage = lazy(() => import('./pages/app/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const FriendsPage = lazy(() => import('./pages/app/FriendsPage').then((m) => ({ default: m.FriendsPage })));
const LeaderboardPage = lazy(() => import('./pages/app/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })));
const ClubOwnerDashboardPage = lazy(() => import('./pages/app/ClubOwnerDashboardPage').then((m) => ({ default: m.ClubOwnerDashboardPage })));
const SettingsPage = lazy(() => import('./pages/app/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const OnboardingPage = lazy(() => import('./pages/app/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));

const DashboardPage = lazy(() => import('./pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));
const AdminClubsPage = lazy(() => import('./pages/admin/AdminClubsPage').then((m) => ({ default: m.AdminClubsPage })));
const AdminFacilitiesPage = lazy(() => import('./pages/admin/AdminFacilitiesPage').then((m) => ({ default: m.AdminFacilitiesPage })));
const AdminActivitiesPage = lazy(() => import('./pages/admin/AdminActivitiesPage').then((m) => ({ default: m.AdminActivitiesPage })));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage })));
const AdminReviewsPage = lazy(() => import('./pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage })));
const AdminReservationsPage = lazy(() => import('./pages/admin/AdminReservationsPage').then((m) => ({ default: m.AdminReservationsPage })));
const AdminAuditLogsPage = lazy(() => import('./pages/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage })));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));
const AdminEventsPage = lazy(() => import('./pages/admin/AdminEventsPage').then((m) => ({ default: m.AdminEventsPage })));
const AdminGroupsPage = lazy(() => import('./pages/admin/AdminGroupsPage').then((m) => ({ default: m.AdminGroupsPage })));

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <LocationProvider>
                <Suspense fallback={<RouteFallback />}>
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
                </Suspense>
              </LocationProvider>
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
