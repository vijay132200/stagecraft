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
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { AuthDialog } from "@/components/AuthDialog";
import { 
  User, 
  Settings, 
  LogOut, 
  Shield, 
  Calendar,
  MessageCircle,
  Star,
  DollarSign,
  Users,
  Search
} from "lucide-react";

interface AuthHeaderProps {
  currentPage?: string;
}

export function AuthHeader({ currentPage }: AuthHeaderProps) {
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const { user, profile, isAuthenticated, signOut, isClient, isExpert, isAdmin } = useAuth();

  const handleSignInClick = () => {
    setShowAuthDialog(true);
  };

  const handleLogout = async () => {
    await signOut();
  };

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-600 text-white';
      case 'expert': return 'bg-blue-600 text-white';
      case 'client': return 'bg-green-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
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
                to="/experts"
                className={`transition-colors ${
                  currentPage === "experts"
                    ? "text-white font-medium"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                <Search className="inline w-4 h-4 mr-2" />
                Find Experts
              </Link>
              
              {isClient() && (
                <>
                  <Link
                    to="/my-bookings"
                    className={`transition-colors ${
                      currentPage === "my-bookings"
                        ? "text-white font-medium"
                        : "text-gray-300 hover:text-white"
                    }`}
                  >
                    <Calendar className="inline w-4 h-4 mr-2" />
                    My Bookings
                  </Link>
                  <Link
                    to="/messages"
                    className={`transition-colors ${
                      currentPage === "messages"
                        ? "text-white font-medium"
                        : "text-gray-300 hover:text-white"
                    }`}
                  >
                    <MessageCircle className="inline w-4 h-4 mr-2" />
                    Messages
                  </Link>
                </>
              )}

              {isExpert() && (
                <>
                  <Link
                    to="/expert-dashboard"
                    className={`transition-colors ${
                      currentPage === "expert-dashboard"
                        ? "text-white font-medium"
                        : "text-gray-300 hover:text-white"
                    }`}
                  >
                    <DollarSign className="inline w-4 h-4 mr-2" />
                    Dashboard
                  </Link>
                  <Link
                    to="/my-bookings"
                    className={`transition-colors ${
                      currentPage === "my-bookings"
                        ? "text-white font-medium"
                        : "text-gray-300 hover:text-white"
                    }`}
                  >
                    <Calendar className="inline w-4 h-4 mr-2" />
                    Bookings
                  </Link>
                  <Link
                    to="/messages"
                    className={`transition-colors ${
                      currentPage === "messages"
                        ? "text-white font-medium"
                        : "text-gray-300 hover:text-white"
                    }`}
                  >
                    <MessageCircle className="inline w-4 h-4 mr-2" />
                    Messages
                  </Link>
                </>
              )}

              {isAdmin() && (
                <Link
                  to="/admin"
                  className={`transition-colors ${
                    currentPage === "admin"
                      ? "text-white font-medium"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  <Shield className="inline w-4 h-4 mr-2" />
                  Admin
                </Link>
              )}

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
            </div>

            {isAuthenticated && user && profile ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-10 w-10 rounded-full p-0"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={profile.avatar_url} />
                      <AvatarFallback className="bg-blue-600 text-white">
                        {getUserInitials(profile.full_name || "U")}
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
                      <AvatarImage src={profile.avatar_url} />
                      <AvatarFallback className="bg-blue-600 text-white text-sm">
                        {getUserInitials(profile.full_name || "U")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-white">
                        {profile.full_name}
                      </p>
                      <div className="flex items-center space-x-2">
                        <Badge className={`text-xs ${getRoleColor(profile.role)}`}>
                          {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                        </Badge>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                  </div>
                  <DropdownMenuSeparator className="bg-gray-700" />
                  
                  <DropdownMenuItem
                    asChild
                    className="text-gray-300 hover:text-white hover:bg-gray-800"
                  >
                    <Link to="/profile">
                      <User className="mr-2 h-4 w-4" />
                      My Profile
                    </Link>
                  </DropdownMenuItem>

                  {isExpert() && (
                    <>
                      <DropdownMenuItem
                        asChild
                        className="text-gray-300 hover:text-white hover:bg-gray-800"
                      >
                        <Link to="/expert-dashboard">
                          <DollarSign className="mr-2 h-4 w-4" />
                          Expert Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="text-gray-300 hover:text-white hover:bg-gray-800"
                      >
                        <Link to="/my-reviews">
                          <Star className="mr-2 h-4 w-4" />
                          My Reviews
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  {isClient() && (
                    <DropdownMenuItem
                      asChild
                      className="text-gray-300 hover:text-white hover:bg-gray-800"
                    >
                      <Link to="/my-bookings">
                        <Calendar className="mr-2 h-4 w-4" />
                        My Bookings
                      </Link>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-800">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>

                  {isAdmin() && (
                    <>
                      <DropdownMenuSeparator className="bg-gray-700" />
                      <DropdownMenuItem
                        asChild
                        className="text-orange-400 hover:text-orange-300 hover:bg-gray-800"
                      >
                        <Link to="/admin">
                          <Shield className="mr-2 h-4 w-4" />
                          Admin Panel
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="text-orange-400 hover:text-orange-300 hover:bg-gray-800"
                      >
                        <Link to="/admin/users">
                          <Users className="mr-2 h-4 w-4" />
                          Manage Users
                        </Link>
                      </DropdownMenuItem>
                    </>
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
