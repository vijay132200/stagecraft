import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Star,
  MapPin,
  IndianRupee,
  Calendar,
  ArrowRight,
  Users,
  Shield,
  Zap,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  fieldsOfExpertise,
  getPopularProfessionals,
  getNewProfessionals,
} from "@shared/mockData";
import {
  getAllExperts,
  getAllUsers,
  getAllBookings,
} from "@shared/completeDatabase";
import { AuthHeader } from "@/components/AuthHeader";
import { useAuth } from "@/contexts/AuthContext";

export default function Index() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState({
    totalExperts: 0,
    totalUsers: 0,
    totalBookings: 0,
    fieldsCount: fieldsOfExpertise.length,
  });

  const popularProfessionals = getPopularProfessionals();
  const newProfessionals = getNewProfessionals();

  useEffect(() => {
    // Get real data from database
    const experts = getAllExperts();
    const users = getAllUsers();
    const bookings = getAllBookings();

    setStats({
      totalExperts: experts.length,
      totalUsers: users.length,
      totalBookings: bookings.length,
      fieldsCount: fieldsOfExpertise.length,
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Navigate to directory with search query using React Router
    navigate(`/directory?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <AuthHeader currentPage="home" />

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="mb-8">
            <Badge className="mb-4 bg-blue-100 text-blue-800 hover:bg-blue-100">
              <Users className="w-4 h-4 mr-2" />
              Trusted by {stats.totalUsers} Organizations
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white leading-tight">
              Find the Perfect Expert for Your Event
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Connect with world-class professionals, speakers, and performers.
              From AI experts to dance instructors, find the right talent for
              your lectures, workshops, and cultural events.
            </p>
          </div>

          {/* Hero Search */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12">
            <div className="flex flex-col sm:flex-row rounded-xl overflow-hidden border-2 border-gray-700 bg-gray-800">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="What topic are you looking for?"
                  className="pl-12 pr-4 py-4 text-base sm:text-lg border-0 bg-transparent text-white rounded-none focus:ring-0 focus:outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="px-8 py-4 sm:rounded-none rounded-b-xl bg-white text-black hover:bg-gray-200 border-0 mt-0 sm:mt-0"
              >
                <span className="sm:hidden">Search</span>
                <span className="hidden sm:inline">Search Experts</span>
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </form>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                {stats.totalExperts}
              </div>
              <div className="text-gray-400">Verified Experts</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                {stats.fieldsCount}
              </div>
              <div className="text-gray-400">Fields of Expertise</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                {stats.totalBookings > 0 ? "100%" : "-"}
              </div>
              <div className="text-gray-400">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Fields of Expertise */}
      <section className="py-16 px-4 bg-gray-900">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Explore Fields of Expertise
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Discover experts across diverse domains, from cutting-edge
              technology to creative arts
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {fieldsOfExpertise.map((field) => (
              <Link
                key={field.id}
                to={`/directory?field=${field.id}`}
                className="group"
              >
                <Card className="text-center hover:shadow-lg transition-all duration-300 group-hover:scale-105 border-2 hover:border-blue-200">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors">
                      {field.name}
                    </h3>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {field.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Professionals */}
      <section className="py-16 px-4 bg-black">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Top-Rated Professionals
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Meet some of our highest-rated experts who consistently deliver
              exceptional experiences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {popularProfessionals.map((professional) => (
              <Link
                key={professional.id}
                to={`/professional/${professional.id}`}
                className="group"
              >
                <Card className="hover:shadow-xl transition-all duration-300 group-hover:scale-105 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="relative">
                      <img
                        src={professional.photo}
                        alt={professional.name}
                        className="w-full h-48 object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg text-white mb-2 group-hover:text-blue-400 transition-colors">
                        {professional.name}
                      </h3>
                      <p className="text-sm text-gray-300 mb-3 line-clamp-2">
                        {professional.bio}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center text-sm text-gray-400">
                          <MapPin className="w-4 h-4 mr-2" />
                          {professional.location}
                        </div>
                        <div className="flex items-center text-sm text-gray-400">
                          <IndianRupee className="w-4 h-4 mr-2" />₹
                          {professional.fees_min.toLocaleString("en-IN")} - ₹
                          {professional.fees_max.toLocaleString("en-IN")}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-3">
                        {professional.topics.slice(0, 2).map((topic) => (
                          <Badge
                            key={topic}
                            variant="secondary"
                            className="text-xs"
                          >
                            {topic}
                          </Badge>
                        ))}
                        {professional.topics.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{professional.topics.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/directory">
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-blue-200 hover:bg-blue-50"
              >
                View All Professionals
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* New Professionals */}
      <section className="py-16 px-4 bg-gray-900">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Newest Experts
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Fresh talent bringing innovative perspectives to your events
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {newProfessionals.map((professional) => (
              <Link
                key={professional.id}
                to={`/professional/${professional.id}`}
                className="group"
              >
                <Card className="hover:shadow-lg transition-all duration-300 group-hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <Avatar className="w-16 h-16">
                        <AvatarImage
                          src={professional.photo}
                          alt={professional.name}
                        />
                        <AvatarFallback>
                          {professional.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-lg text-white group-hover:text-blue-400 transition-colors">
                          {professional.name}
                        </h3>
                        <p className="text-sm text-gray-400">
                          {professional.location}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-300 mb-4 line-clamp-3">
                      {professional.bio}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {professional.topics.slice(0, 3).map((topic) => (
                        <Badge
                          key={topic}
                          variant="secondary"
                          className="text-xs"
                        >
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-black text-white border-t border-gray-800">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">
            Ready to Find Your Perfect Expert?
          </h2>
          <p className="text-xl mb-8 text-gray-300">
            Connect with verified experts and professionals for your events and
            projects
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/directory">
              <Button
                size="lg"
                className="bg-white text-black hover:bg-gray-200"
              >
                Browse Experts
                <Search className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/integration-demo">
              <Button
                size="lg"
                variant="outline"
                className="border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-black"
              >
                Integration Demo
                <Zap className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/submit">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-black"
              >
                Become an Expert
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <span className="stagecraft-brand text-xl">STAGECRAFT</span>
              </div>
              <p className="text-gray-400 mb-4">
                Connecting organizations with world-class professionals for
                exceptional events and experiences.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Organizers</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link
                    to="/directory"
                    className="hover:text-white transition-colors"
                  >
                    Find Experts
                  </Link>
                </li>
                <li>
                  <Link
                    to="/how-it-works"
                    className="hover:text-white transition-colors"
                  >
                    How it Works
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Experts</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link
                    to="/submit"
                    className="hover:text-white transition-colors"
                  >
                    Join as Expert
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link
                    to="/contact"
                    className="hover:text-white transition-colors"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/help"
                    className="hover:text-white transition-colors"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 StageCraft. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
