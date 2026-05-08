"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { User } from "@/api/types";
import { meApi, logoutApi } from "@/api/auth.api";

const ADMIN_ROLES = ["admin", "superadmin", "sr_super", "super", "principal", "hod"];
const TEACHER_ROLES = ["teacher", "professor", "instructor"];

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (userData: User) => void;
  logout: () => Promise<void>;
  checkAuth: (shouldRedirect?: boolean) => Promise<void>;
  redirectToDashboard: (userData: User) => void;
  ADMIN_ROLES: string[];
  TEACHER_ROLES: string[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const inactivityTimer = useRef<NodeJS.Timeout | null>(null);
  const isLoggingOut = useRef(false);

  const INACTIVITY_LIMIT = 20 * 60 * 1000; // 20 mins

  //  Check auth
  const checkAuth = async (shouldRedirect: boolean = false) => {
    try {
      const res = await meApi();
      const userData = res.data;
      setUser(userData);

      if (shouldRedirect && userData) {
        redirectToDashboard(userData);
      }
    } catch {
      // only clear user if already not logged in
      if (!user) {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  //  Reset inactivity timer
  const resetTimer = () => {
    if (inactivityTimer.current) {
      clearTimeout(inactivityTimer.current);
    }

    inactivityTimer.current = setTimeout(() => {
      logout();
    }, INACTIVITY_LIMIT);
  };

  //  Track user activity
  useEffect(() => {
    if (!user) return;

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];

    const handleActivity = () => resetTimer();

    events.forEach((e) => window.addEventListener(e, handleActivity));

    resetTimer();

    return () => {
      events.forEach((e) =>
        window.removeEventListener(e, handleActivity)
      );

      if (inactivityTimer.current) {
        clearTimeout(inactivityTimer.current);
      }
    };
  }, [user]);

  //  Initial auth check
  useEffect(() => {
    if (!user) {
      checkAuth(); // only check if no user
    } else {
      setLoading(false); // already logged in
    }
  }, []);

  //  MULTI-TAB SYNC (VERY IMPORTANT)
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "logout") {
        setUser(null);
        window.location.href = "/login"; //  force redirect
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // 🔥 REVALIDATE WHEN TAB FOCUSED
  useEffect(() => {
    const handleFocus = async () => {
      await checkAuth();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  //  Redirect based on role
  const redirectToDashboard = (userData: User) => {
    const role = userData.role?.toLowerCase();

    // Define specific dashboard paths for each role
    const dashboardMap: Record<string, string> = {
      "superadmin": "/AdminDashboard/Organizations",
      "admin": "/AdminDashboard/Admin",
      "sr_super": "/SrSuperDashboard",
      "super": "/SuperDashboard",
      "principal": "/PrincipalDashboard",
      "hod": "/HODDashboard",
      "teacher": "/TeacherDashboard",
      "professor": "/ProfessorDashboard",
      "instructor": "/InstructorDashboard",
    };

    const targetPath = dashboardMap[role as string] || "/UserDashboard/Dashboard";
    window.location.href = targetPath;
  };

  // Login
  const login = (userData: User) => {
    setUser(userData);
    redirectToDashboard(userData);
  };

  //  Logout
  const logout = async () => {
    if (isLoggingOut.current) return;
    isLoggingOut.current = true;

    try {
      await logoutApi();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      if (inactivityTimer.current) {
        clearTimeout(inactivityTimer.current);
      }

      setUser(null);

      // notify other tabs
      localStorage.setItem("logout", Date.now().toString());

      // HARD redirect (critical)
      window.location.href = "/login";

      isLoggingOut.current = false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        checkAuth,
        redirectToDashboard,
        ADMIN_ROLES,
        TEACHER_ROLES
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

//  Hook
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("AuthContext missing");
  return ctx;
};