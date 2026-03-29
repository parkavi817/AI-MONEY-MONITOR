import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import DashboardPage from "@/pages/DashboardPage";
import FirePlannerPage from "@/pages/FirePlannerPage";
import TaxWizardPage from "@/pages/TaxWizardPage";
import HealthScorePage from "@/pages/HealthScorePage";
import LifeEventPage from "@/pages/LifeEventPage";
import PortfolioXrayPage from "@/pages/PortfolioXrayPage";
import CouplePlannerPage from "@/pages/CouplePlannerPage";
import NotFound from "@/pages/NotFound";
import FloatingChatbot from "@/components/FloatingChatbot";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/fire-planner" element={<FirePlannerPage />} />
              <Route path="/tax-wizard" element={<TaxWizardPage />} />
              <Route path="/health-score" element={<HealthScorePage />} />
              <Route path="/life-event" element={<LifeEventPage />} />
              <Route path="/portfolio-xray" element={<PortfolioXrayPage />} />
              <Route path="/couple-planner" element={<CouplePlannerPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          <FloatingChatbot />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
