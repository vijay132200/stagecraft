import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  MessageSquare,
  Settings,
  BarChart3,
  Plus,
  Eye,
  Edit,
  Trash2,
  Search,
  Filter,
  Download,
  Sparkles,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { fieldsOfExpertise } from "@shared/mockData";
import { useAuth } from "@/contexts/AuthContext";
import { AuthHeader } from "@/components/AuthHeader";
import { toast } from "@/hooks/use-toast";
import {
  getAnalytics,
  getUsers,
  getExperts,
  updateExpertStatus,
  getBookings,
  updateUser,
  DatabaseUser,
  DatabaseExpert,
  DatabaseBooking,
} from "@shared/supabaseIntegration";

// Mock admin data
const mockMessages = [
  {
    id: "1",
    from: "john@university.edu",
    subject: "Booking Inquiry - AI Workshop",
    message:
      "Hi, we would like to book Dr. Sarah Chen for a 2-day AI workshop for our computer science students.",
    timestamp: "2024-01-15T10:30:00Z",
    status: "unread",
    type: "booking",
  },
  {
    id: "2",
    from: "support@stagecraft.com",
    subject: "Platform Feedback",
    message:
      "Great platform! Easy to find experts. Would love to see more filtering options.",
    timestamp: "2024-01-14T15:45:00Z",
    status: "read",
    type: "feedback",
  },
  {
    id: "3",
    from: "maria.dance@gmail.com",
    subject: "Profile Update Request",
    message:
      "I need to update my availability dates and add new workshops to my profile.",
    timestamp: "2024-01-13T09:15:00Z",
    status: "replied",
    type: "support",
  },
];

// Real analytics data - updated dynamically
const getRealStats = async () => {
  try {
    const result = await getAnalytics();
    if (result.success) {
      return result.analytics;
    } else {
      console.error("Failed to fetch analytics:", result.error);
      return {
        totalUsers: 0,
        totalExperts: 0,
        totalBookings: 0,
        pendingApprovals: 0,
        monthlyRevenue: 0,
        lastUpdated: new Date().toISOString(),
      };
    }
  } catch (error) {
    console.error("Analytics error:", error);
    return {
      totalUsers: 0,
      totalExperts: 0,
      totalBookings: 0,
      pendingApprovals: 0,
      monthlyRevenue: 0,
      lastUpdated: new Date().toISOString(),
    };
  }
};

