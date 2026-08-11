import { useState } from "react";
import type { User } from "./types";
import AuthPage from "./components/AuthPage";
import GalleryPage from "./components/GalleryPage";

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  if (!user) {
    return <AuthPage onAuth={setUser} />;
  }

  return <GalleryPage currentUser={user} onLogout={() => setUser(null)} />;
}
