import { useState } from "react";
import {
  User,
  Calendar,
  MessageCircle,
  Settings,
  Clock,
  Edit,
  CheckCircle,
  XCircle,
  Eye,
  Star,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AuthHeader } from "@/components/AuthHeader";

interface ClientProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  avatar?: string;
  bio?: string;
  location: string;
}

interface Booking {
  id: string;
  expertName: string;
  expertId: string;
  eventDate: string;
  eventType: string;
  status: "pending" | "approved" | "rejected" | "completed";
  budget: number;
  description: string;
}

interface Favorite {
  id: string;
  expertName: string;
  expertId: string;
  field: string;
  avatar?: string;
}

export default function ClientProfile() {
  const [profile, setProfile] = useState<ClientProfile>({
    id: "client-1",
    name: "John Smith",
    email: "john.smith@company.com",
    phone: "+91 9876543210",
    organization: "TechCorp Inc.",
    bio: "Event organizer and technology enthusiast",
    location: "Mumbai, India",
  });

  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: "1",
      expertName: "Dr. Sarah Chen",
      expertId: "1",
      eventDate: "2024-03-15",
      eventType: "Workshop",
      status: "approved",
      budget: 500000,
      description: "AI in Healthcare workshop for medical professionals",
    },
    {
      id: "2",
      expertName: "Prof. James Wilson",
      expertId: "3",
      eventDate: "2024-04-20",
      eventType: "Keynote",
      status: "pending",
      budget: 800000,
      description: "Mental Health awareness session",
    },
  ]);

  const [favorites, setFavorites] = useState<Favorite[]>([
    {
      id: "1",
      expertName: "Dr. Sarah Chen",
      expertId: "1",
      field: "AI & Technology",
    },
    {
      id: "2",
      expertName: "Maria Rodriguez",
      expertId: "2",
      field: "Dance & Arts",
    },
  ]);

  const [editMode, setEditMode] = useState(false);
  const [selectedTab, setSelectedTab] = useState("dashboard");

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === bookingId ? { ...booking, status: "rejected" } : booking,
      ),
    );
  };

  const handleRemoveFavorite = (favoriteId: string) => {
    setFavorites((prev) => prev.filter((fav) => fav.id !== favoriteId));
  };

  const pendingBookings = bookings.filter((b) => b.status === "pending").length;
  const approvedBookings = bookings.filter(
    (b) => b.status === "approved",
  ).length;

  return (
    <div className="min-h-screen bg-black text-white">
      <AuthHeader currentPage="profile" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
          <p className="text-gray-300">
            Manage your account, bookings, and preferences
          </p>
        </div>

        <Tabs
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-4 bg-gray-800">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="bookings">My Bookings</TabsTrigger>
            <TabsTrigger value="favorites">Favorites</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <Calendar className="w-8 h-8 text-blue-400" />
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {bookings.length}
                      </p>
                      <p className="text-gray-400">Total Bookings</p>
                      {pendingBookings > 0 && (
                        <p className="text-sm text-yellow-400">
                          {pendingBookings} pending
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <CheckCircle className="w-8 h-8 text-green-400" />
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {approvedBookings}
                      </p>
                      <p className="text-gray-400">Confirmed Events</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <Heart className="w-8 h-8 text-pink-400" />
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {favorites.length}
                      </p>
                      <p className="text-gray-400">Favorite Experts</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Profile Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={profile.avatar} alt={profile.name} />
                    <AvatarFallback>
                      {profile.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      {profile.name}
                    </h3>
                    <p className="text-gray-400">{profile.organization}</p>
                    <p className="text-gray-400">{profile.location}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Bookings */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bookings.slice(0, 3).map((booking) => (
                    <div
                      key={booking.id}
                      className="flex items-center space-x-4 p-3 rounded-lg bg-gray-800"
                    >
                      <Calendar className="w-5 h-5 text-blue-400" />
                      <div className="flex-1">
                        <p className="font-medium text-white">
                          {booking.eventType} with {booking.expertName}
                        </p>
                        <p className="text-sm text-gray-400">
                          {new Date(booking.eventDate).toLocaleDateString(
                            "en-IN",
                          )}
                        </p>
                      </div>
                      <Badge
                        className={
                          booking.status === "approved"
                            ? "bg-green-500"
                            : booking.status === "rejected"
                              ? "bg-red-500"
                              : booking.status === "completed"
                                ? "bg-blue-500"
                                : "bg-yellow-500"
                        }
                      >
                        {booking.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Bookings</CardTitle>
                <CardDescription>
                  View and manage your event bookings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="p-4 rounded-lg border border-gray-700 bg-gray-800"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-white">
                            {booking.eventType}
                          </h3>
                          <p className="text-sm text-gray-400">
                            Expert: {booking.expertName}
                          </p>
                          <p className="text-sm text-gray-400">
                            Date:{" "}
                            {new Date(booking.eventDate).toLocaleDateString(
                              "en-IN",
                            )}
                          </p>
                          <p className="text-sm text-gray-400">
                            Budget: ₹{booking.budget.toLocaleString("en-IN")}
                          </p>
                        </div>
                        <Badge
                          className={
                            booking.status === "approved"
                              ? "bg-green-500"
                              : booking.status === "rejected"
                                ? "bg-red-500"
                                : booking.status === "completed"
                                  ? "bg-blue-500"
                                  : "bg-yellow-500"
                          }
                        >
                          {booking.status}
                        </Badge>
                      </div>

                      <p className="text-gray-300 mb-4">
                        {booking.description}
                      </p>

                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                        <Button size="sm" variant="outline">
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Message Expert
                        </Button>
                        {booking.status === "pending" && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleCancelBooking(booking.id)}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Favorites Tab */}
          <TabsContent value="favorites" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Favorite Experts</CardTitle>
                <CardDescription>
                  Your saved experts for quick access
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {favorites.map((favorite) => (
                    <div
                      key={favorite.id}
                      className="p-4 rounded-lg border border-gray-700 bg-gray-800"
                    >
                      <div className="flex items-center space-x-4 mb-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage
                            src={favorite.avatar}
                            alt={favorite.expertName}
                          />
                          <AvatarFallback>
                            {favorite.expertName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-semibold text-white">
                            {favorite.expertName}
                          </h3>
                          <p className="text-sm text-gray-400">
                            {favorite.field}
                          </p>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-2" />
                          View Profile
                        </Button>
                        <Button size="sm" variant="outline">
                          <Calendar className="w-4 h-4 mr-2" />
                          Book
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleRemoveFavorite(favorite.id)}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Personal Information
                  <Button
                    variant="outline"
                    onClick={() => setEditMode(!editMode)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    {editMode ? "Cancel" : "Edit"}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={profile.avatar} alt={profile.name} />
                    <AvatarFallback>
                      {profile.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  {editMode && <Button variant="outline">Upload Photo</Button>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={profile.name}
                      readOnly={!editMode}
                      className={
                        !editMode
                          ? "bg-gray-800 border-gray-700"
                          : "bg-gray-800 border-gray-700 text-white"
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      value={profile.email}
                      readOnly={!editMode}
                      className={
                        !editMode
                          ? "bg-gray-800 border-gray-700"
                          : "bg-gray-800 border-gray-700 text-white"
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={profile.phone}
                      readOnly={!editMode}
                      className={
                        !editMode
                          ? "bg-gray-800 border-gray-700"
                          : "bg-gray-800 border-gray-700 text-white"
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="organization">Organization</Label>
                    <Input
                      id="organization"
                      value={profile.organization}
                      readOnly={!editMode}
                      className={
                        !editMode
                          ? "bg-gray-800 border-gray-700"
                          : "bg-gray-800 border-gray-700 text-white"
                      }
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={profile.location}
                    readOnly={!editMode}
                    className={
                      !editMode
                        ? "bg-gray-800 border-gray-700"
                        : "bg-gray-800 border-gray-700 text-white"
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profile.bio || ""}
                    readOnly={!editMode}
                    rows={4}
                    className={
                      !editMode
                        ? "bg-gray-800 border-gray-700"
                        : "bg-gray-800 border-gray-700 text-white"
                    }
                    placeholder="Tell us about yourself..."
                  />
                </div>

                {editMode && (
                  <div className="flex space-x-2">
                    <Button className="bg-green-600 hover:bg-green-700">
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setEditMode(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Account Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Notification Preferences</Label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded"
                      />
                      <span className="text-sm text-gray-300">
                        Email notifications for booking updates
                      </span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded"
                      />
                      <span className="text-sm text-gray-300">
                        Newsletter and expert recommendations
                      </span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-300">
                        SMS notifications for urgent updates
                      </span>
                    </label>
                  </div>
                </div>

                <Button className="bg-blue-600 hover:bg-blue-700">
                  Save Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