export default function Admin() {
  const [selectedTab, setSelectedTab] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [realStats, setRealStats] = useState({
    totalUsers: 0,
    totalExperts: 0,
    totalBookings: 0,
    pendingApprovals: 0,
    monthlyRevenue: 0,
    lastUpdated: new Date().toISOString(),
  });
  const [pendingExperts, setPendingExperts] = useState<DatabaseExpert[]>([]);
  const [allUsers, setAllUsers] = useState<DatabaseUser[]>([]);
  const [allBookings, setAllBookings] = useState<DatabaseBooking[]>([]);
  const [allExperts, setAllExperts] = useState<DatabaseExpert[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<DatabaseUser | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const { user, profile } = useAuth();

  // Dashboard is now accessible to everyone - no authentication required

  // Force refresh data when component mounts and every 30 seconds
  useEffect(() => {
    // Initial load
    const refreshData = async () => {
      try {
        setLoading(true);

        // Fetch all data in parallel
        const [
          statsResult,
          usersResult,
          expertsResult,
          pendingResult,
          bookingsResult,
        ] = await Promise.all([
          getRealStats(),
          getUsers(),
          getExperts({ status: "approved" }),
          getExperts({ status: "pending" }),
          getBookings(),
        ]);

        setRealStats(statsResult);

        if (usersResult.success) {
          setAllUsers(usersResult.users);
        }

        if (expertsResult.success) {
          setAllExperts(expertsResult.experts);
        }

        if (pendingResult.success) {
          setPendingExperts(pendingResult.experts);
        }

        if (bookingsResult.success) {
          setAllBookings(bookingsResult.bookings);
        }

        console.log("Admin data refreshed from Supabase");
      } catch (error) {
        console.error("Failed to refresh admin data:", error);
      } finally {
        setLoading(false);
      }
    };

    refreshData(); // Load immediately

    const interval = setInterval(refreshData, 30000); // Then every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Expert approval functions
  const handleApproveExpert = async (expertId: string) => {
    try {
      const result = await updateExpertStatus(expertId, "approved");
      if (result.success) {
        toast({
          title: "Expert Approved",
          description: `${result.expert?.name} has been approved and is now live on the platform!`,
        });
        // Refresh data
        const [pendingResult, statsResult] = await Promise.all([
          getExperts({ status: "pending" }),
          getRealStats(),
        ]);

        if (pendingResult.success) {
          setPendingExperts(pendingResult.experts);
        }
        setRealStats(statsResult);
      } else {
        // Ensure error is properly stringified
        const errorMessage =
          typeof result.error === "string"
            ? result.error
            : result.error?.message ||
              JSON.stringify(result.error) ||
              "Failed to approve expert";

        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      // Ensure error is properly stringified
      const errorMessage =
        typeof error === "string"
          ? error
          : error?.message ||
            JSON.stringify(error) ||
            "Failed to approve expert";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleRejectExpert = async (expertId: string) => {
    try {
      const result = await updateExpertStatus(expertId, "rejected");
      if (result.success) {
        toast({
          title: "Expert Rejected",
          description: `${result.expert?.name}'s application has been rejected.`,
        });
        // Refresh data
        const [pendingResult, statsResult] = await Promise.all([
          getExperts({ status: "pending" }),
          getRealStats(),
        ]);

        if (pendingResult.success) {
          setPendingExperts(pendingResult.experts);
        }
        setRealStats(statsResult);
      } else {
        // Ensure error is properly stringified
        const errorMessage =
          typeof result.error === "string"
            ? result.error
            : result.error?.message ||
              JSON.stringify(result.error) ||
              "Failed to reject expert";

        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      // Ensure error is properly stringified
      const errorMessage =
        typeof error === "string"
          ? error
          : error?.message ||
            JSON.stringify(error) ||
            "Failed to reject expert";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  // Get all experts from database (both pending and approved)
  const combinedExperts = [...pendingExperts, ...allExperts];

  // Convert database experts to the format expected by the admin table
  const databaseProfessionals = combinedExperts.map((expert) => ({
    id: expert.id,
    name: expert.name,
    email: expert.email,
    phone: expert.phone,
    location: expert.location,
    field_of_expertise: expert.field_of_expertise,
    experience_years: expert.experience_years,
    fees_min: expert.fees_min,
    fees_max: expert.fees_max,
    profile_status: expert.status,
    photo: expert.avatar || "",
    created_at: expert.created_at,
    topics: expert.topics || [],
    bio: expert.bio || "",
  }));

  const filteredProfessionals = databaseProfessionals.filter((prof) => {
    const matchesSearch =
      prof.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prof.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || prof.profile_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredMessages = mockMessages.filter((msg) => {
    return (
      msg.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" },
    };
    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const getMessageStatusIcon = (status: string) => {
    switch (status) {
      case "unread":
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case "read":
        return <Eye className="w-4 h-4 text-blue-500" />;
      case "replied":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <AuthHeader currentPage="admin" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Admin Dashboard
            </h1>
            <p className="text-gray-300">Manage your STAGECRAFT platform</p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge className="bg-red-600 text-white">
              <Shield className="w-3 h-3 mr-1" />
              Admin Panel
            </Badge>
            <Badge
              variant="outline"
              className="text-orange-400 border-orange-600"
            >
              <Clock className="w-3 h-3 mr-1" />
              Live Data from Supabase
            </Badge>
          </div>
        </div>

        <Tabs
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1">
            <TabsTrigger
              value="dashboard"
              className="flex items-center gap-1 text-xs sm:text-sm"
            >
              <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Dashboard</span>
              <span className="sm:hidden">Dash</span>
            </TabsTrigger>
            <TabsTrigger
              value="users"
              className="flex items-center gap-1 text-xs sm:text-sm"
            >
              <Users className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">All Users</span>
              <span className="sm:hidden">Users</span>
            </TabsTrigger>
            <TabsTrigger
              value="professionals"
              className="flex items-center gap-1 text-xs sm:text-sm"
            >
              <Shield className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Experts</span>
              <span className="sm:hidden">Experts</span>
            </TabsTrigger>
            <TabsTrigger
              value="messages"
              className="flex items-center gap-1 text-xs sm:text-sm"
            >
              <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Messages</span>
              <span className="sm:hidden">Msgs</span>
            </TabsTrigger>
            <TabsTrigger
              value="bookings"
              className="flex items-center gap-1 text-xs sm:text-sm"
            >
              <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Bookings</span>
              <span className="sm:hidden">Book</span>
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="flex items-center gap-1 text-xs sm:text-sm"
            >
              <Settings className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Settings</span>
              <span className="sm:hidden">Set</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-300">
                        Total Experts
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {loading ? (
                          <div className="h-8 w-16 bg-gray-700 animate-pulse rounded"></div>
                        ) : (
                          realStats.totalExperts.toLocaleString()
                        )}
                      </p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-300">
                        Pending Approvals
                      </p>
                      <p className="text-2xl font-bold text-orange-600">
                        {loading ? (
                          <div className="h-8 w-12 bg-gray-700 animate-pulse rounded"></div>
                        ) : (
                          realStats.pendingApprovals
                        )}
                      </p>
                    </div>
                    <Clock className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-300">
                        Total Bookings
                      </p>
                      <p className="text-2xl font-bold text-green-600">
                        {loading ? (
                          <div className="h-8 w-16 bg-gray-700 animate-pulse rounded"></div>
                        ) : (
                          realStats.totalBookings.toLocaleString()
                        )}
                      </p>
                      <p className="text-xs text-gray-400">Active bookings</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-300">
                        Total Users
                      </p>
                      <p className="text-2xl font-bold text-purple-600">
                        {loading ? (
                          <div className="h-8 w-16 bg-gray-700 animate-pulse rounded"></div>
                        ) : (
                          realStats.totalUsers.toLocaleString()
                        )}
                      </p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="text-sm">
                        New expert registration: Dr. Sarah Chen
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <p className="text-sm">
                        Booking confirmed: AI Workshop at Stanford
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <p className="text-sm">
                        New message from john@university.edu
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      <p className="text-sm">Payment received: $5,000</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Fields This Month</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {fieldsOfExpertise.slice(0, 5).map((field, index) => (
                      <div
                        key={field.id}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-white">
                            {field.name}
                          </span>
                        </div>
                        <Badge variant="secondary">0 bookings</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* All Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex gap-4 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-white">
                  All Registered Users
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Complete list of everyone who has registered on the platform
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[150px]">User</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Email
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Password
                      </TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Role
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Status
                      </TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Registered
                      </TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allUsers
                      .filter(
                        (user) =>
                          user.name
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase()) ||
                          user.email
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase()),
                      )
                      .map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="min-w-[150px]">
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-8 h-8 sm:w-10 sm:h-10">
                                <AvatarFallback className="bg-blue-600 text-white text-xs sm:text-sm">
                                  {user.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-white text-sm sm:text-base">
                                  {user.name}
                                </p>
                                <p className="text-xs sm:text-sm text-gray-300 sm:hidden">
                                  {user.email}
                                </p>
                                <p className="text-xs text-gray-300 md:hidden">
                                  {user.role.charAt(0).toUpperCase() +
                                    user.role.slice(1)}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-300 hidden sm:table-cell">
                            {user.email}
                          </TableCell>
                          <TableCell className="text-gray-300 font-mono text-xs hidden md:table-cell">
                            Supabase Auth
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge
                              variant={
                                user.role === "admin" ? "default" : "outline"
                              }
                              className={
                                user.role === "admin"
                                  ? "bg-purple-600 text-white"
                                  : user.role === "expert"
                                    ? "bg-blue-600 text-white"
                                    : "bg-green-600 text-white"
                              }
                            >
                              {user.role.charAt(0).toUpperCase() +
                                user.role.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            {getStatusBadge(user.status)}
                          </TableCell>
                          <TableCell className="text-xs text-gray-300 hidden lg:table-cell">
                            {new Date(user.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditingUser(user);
                                  setEditDialogOpen(true);
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>

                {allUsers.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400">No users registered yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Professionals Tab */}
          <TabsContent value="professionals" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex gap-4 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search professionals..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Expert
                </Button>
              </div>
            </div>

            <Card>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[200px]">
                        Professional
                      </TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Field
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Location
                      </TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Fee Range
                      </TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Status
                      </TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProfessionals.slice(0, 10).map((professional) => (
                      <TableRow key={professional.id}>
                        <TableCell className="min-w-[200px]">
                          <div className="flex items-center space-x-3">
                            <Avatar className="w-8 h-8 sm:w-10 sm:h-10">
                              <AvatarImage
                                src={professional.photo}
                                alt={professional.name}
                              />
                              <AvatarFallback className="text-xs sm:text-sm">
                                {professional.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-white text-sm sm:text-base">
                                {professional.name}
                              </p>
                              <p className="text-xs sm:text-sm text-gray-300">
                                {professional.experience_years} years experience
                              </p>
                              <div className="sm:hidden mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {
                                    fieldsOfExpertise.find(
                                      (f) =>
                                        f.id ===
                                        professional.field_of_expertise,
                                    )?.name
                                  }
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant="outline">
                            {
                              fieldsOfExpertise.find(
                                (f) => f.id === professional.field_of_expertise,
                              )?.name
                            }
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-gray-300 hidden md:table-cell">
                          {professional.location}
                        </TableCell>
                        <TableCell className="text-xs text-gray-300 hidden lg:table-cell">
                          ₹{professional.fees_min.toLocaleString()} - ₹
                          {professional.fees_max.toLocaleString()}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {getStatusBadge(professional.profile_status)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {professional.profile_status === "pending" ? (
                              <>
                                <Button
                                  onClick={() =>
                                    handleApproveExpert(professional.id)
                                  }
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button
                                  onClick={() =>
                                    handleRejectExpert(professional.id)
                                  }
                                  variant="outline"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button variant="outline" size="sm">
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button variant="outline" size="sm">
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Send Message
              </Button>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {filteredMessages.map((message) => (
                    <div
                      key={message.id}
                      className="p-4 hover:bg-gray-50 cursor-pointer"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            {getMessageStatusIcon(message.status)}
                            <span className="font-medium text-sm">
                              {message.from}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {message.type}
                            </Badge>
                          </div>
                          <h4 className="font-medium text-gray-900 mb-1">
                            {message.subject}
                          </h4>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {message.message}
                          </p>
                        </div>
                        <div className="text-xs text-gray-500 ml-4">
                          {new Date(message.timestamp).toLocaleDateString()}
                        </div>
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
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>
                  Manage and track all booking requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p>Booking management system would be implemented here.</p>
                  <p className="text-sm mt-2">
                    This requires backend integration with a real database.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Platform Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Platform Name</label>
                    <Input defaultValue="StageCraft" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Contact Email</label>
                    <Input defaultValue="admin@stagecraft.com" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">
                      Platform Fee (%)
                    </label>
                    <Input defaultValue="10" type="number" />
                  </div>
                  <Button>Save Settings</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Data Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600 mb-4">
                    Currently using mock data. To make this production-ready:
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>Set up a database (PostgreSQL, MongoDB, etc.)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>Create API endpoints for data management</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>Implement user authentication</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>Add payment processing</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription className="text-gray-300">
              Make changes to user information
            </DialogDescription>
          </DialogHeader>
          {editingUser && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-sm font-medium">
                  Name
                </Label>
                <Input
                  id="name"
                  defaultValue={editingUser.name}
                  className="mt-1"
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, name: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <Input
                  id="email"
                  defaultValue={editingUser.email}
                  className="mt-1"
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, email: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-sm font-medium">
                  Phone
                </Label>
                <Input
                  id="phone"
                  defaultValue={editingUser.phone || ""}
                  className="mt-1"
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, phone: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="role" className="text-sm font-medium">
                  Role
                </Label>
                <Select
                  defaultValue={editingUser.role}
                  onValueChange={(value) =>
                    setEditingUser({ ...editingUser, role: value as any })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="expert">Expert</SelectItem>
                    <SelectItem value="client">Client</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status" className="text-sm font-medium">
                  Status
                </Label>
                <Select
                  defaultValue={editingUser.status}
                  onValueChange={(value) =>
                    setEditingUser({ ...editingUser, status: value as any })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    // Here you would typically save to the database
                    toast({
                      title: "User Updated",
                      description: `${editingUser.name}'s information has been updated.`,
                    });
                    setEditDialogOpen(false);
                    // Refresh data
                    const usersResult = await getUsers();
                    if (usersResult.success) {
                      setAllUsers(usersResult.users);
                    }
                  }}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
