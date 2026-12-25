import { Route, Routes } from "react-router-dom";
import { GuestRoute, ProtectedRoute,AdminRoute } from "./auth/RouteGuards";
import LoginPage from "./AuthScreen/LoginPage";
import RegisterPage from "./AuthScreen/RegisterPage";
import VerifyPage from "./AuthScreen/VerifyPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./error/NotFoundPage";
import AppShell from "./components/AppShell"
import PostPage from "./pages/postPage";
import SavedPage from "./pages/savedPage";
import ProfilePage from "./pages/profilePage";
import ForgotPasswordPage from "./AuthScreen/ForgotPasssword";
import SettingsPage from "./pages/settingsPage";
import AdminPage from "./pages/adminPage";
export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
   <Route element={<AppShell />}>
    <Route path="/" element={<HomePage />} /> 
    <Route path="/posts/:id" element={<PostPage />} />
    <Route path="/saved" element={<SavedPage />} />
    <Route path="/u/:username" element={<ProfilePage />} />
    <Route path="/settings" element={<SettingsPage />} />
  </Route>
        <Route path="/verify" element={<VerifyPage />} />
      </Route>
  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route element={<AdminRoute />}>
  <Route path="/admin" element={<AdminPage />} />
</Route>
{/* <Route path="/post/:id" element={<PostPage />} /> */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

