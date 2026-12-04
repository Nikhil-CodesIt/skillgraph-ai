import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppProviders } from "./app/providers";
import { ProtectedRoute, RoleGuard } from "./components/auth/RouteGuards";
import { CookieConsentBanner } from "./components/layout/CookieConsentBanner";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { TableSkeleton } from "./components/ui/States";
import { ToastContainer } from "./components/ui/ToastContainer";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const VerifyEmailPage = lazy(() =>
  import("./pages/AuthFlowPages").then((m) => ({ default: m.VerifyEmailPage }))
);
const ResetPasswordPage = lazy(() =>
  import("./pages/AuthFlowPages").then((m) => ({ default: m.ResetPasswordPage }))
);
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const CareersPage = lazy(() => import("./pages/CareersPage"));
const SkillGapPage = lazy(() => import("./pages/SkillGapPage"));
const PrescriptionEnginePage = lazy(() => import("./pages/PrescriptionEnginePage"));
const RoadmapPage = lazy(() => import("./pages/RoadmapPage"));
const ResumeAnalyzerPage = lazy(() => import("./pages/ResumeAnalyzerPage"));
const DevProfilesPage = lazy(() => import("./pages/DevProfilesPage"));
const OpportunitiesPage = lazy(() => import("./pages/OpportunitiesPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const MentorAdminPage = lazy(() => import("./pages/MentorAdminPage"));
const PrivacyPolicyPage = lazy(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import("./pages/LegalPages").then((m) => ({ default: m.TermsPage }))
);
const ForbiddenPage = lazy(() =>
  import("./pages/StatusPages").then((m) => ({ default: m.ForbiddenPage }))
);
const NotFoundPage = lazy(() =>
  import("./pages/StatusPages").then((m) => ({ default: m.NotFoundPage }))
);
const ServerErrorPage = lazy(() =>
  import("./pages/StatusPages").then((m) => ({ default: m.ServerErrorPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <TableSkeleton rows={5} />
    </div>
  );
}

export default function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <ErrorBoundary routeName="root">
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
              <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="onboarding">
                      <OnboardingPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/app"
                element={<Navigate to="/app/dashboard" replace />}
              />
              <Route
                path="/app/dashboard"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="dashboard">
                      <DashboardPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/careers"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="careers">
                      <CareersPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/skill-gap"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="skill-gap">
                      <SkillGapPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/prescription"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="prescription">
                      <PrescriptionEnginePage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/roadmap"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="roadmap">
                      <RoadmapPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/resume"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="resume">
                      <ResumeAnalyzerPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/dev-profiles"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="dev-profiles">
                      <DevProfilesPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/opportunities"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="opportunities">
                      <OpportunitiesPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/notifications"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="notifications">
                      <NotificationsPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/profile"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="profile">
                      <ProfilePage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/settings"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary routeName="settings">
                      <SettingsPage />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/mentor"
                element={
                  <ProtectedRoute>
                    <RoleGuard allowedRoles={["mentor", "admin"]}>
                      <ErrorBoundary routeName="mentor">
                        <MentorAdminPage />
                      </ErrorBoundary>
                    </RoleGuard>
                  </ProtectedRoute>
                }
              />

              <Route path="/403" element={<ForbiddenPage />} />
              <Route path="/500" element={<ServerErrorPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          <ToastContainer />
          <CookieConsentBanner />
        </ErrorBoundary>
      </BrowserRouter>
    </AppProviders>
  );
}
