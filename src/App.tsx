import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { MentorProvider } from "@/components/mentor";
import { AdminDrawer } from "@/components/AdminDrawer";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ChangePassword from "./pages/ChangePassword";
import Goals from "./pages/Goals";
import Tasks from "./pages/Tasks";
import Habits from "./pages/Habits";
import Rewards from "./pages/Rewards";
import Avatar from "./pages/Avatar";
import Base from "./pages/Base";
import Help from "./pages/Help";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <MentorProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/trocar-senha" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
              <Route path="/metas" element={<ProtectedRoute><Goals /></ProtectedRoute>} />
              <Route path="/tarefas" element={<ProtectedRoute><Tasks /></ProtectedRoute>} />
              <Route path="/habitos" element={<ProtectedRoute><Habits /></ProtectedRoute>} />
              <Route path="/recompensas" element={<ProtectedRoute><Rewards /></ProtectedRoute>} />
              <Route path="/avatar" element={<ProtectedRoute><Avatar /></ProtectedRoute>} />
              <Route path="/base" element={<ProtectedRoute><Base /></ProtectedRoute>} />
              <Route path="/ajuda" element={<ProtectedRoute><Help /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <AdminDrawer />
          </MentorProvider>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
