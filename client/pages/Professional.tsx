import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Star,
  MapPin,
  IndianRupee,
  Calendar,
  Globe,
  MessageCircle,
  Clock,
  Award,
  Languages,
  Shield,
  ArrowLeft,
  Heart,
  Share2,
  Mail,
  Phone,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { fieldsOfExpertise } from "@shared/mockData";
import {
  getExpertById,
  getExperts,
  trackEvent,
  createBooking,
} from "@shared/supabaseIntegration";
import { useAuth } from "@/contexts/AuthContext";
import {
  isValidUUID,
  validateBookingData,
  safeParseInt,
} from "@shared/validation";

export default function Professional() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isBookmarkFavorite, setIsBookmarkFavorite] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [professional, setProfessional] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingData, setBookingData] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    organization: "",
    eventType: "",
    audienceSize: "",
    budgetRange: "",
  });
  const [similarExperts, setSimilarExperts] = useState([]);

  // Fetch expert data from Supabase
  useEffect(() => {
    const fetchExpert = async () => {
      if (!id) {
        setError("No expert ID provided");
        setLoading(false);
        return;
      }

      // Validate ID format - allow both UUIDs and simple IDs for flexibility
      if (!id || id.trim().length === 0) {
        setError("Invalid expert ID format");
        setLoading(false);
        return;
      }

      // Convert simple numeric/string IDs to UUID format if needed
      let expertId = id;
      if (!isValidUUID(id) && /^\d+$/.test(id)) {
        // Convert simple numeric ID to UUID format (pad with zeros)
        const padded = id.padStart(8, "0");
        expertId = `${padded.slice(0, 8)}-0000-0000-0000-${padded.padStart(12, "0")}`;
      }

      try {
        setLoading(true);
        setError(null);

        const result = await getExpertById(expertId);

        if (result.success && result.expert) {
          setProfessional(result.expert);
          // Track profile view
          await trackEvent("expert_profile_view", {
            expertId: id,
            expertName: result.expert.name,
            userId: user?.id,
          });

          // Fetch similar experts
          const similarResult = await getExperts({
            status: "approved",
            field: result.expert.field_of_expertise,
          });
          if (similarResult.success) {
            // Filter out current expert and limit to 2
            const similar = similarResult.experts
              .filter((expert) => expert.id !== id)
              .slice(0, 2);
            setSimilarExperts(similar);
          }
        } else {
          setError(result.error || "Expert not found");
        }
      } catch (err: any) {
        console.error("Failed to load expert:", err);
        setError(err.message || "Failed to load expert profile");
      } finally {
        setLoading(false);
      }
    };

    fetchExpert();
  }, [id, user?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <h1 className="text-xl font-bold text-white mb-2">
            Loading expert profile...
          </h1>
          <p className="text-gray-300">Please wait</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            Error loading profile
          </h1>
          <p className="text-gray-300 mb-4">{error}</p>
          <div className="space-x-4">
            <Button onClick={() => window.location.reload()}>Try Again</Button>
            <Link to="/directory">
              <Button variant="outline">Back to Directory</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!professional) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            Professional not found
          </h1>
          <Link to="/directory">
            <Button>Back to Directory</Button>
          </Link>
        </div>
      </div>
    );
  }

  const fieldInfo = fieldsOfExpertise.find(
    (f) => f.id === professional.field_of_expertise,
  );

  const BookingForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Your Name*</Label>
          <Input
            id="name"
            placeholder="Enter your name"
            value={bookingData.clientName}
            onChange={(e) =>
              setBookingData({ ...bookingData, clientName: e.target.value })
            }
            required
          />
        </div>
        <div>
          <Label htmlFor="email">Email*</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={bookingData.clientEmail}
            onChange={(e) =>
              setBookingData({ ...bookingData, clientEmail: e.target.value })
            }
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            placeholder="Your phone number"
            value={bookingData.clientPhone}
            onChange={(e) =>
              setBookingData({ ...bookingData, clientPhone: e.target.value })
            }
          />
        </div>
        <div>
          <Label htmlFor="date">Preferred Date</Label>
          <Input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="organization">Organization</Label>
        <Input
          id="organization"
          placeholder="Your organization name"
          value={bookingData.organization}
          onChange={(e) =>
            setBookingData({ ...bookingData, organization: e.target.value })
          }
        />
      </div>
      <div>
        <Label htmlFor="event-type">Event Type*</Label>
        <Input
          id="event-type"
          placeholder="e.g., Workshop, Keynote, Consultation"
          value={bookingData.eventType}
          onChange={(e) =>
            setBookingData({ ...bookingData, eventType: e.target.value })
          }
          required
        />
      </div>
      <div>
        <Label htmlFor="audience">Expected Audience Size</Label>
        <Input
          id="audience"
          type="number"
          placeholder="Number of attendees"
          value={bookingData.audienceSize}
          onChange={(e) =>
            setBookingData({ ...bookingData, audienceSize: e.target.value })
          }
        />
      </div>
      <div>
        <Label htmlFor="budget">Budget Range</Label>
        <Input
          id="budget"
          placeholder={`₹${professional.fees_min.toLocaleString("en-IN")} - ₹${professional.fees_max.toLocaleString("en-IN")}`}
          value={bookingData.budgetRange}
          onChange={(e) =>
            setBookingData({ ...bookingData, budgetRange: e.target.value })
          }
        />
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          placeholder="Tell us about your event and requirements..."
          value={bookingMessage}
          onChange={(e) => setBookingMessage(e.target.value)}
          rows={4}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-black/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <span className="stagecraft-brand text-xl">STAGECRAFT</span>
          </Link>
          <nav className="flex items-center space-x-4 md:space-x-8">
            <div className="hidden md:flex items-center space-x-8">
              <Link
                to="/directory"
                className="text-gray-300 hover:text-white transition-colors"
              >
                Find Experts
              </Link>
              <Link
                to="/submit"
                className="text-gray-300 hover:text-white transition-colors"
              >
                Join as Expert
              </Link>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-gray-600 text-white hover:bg-gray-800"
            >
              Sign In
            </Button>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-300 mb-6">
          <Link
            to="/directory"
            className="hover:text-blue-600 flex items-center"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Directory
          </Link>
          <span>/</span>
          <span className="text-white">{professional.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Profile Header */}
            <Card>
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-shrink-0">
                    <Avatar className="w-32 h-32">
                      <AvatarImage
                        src={
                          professional.avatar ||
                          "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNkMWQ1ZGIiIHJ4PSIyNCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCA2MCkiPjxzdmcgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz48L2c+PC9zdmc+"
                        }
                        alt={professional.name}
                      />
                      <AvatarFallback className="text-2xl">
                        {professional.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                      <div>
                        <h1 className="text-3xl font-bold text-white mb-2">
                          {professional.name}
                        </h1>
                        <div className="flex items-center gap-4 mb-4">
                          {fieldInfo && (
                            <Badge
                              className={`${fieldInfo.color} text-white hover:${fieldInfo.color}`}
                            >
                              {fieldInfo.icon} {fieldInfo.name}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setIsBookmarkFavorite(!isBookmarkFavorite)
                          }
                        >
                          <Heart
                            className={`w-4 h-4 ${isBookmarkFavorite ? "fill-red-500 text-red-500" : ""}`}
                          />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center text-gray-300">
                        <MapPin className="w-4 h-4 mr-2" />
                        {professional.location}
                      </div>
                      <div className="flex items-center text-gray-300">
                        <Clock className="w-4 h-4 mr-2" />
                        {professional.experience_years} years exp.
                      </div>
                      <div className="flex items-center text-gray-300">
                        <Languages className="w-4 h-4 mr-2" />
                        {professional.languages?.join(", ")}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* About */}
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-200 leading-relaxed">
                  {professional.bio}
                </p>
              </CardContent>
            </Card>

            {/* Expertise & Topics */}
            <Card>
              <CardHeader>
                <CardTitle>Areas of Expertise</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {professional.topics.map((topic) => (
                    <Badge
                      key={topic}
                      variant="secondary"
                      className="text-sm py-1 px-3"
                    >
                      {topic}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Social Links */}
            {professional.social_links.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Connect</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {professional.social_links.map((link) => (
                      <Button
                        key={link.platform}
                        variant="outline"
                        size="sm"
                        asChild
                      >
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Globe className="w-4 h-4 mr-2" />
                          {link.platform}
                        </a>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reviews Section (Placeholder) */}
            <Card>
              <CardHeader>
                <CardTitle>Reviews & Testimonials</CardTitle>
                <CardDescription>
                  What organizations say about working with {professional.name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Mock reviews */}
                  <div className="border-l-4 border-blue-500 pl-4">
                    <div className="flex items-center mb-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-yellow-400 text-yellow-400"
                          />
                        ))}
                      </div>
                      <span className="ml-2 text-sm text-gray-300">
                        Harvard Business School
                      </span>
                    </div>
                    <p className="text-gray-200 italic">
                      "Exceptional presentation on {professional.topics[0]}.
                      Engaging, knowledgeable, and perfectly tailored to our
                      audience."
                    </p>
                  </div>
                  <Separator />
                  <div className="border-l-4 border-green-500 pl-4">
                    <div className="flex items-center mb-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-yellow-400 text-yellow-400"
                          />
                        ))}
                      </div>
                      <span className="ml-2 text-sm text-gray-300">
                        TechCorp Summit
                      </span>
                    </div>
                    <p className="text-gray-200 italic">
                      "Outstanding workshop delivery. Clear, practical insights
                      that our team immediately implemented."
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Booking Card */}
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Book This Expert
                </CardTitle>
                <CardDescription>
                  Available {professional.availability_start} -{" "}
                  {professional.availability_end}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <IndianRupee className="w-5 h-5 text-gray-300 mr-2" />
                    <span className="text-sm text-gray-300">Fee Range</span>
                  </div>
                  <span className="font-semibold">
                    ₹{professional.fees_min.toLocaleString("en-IN")} - ₹
                    {professional.fees_max.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Availability Status */}
                <div
                  className={`p-4 rounded-lg border-2 ${professional.availability === "available" ? "bg-green-50 border-green-200" : "bg-orange-50 border-orange-200"}`}
                >
                  <div className="flex items-center mb-2">
                    <div
                      className={`w-3 h-3 rounded-full mr-2 ${professional.availability === "available" ? "bg-green-500" : "bg-orange-500"}`}
                    ></div>
                    <span
                      className={`font-medium ${professional.availability === "available" ? "text-green-800" : "text-orange-800"}`}
                    >
                      {professional.availability === "available"
                        ? "Currently Available"
                        : professional.availability === "busy"
                          ? "Currently Busy"
                          : "Unavailable"}
                    </span>
                  </div>
                  <div className="text-sm text-gray-300 space-y-1">
                    {professional.availability === "available" ? (
                      <p>
                        Available until{" "}
                        {professional.availability_end
                          ? new Date(
                              professional.availability_end,
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                          : "Contact for availability"}
                      </p>
                    ) : (
                      <>
                        <p>
                          Next available:{" "}
                          {professional.availability_start
                            ? new Date(
                                professional.availability_start,
                              ).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              })
                            : "Contact for availability"}
                        </p>
                        {professional.availability_end && (
                          <p>
                            Available until:{" "}
                            {new Date(
                              professional.availability_end,
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                        <Calendar className="w-4 h-4 mr-2" />
                        Book Now
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Book {professional.name}</DialogTitle>
                        <DialogDescription>
                          Fill out the form below and we'll connect you with{" "}
                          {professional.name} to discuss your event.
                        </DialogDescription>
                      </DialogHeader>
                      <BookingForm />
                      <div className="flex gap-2 mt-6">
                        <Button
                          className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                          onClick={async () => {
                            try {
                              // Validate booking data
                              const validation = validateBookingData({
                                clientName: bookingData.clientName,
                                clientEmail: bookingData.clientEmail,
                                eventType: bookingData.eventType,
                                audienceSize: bookingData.audienceSize,
                              });

                              if (!validation.isValid) {
                                toast({
                                  title: "Invalid Information",
                                  description: validation.errors.join(", "),
                                  variant: "destructive",
                                });
                                return;
                              }

                              // Check if user is authenticated for database bookings
                              if (!user?.id || !isAuthenticated) {
                                toast({
                                  title: "Authentication Required",
                                  description:
                                    "Please sign in to send booking requests",
                                  variant: "destructive",
                                });
                                // Navigate to login or show auth dialog
                                return;
                              }

                              // Parse audience size safely
                              const audienceSize = bookingData.audienceSize
                                ? safeParseInt(bookingData.audienceSize)
                                : undefined;

                              // Create booking in Supabase
                              const result = await createBooking({
                                client_id: user.id, // Now guaranteed to be a valid UUID
                                expert_id: professional.id,
                                client_name: bookingData.clientName,
                                client_email: bookingData.clientEmail,
                                client_phone:
                                  bookingData.clientPhone || undefined,
                                organization:
                                  bookingData.organization || undefined,
                                event_type: bookingData.eventType,
                                event_date: selectedDate || undefined,
                                audience_size: audienceSize,
                                budget_range:
                                  bookingData.budgetRange || undefined,
                                message: bookingMessage || undefined,
                                status: "pending",
                              });

                              if (result.success) {
                                // Track booking event
                                await trackEvent("booking_created", {
                                  expertId: professional.id,
                                  expertName: professional.name,
                                  eventType: bookingData.eventType,
                                  userId: user.id,
                                });

                                toast({
                                  title: "Booking Request Sent!",
                                  description:
                                    "The expert will contact you soon to confirm details.",
                                });

                                // Reset form
                                setBookingData({
                                  clientName: "",
                                  clientEmail: "",
                                  clientPhone: "",
                                  organization: "",
                                  eventType: "",
                                  audienceSize: "",
                                  budgetRange: "",
                                });
                                setSelectedDate("");
                                setBookingMessage("");
                              } else {
                                console.error(
                                  "Booking creation failed:",
                                  result.error,
                                );
                                toast({
                                  title: "Booking Failed",
                                  description:
                                    result.error ||
                                    "Failed to send booking request. Please try again.",
                                  variant: "destructive",
                                });
                              }
                            } catch (error: any) {
                              console.error("Booking error:", error);
                              toast({
                                title: "Error",
                                description:
                                  "Failed to send booking request. Please try again.",
                                variant: "destructive",
                              });
                            }
                          }}
                        >
                          Send Booking Request
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={(event) => {
                      // Create a custom event to initiate chat
                      const chatEvent = new CustomEvent("initiate-chat", {
                        detail: {
                          participantId: professional.id,
                          participantName: professional.name,
                          participantType: "expert",
                          participantAvatar: professional.avatar,
                        },
                      });
                      window.dispatchEvent(chatEvent);

                      // Show brief visual feedback
                      const button = event?.currentTarget as HTMLButtonElement;
                      if (button) {
                        const originalText = button.textContent;
                        button.textContent = "✓ Chat Started";
                        button.classList.add("bg-green-600");
                        setTimeout(() => {
                          button.textContent = originalText;
                          button.classList.remove("bg-green-600");
                        }, 2000);
                      }
                    }}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Start Chat
                  </Button>

                  <div className="grid grid-cols-1 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        alert(
                          "Email functionality coming soon! Please use the booking form to contact the expert.",
                        )
                      }
                    >
                      <Mail className="w-4 h-4 mr-1" />
                      Email
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="text-center text-sm text-gray-400">
                  <div className="flex items-center justify-center mb-2">
                    <Award className="w-4 h-4 mr-1" />
                    Verified Professional
                  </div>
                  <p>Response time: Usually within 24 hours</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">At a Glance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-300">Experience</span>
                  <span className="font-medium text-white">
                    {professional.experience_years} years
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Languages</span>
                  <span className="font-medium text-white">
                    {professional.languages?.length}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Similar Experts */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Similar Experts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {similarExperts.map((expert) => (
                    <Link
                      key={expert.id}
                      to={`/professional/${expert.id}`}
                      className="block"
                    >
                      <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={expert.avatar} alt={expert.name} />
                          <AvatarFallback>
                            {expert.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-white truncate">
                            {expert.name}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {expert.topics?.[0] || expert.field_of_expertise}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
