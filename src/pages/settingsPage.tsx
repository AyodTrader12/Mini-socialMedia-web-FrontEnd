import { useAuth } from "../auth/AuthProvider";
import { AvatarSection } from "../features/settings/avatarSection";
import { ProfileSection } from "../features/settings/profileSection";
import { PasswordSection } from "../features/settings/passwordSection";

export default function SettingsPage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Settings</h1>
      <AvatarSection />
      <ProfileSection user={user} />
      <PasswordSection />
    </div>
  );
}