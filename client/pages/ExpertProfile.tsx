import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  IndianRupee,
  MessageCircle,
  Settings,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  Edit,
  Plus,
  Eye,
  DollarSign,
  Badge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge as BadgeComponent } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AuthHeader } from "@/components/AuthHeader";

interface ExpertProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio: string;
  field_of_expertise: string;
  topics: string[];
  location: string;
  languages: string[];
  experience_years: number;
  fees_min: number;
  fees_max: number;
  availability: "available" | "busy" | "unavailable";
  calendar_url?: string;
}

interface Message {
  id: string;
  from: string;
  fromName: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
}

interface Booking {
  id: string;
  clientName: string;
  clientEmail: string;
  eventDate: string;
  eventType: string;
  status: "pending" | "approved" | "rejected";
  budget: number;
  description: string;
  audience: number;
}

export default function ExpertProfile() {
  const [profile, setProfile] = useState<ExpertProfile>({
    id: "expert-1",
    name: "Dr. Sarah Chen",
    email: "sarah.chen@example.com",
    bio: "Leading AI researcher with 15+ years in machine learning and neural networks.",
    field_of_expertise: "ai-tech",
    topics: ["Artificial Intelligence", "Machine Learning", "Neural Networks"],
    location: "San Francisco, CA",
    languages: ["English", "Mandarin"],
    experience_years: 15,
    fees_min: 400000,
    fees_max: 1200000,
    availability: "available",
  });

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      from: "client@company.com",
      fromName: "John Smith",
      subject: "Workshop Inquiry for AI in Healthcare",
      message:
        "Hi Dr. Chen, we would like to book you for a workshop on AI in healthcare for our medical conference...",
      date: "2024-02-15",
      read: false,
    },
    {
      id: "2",
      from: "event@tech.com",
      fromName: "Tech Conference",
      subject: "Keynote Speaker Invitation",
      message:
        "We would love to have you as our keynote speaker for the upcoming tech conference...",
      date: "2024-02-14",
      read: true,
    },
  ]);

  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: "1",
      clientName: "John Smith",
      clientEmail: "john@company.com",
      eventDate: "2024-03-15",
      eventType: "Workshop",
      status: "pending",
      budget: 500000,
      description: "AI in Healthcare workshop for medical professionals",
      audience: 50,
    },
    {
      id: "2",
      clientName: "Jane Doe",
      clientEmail: "jane@tech.com",
      eventDate: "2024-04-20",
      eventType: "Keynote",
      status: "approved",
      budget: 800000,
      description: "Keynote on Future of AI",
      audience: 200,
    },
  ]);

  const [editMode, setEditMode] = useState(false);
  const [selectedTab, setSelectedTab] = useState("dashboard");

  const handleApproveBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === bookingId ? { ...booking, status: "approved" } : booking,
      ),
    );
  };

  const handleRejectBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === bookingId ? { ...booking, status: "rejected" } : booking,
      ),
    );
  };

  const handleMarkMessageRead = (messageId: string) => {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === messageId ? { ...message, read: true } : message,
      ),
    );
  };

  const unreadMessages = messages.filter((m) => !m.read).length;
  const pendingBookings = bookings.filter((b) => b.status === "pending").length;

  return (
    <div className="min-h-screen bg-black text-white">
      <AuthHeader currentPage="profile" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Expert Dashboard
          </h1>
          <p className="text-gray-300">
            Manage your profile, bookings, and client communications
          </p>
        </div>

        <Tabs
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-5 bg-gray-800">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="messages">
              Messages{" "}
              {unreadMessages > 0 && (
                <BadgeComponent className="ml-2 bg-red-500">
                  {unreadMessages}
                </BadgeComponent>
              )}
            </TabsTrigger>
            <TabsTrigger value="bookings">
              Bookings{" "}
              {pendingBookings > 0 && (
                <BadgeComponent className="ml-2 bg-yellow-500">
                  {pendingBookings}
                </BadgeComponent>
              )}
            </TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <MessageCircle className="w-8 h-8 text-blue-400" />
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {messages.length}
                      </p>
                      <p className="text-gray-400">Total Messages</p>
                      {unreadMessages > 0 && (
                        <p className="text-sm text-red-400">
                          {unreadMessages} unread
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <Calendar className="w-8 h-8 text-green-400" />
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
                    <IndianRupee className="w-8 h-8 text-purple-400" />
                    <div>
                      <p className="text-2xl font-bold text-white">
                        ₹{profile.fees_min.toLocaleString("en-IN")}
                      </p>
                      <p className="text-gray-400">Starting Fee</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {messages.slice(0, 3).map((message) => (
                    <div
                      key={message.id}
                      className="flex items-center space-x-4 p-3 rounded-lg bg-gray-800"
                    >
                      <MessageCircle className="w-5 h-5 text-blue-400" />
                      <div className="flex-1">
                        <p className="font-medium text-white">
                          {message.subject}
                        </p>
                        <p className="text-sm text-gray-400">
                          From: {message.fromName}
                        </p>
                      </div>
                      <span className="text-sm text-gray-400">
                        {message.date}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Client Messages</CardTitle>
                <CardDescription>
                  Messages from potential clients and event organizers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                        message.read
                          ? "bg-gray-800 border-gray-700"
                          : "bg-blue-900/30 border-blue-700"
                      }`}
                      onClick={() => handleMarkMessageRead(message.id)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-white">
                            {message.subject}
                          </h3>
                          <p className="text-sm text-gray-400">
                            From: {message.fromName} ({message.from})
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm text-gray-400">
                            {message.date}
                          </span>
                          {!message.read && (
                            <BadgeComponent className="ml-2 bg-blue-500">
                              New
                            </BadgeComponent>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-300">{message.message}</p>
                      <div className="mt-3 flex space-x-2">
                        <Button size="sm" variant="outline">
                          Reply
                        </Button>
                        <Button size="sm" variant="outline">
                          Forward
                        </Button>
                      </div>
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
                <CardTitle>Booking Requests</CardTitle>
                <CardDescription>
                  Manage your event bookings and scheduling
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
                            Client: {booking.clientName} ({booking.clientEmail})
                          </p>
                          <p className="text-sm text-gray-400">
                            Date:{" "}
                            {new Date(booking.eventDate).toLocaleDateString(
                              "en-IN",
                            )}
                          </p>
                        </div>
                        <BadgeComponent
                          className={
                            booking.status === "approved"
                              ? "bg-green-500"
                              : booking.status === "rejected"
                                ? "bg-red-500"
                                : "bg-yellow-500"
                          }
                        >
                          {booking.status}
                        </BadgeComponent>
                      </div>

                      <div className="mb-4">
                        <p className="text-gray-300 mb-2">
                          {booking.description}
                        </p>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <span className="text-gray-400">
                            Budget: ₹{booking.budget.toLocaleString("en-IN")}
                          </span>
                          <span className="text-gray-400">
                            Audience: {booking.audience} people
                          </span>
                        </div>
                      </div>

                      {booking.status === "pending" && (
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            onClick={() => handleApproveBooking(booking.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRejectBooking(booking.id)}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject
                          </Button>
                          <Button size="sm" variant="outline">
                            <MessageCircle className="w-4 h-4 mr-2" />
                            Message
                          </Button>
                        </div>
                      )}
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
                  Profile Information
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
                  {editMode && (
                    <Button variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Upload Photo
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={profile.name}
                      readOnly={!editMode}
                      className={!editMode ? "bg-gray-800 border-gray-700" : ""}
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      value={profile.email}
                      readOnly={!editMode}
                      className={!editMode ? "bg-gray-800 border-gray-700" : ""}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profile.bio}
                    readOnly={!editMode}
                    rows={4}
                    className={!editMode ? "bg-gray-800 border-gray-700" : ""}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={profile.location}
                      readOnly={!editMode}
                      className={!editMode ? "bg-gray-800 border-gray-700" : ""}
                    />
                  </div>
                  <div>
                    <Label htmlFor="experience">Years of Experience</Label>
                    <Input
                      id="experience"
                      type="number"
                      value={profile.experience_years}
                      readOnly={!editMode}
                      className={!editMode ? "bg-gray-800 border-gray-700" : ""}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fee-min">Minimum Fee (₹)</Label>
                    <Input
                      id="fee-min"
                      type="number"
                      value={profile.fees_min}
                      readOnly={!editMode}
                      className={!editMode ? "bg-gray-800 border-gray-700" : ""}
                    />
                  </div>
                  <div>
                    <Label htmlFor="fee-max">Maximum Fee (₹)</Label>
                    <Input
                      id="fee-max"
                      type="number"
                      value={profile.fees_max}
                      readOnly={!editMode}
                      className={!editMode ? "bg-gray-800 border-gray-700" : ""}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="availability">Availability Status</Label>
                  <Select value={profile.availability} disabled={!editMode}>
                    <SelectTrigger
                      className={!editMode ? "bg-gray-800 border-gray-700" : ""}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="busy">Busy</SelectItem>
                      <SelectItem value="unavailable">Unavailable</SelectItem>
                    </SelectContent>
                  </Select>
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
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="calendar-url">Calendar Integration URL</Label>
                  <Input
                    id="calendar-url"
                    placeholder="https://calendar.google.com/..."
                    value={profile.calendar_url || ""}
                    className="bg-gray-800 border-gray-700"
                  />
                  <p className="text-sm text-gray-400 mt-1">
                    Connect your calendar to show real-time availability
                  </p>
                </div>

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
                        Email notifications for new messages
                      </span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded"
                      />
                      <span className="text-sm text-gray-300">
                        Email notifications for booking requests
                      </span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-300">
                        SMS notifications for urgent requests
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
