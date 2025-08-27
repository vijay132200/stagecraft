import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { AuthDialog } from "@/components/AuthDialog";
import { User, Settings, LogOut, Shield } from "lucide-react";

interface AuthHeaderProps {
  currentPage?: string;
}

export function AuthHeader({ currentPage }: AuthHeaderProps) {
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  // Defensive useAuth call with fallback
  let authData;
  try {
    authData = useAuth();
  } catch (error) {
    console.warn("AuthHeader: useAuth failed, using fallback:", error);
    // Provide fallback values
    authData = {
      user: null,
      profile: null,
      isAuthenticated: false,
      isLoading: false,
      login: async () => ({ success: false, error: "Auth not available" }),
      register: async () => ({ success: false, error: "Auth not available" }),
      logout: () => {},
    };
  }

  const { user, profile, isAuthenticated, logout } = authData;

  const handleSignInClick = () => {
    setShowAuthDialog(true);
  };

  const handleLogout = () => {
    logout();
  };

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <>
      <header className="border-b border-gray-800 bg-black/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <span className="stagecraft-brand text-xl">STAGECRAFT</span>
          </Link>

          <nav className="flex items-center space-x-4 md:space-x-8">
            <div className="hidden md:flex items-center space-x-8">
              <Link
                to="/directory"
                className={`transition-colors ${
                  currentPage === "directory"
                    ? "text-white font-medium"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                Find Experts
              </Link>
              <Link
                to="/how-it-works"
                className={`transition-colors ${
                  currentPage === "how-it-works"
                    ? "text-white font-medium"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                How It Works
              </Link>
              <Link
                to="/submit"
                className={`transition-colors ${
                  currentPage === "submit"
                    ? "text-white font-medium"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                Join as Expert
              </Link>
              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  className={`transition-colors ${
                    currentPage === "admin"
                      ? "text-white font-medium"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  Admin
                </Link>
              )}
            </div>

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-10 w-10 rounded-full p-0"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-blue-600 text-white">
                        {getUserInitials(profile?.name || "U")}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-56 bg-gray-900 border-gray-700"
                  align="end"
                >
                  <div className="flex items-center space-x-2 p-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-blue-600 text-white text-sm">
                        {getUserInitials(profile?.name || "U")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-white">
                        {profile?.name || "User"}
                      </p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator className="bg-gray-700" />
                  <DropdownMenuItem
                    asChild
                    className="text-gray-300 hover:text-white hover:bg-gray-800"
                  >
                    <Link
                      to={
                        user.role === "expert"
                          ? "/expert-profile"
                          : "/client-profile"
                      }
                    >
                      <User className="mr-2 h-4 w-4" />
                      My Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-800">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  {user.role === "admin" && (
                    <DropdownMenuItem
                      asChild
                      className="text-gray-300 hover:text-white hover:bg-gray-800"
                    >
                      <Link to="/admin">
                        <Shield className="mr-2 h-4 w-4" />
                        Admin Panel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="bg-gray-700" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-red-400 hover:text-red-300 hover:bg-gray-800"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignInClick}
                className="border-gray-600 text-white hover:bg-gray-800"
              >
                Sign In
              </Button>
            )}
          </nav>
        </div>
      </header>

      <AuthDialog open={showAuthDialog} onOpenChange={setShowAuthDialog} />
    </>
  );
}
