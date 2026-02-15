import { Navigate, Route, Routes } from "react-router-dom";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { SignupPage } from "./pages/auth/SignupPage";
import { MarketplacePage } from "./pages/marketplace/MarketplacePage";
import { ListingDetailPage } from "./pages/marketplace/ListingDetailPage";
import { SellerDashboardPage } from "./pages/seller/SellerDashboardPage";
import { CreateListingPage } from "./pages/seller/CreateListingPage";
import { MessageInboxPage } from "./pages/messages/MessageInboxPage";
import { MessageThreadPage } from "./pages/messages/MessageThreadPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProtectedRoute } from "./components/ProtectedRoute";

export const App = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/marketplace" element={<MarketplacePage />} />
      <Route path="/marketplace/materials/:listingId" element={<ListingDetailPage />} />
      <Route
        path="/marketplace/selling"
        element={
          <ProtectedRoute>
            <SellerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketplace/selling/new"
        element={
          <ProtectedRoute>
            <CreateListingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketplace/messages/buying"
        element={
          <ProtectedRoute>
            <MessageInboxPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketplace/messages/buying/:conversationId"
        element={
          <ProtectedRoute>
            <MessageThreadPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketplace/messages/selling"
        element={
          <ProtectedRoute>
            <MessageInboxPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketplace/messages/selling/:conversationId"
        element={
          <ProtectedRoute>
            <MessageThreadPage />
          </ProtectedRoute>
        }
      />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};
