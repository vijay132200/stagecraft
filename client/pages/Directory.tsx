import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  MapPin,
  IndianRupee,
  Calendar,
  Shield,
  SlidersHorizontal,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  fieldsOfExpertise,
} from "@shared/mockData";
import {
  getExperts,
  trackEvent,
  DatabaseExpert
} from "@shared/supabaseIntegration";
import { useAuth } from "@/contexts/AuthContext";
import { EmptyStateMessage } from "@/components/EmptyStateMessage";

export default function Directory() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedField, setSelectedField] = useState(
    searchParams.get("field") || "all",
  );
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [feeRange, setFeeRange] = useState([0, 2000000]);
  const [sortBy, setSortBy] = useState("experience");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [experts, setExperts] = useState<DatabaseExpert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState("");

  // Fetch experts from Supabase
  useEffect(() => {
    const fetchExperts = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getExperts({
          status: 'approved', // Only show approved experts
          field: selectedField !== 'all' ? selectedField : undefined,
          location: selectedLocation !== 'all' ? selectedLocation : undefined,
          search: searchQuery || undefined
        });

        if (result.success) {
          setExperts(result.experts);
          // Track search if there's a query
          if (searchQuery) {
            await trackEvent('expert_search', {
              query: searchQuery,
              field: selectedField,
              location: selectedLocation,
              resultsCount: result.experts.length,
              userId: user?.id
            });
          }
        } else {
          setError(result.error || 'Failed to load experts');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load experts');
      } finally {
        setLoading(false);
      }
    };

    fetchExperts();
  }, [searchQuery, selectedField, selectedLocation, user?.id]);

  // Enhanced filtering logic (client-side for fee range, availability, and sorting)
  const filteredProfessionals = useMemo(() => {
    return experts.filter((expert) => {
      // Fee range filter
      const matchesFeeRange = expert.fees_min <= feeRange[1] &&
        expert.fees_max >= feeRange[0];

      // Availability filter
      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && expert.availability === "available") ||
        (availabilityFilter === "busy" && expert.availability !== "available");

      // Date filter (if needed)
      const matchesDate = !dateFilter ||
        expert.availability === "available" ||
        (expert.availability_start && new Date(expert.availability_start) >= new Date(dateFilter));

      return matchesFeeRange && matchesAvailability && matchesDate;
    }).sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "experience":
          return b.experience_years - a.experience_years;
        case "price-low":
          return a.fees_min - b.fees_min;
        case "price-high":
          return b.fees_max - a.fees_max;
        case "location":
          return a.location.localeCompare(b.location);
        default:
          return 0;
      }
    });
  }, [
    experts,
    feeRange,
    availabilityFilter,
    dateFilter,
    sortBy,
  ]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Update URL params
    const params = new URLSearchParams(searchParams);
    if (searchQuery) {
      params.set("q", searchQuery);
    } else {
      params.delete("q");
    }
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedField("all");
    setSelectedLocation("all");
    setFeeRange([0, 2000000]);
    setAvailabilityFilter("all");
    setDateFilter("");
    setSearchParams(new URLSearchParams());
  };

  const locations = [
    ...new Set(
      experts.map(
        (expert) => expert.location.split(",")[1]?.trim() || expert.location,
      ),
    ),
  ];

  const FilterPanel = ({ isMobile = false }) => (
    <div
      className={`space-y-6 ${isMobile ? "p-0" : "p-6 bg-gray-800 rounded-lg border border-gray-700"}`}
    >
      <div>
        <label className="text-sm font-medium text-gray-300 mb-2 block">
          Field of Expertise
        </label>
        <Select value={selectedField} onValueChange={setSelectedField}>
          <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
            <SelectValue placeholder="All fields" />
          </SelectTrigger>
          <SelectContent className="bg-gray-700 border-gray-600">
            <SelectItem value="all" className="text-white hover:bg-gray-600">
              All fields
            </SelectItem>
            {fieldsOfExpertise.map((field) => (
              <SelectItem
                key={field.id}
                value={field.id}
                className="text-white hover:bg-gray-600"
              >
                {field.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-300 mb-2 block">
          Location
        </label>
        <Select value={selectedLocation} onValueChange={setSelectedLocation}>
          <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
            <SelectValue placeholder="All locations" />
          </SelectTrigger>
          <SelectContent className="bg-gray-700 border-gray-600">
            <SelectItem value="all" className="text-white hover:bg-gray-600">
              All locations
            </SelectItem>
            {locations.map((location) => (
              <SelectItem
                key={location}
                value={location}
                className="text-white hover:bg-gray-600"
              >
                {location}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-300 mb-3 block">
          Fee Range: ₹{feeRange[0].toLocaleString("en-IN")} - ₹
          {feeRange[1].toLocaleString("en-IN")}
        </label>
        <Slider
          value={feeRange}
          onValueChange={setFeeRange}
          max={2000000}
          step={50000}
          className="w-full"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-300 mb-2 block">
          Availability
        </label>
        <Select
          value={availabilityFilter}
          onValueChange={setAvailabilityFilter}
        >
          <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
            <SelectValue placeholder="All availability" />
          </SelectTrigger>
          <SelectContent className="bg-gray-700 border-gray-600">
            <SelectItem value="all" className="text-white hover:bg-gray-600">
              All
            </SelectItem>
            <SelectItem
              value="available"
              className="text-white hover:bg-gray-600"
            >
              Available Now
            </SelectItem>
            <SelectItem
              value="unavailable"
              className="text-white hover:bg-gray-600"
            >
              Not Available
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-300 mb-2 block">
          Available From Date
        </label>
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="bg-gray-700 border-gray-600 text-white"
        />
      </div>

      <Button
        variant="outline"
        onClick={clearFilters}
        className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white"
      >
        Clear Filters
      </Button>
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
              <Link to="/directory" className="text-white font-medium">
                Find Experts
              </Link>
              <Link
                to="/submit"
                className="text-gray-300 hover:text-white transition-colors"
              >
                Join as Expert
              </Link>
              <Link
                to="/how-it-works"
                className="text-gray-300 hover:text-white transition-colors"
              >
                How it Works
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
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Find Your Perfect Expert
          </h1>
          <p className="text-lg text-gray-300 mb-6">
            Browse our curated directory of professionals across all fields
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mb-6">
            <div className="flex flex-col sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search by name, topic, or expertise..."
                  className="pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg sm:rounded-l-lg sm:rounded-r-none focus:border-blue-500 focus:ring-0"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                className="px-6 mt-2 sm:mt-0 rounded-lg sm:rounded-l-none sm:rounded-r-lg bg-blue-600 hover:bg-blue-700 text-white"
              >
                Search
              </Button>
            </div>
          </form>

          {/* Results Info & Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-gray-300">
              Showing {filteredProfessionals.length} experts
              {searchQuery && ` for "${searchQuery}"`}
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-300">Sort by:</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-32 bg-gray-700 border-gray-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    <SelectItem
                      value="experience"
                      className="text-white hover:bg-gray-600"
                    >
                      Experience
                    </SelectItem>
                    <SelectItem
                      value="price-low"
                      className="text-white hover:bg-gray-600"
                    >
                      Price: Low to High
                    </SelectItem>
                    <SelectItem
                      value="price-high"
                      className="text-white hover:bg-gray-600"
                    >
                      Price: High to Low
                    </SelectItem>
                    <SelectItem
                      value="name"
                      className="text-white hover:bg-gray-600"
                    >
                      Name
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {/* Mobile Filter Button */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="md:hidden border-gray-600 text-gray-300 hover:bg-gray-700"
                  >
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent className="bg-gray-900 border-gray-700">
                  <SheetHeader>
                    <SheetTitle className="text-white">
                      Filter Experts
                    </SheetTitle>
                    <SheetDescription className="text-gray-300">
                      Refine your search to find the perfect expert
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterPanel isMobile={true} />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Filters Sidebar */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <h3 className="text-lg font-semibold text-gray-300 mb-4 flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Filters
              </h3>
              <FilterPanel />
            </div>
          </div>

          {/* Professionals Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-700 rounded-full flex items-center justify-center animate-pulse">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Loading experts...
                </h3>
                <p className="text-gray-300">
                  Finding the perfect experts for you
                </p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <Search className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Error loading experts
                </h3>
                <p className="text-gray-300 mb-4">
                  {error}
                </p>
                <Button onClick={() => window.location.reload()}>
                  Try Again
                </Button>
              </div>
            ) : filteredProfessionals.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-700 rounded-full flex items-center justify-center">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-300 mb-2">
                  No experts found
                </h3>
                {experts.length === 0 ? (
                  <div className="space-y-4">
                    <p className="text-gray-400 mb-4">
                      The database appears to be empty. Please add mock data to Supabase.
                    </p>
                    <div className="bg-gray-800 p-4 rounded-lg text-left max-w-md mx-auto">
                      <h4 className="text-white font-semibold mb-2">Quick Setup:</h4>
                      <ol className="text-sm text-gray-300 space-y-1">
                        <li>1. Go to your Supabase Dashboard</li>
                        <li>2. Open Table Editor → SQL Editor</li>
                        <li>3. Run the SQL from mock-data.sql file</li>
                        <li>4. Refresh this page</li>
                      </ol>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-gray-400 mb-4">
                      Try adjusting your filters or search terms
                    </p>
                    <Button onClick={clearFilters} variant="outline">
                      Clear all filters
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProfessionals.map((professional) => (
                  <Link
                    key={professional.id}
                    to={`/professional/${professional.id}`}
                    className="group"
                  >
                    <Card className="hover:shadow-xl transition-all duration-300 group-hover:scale-[1.02] overflow-hidden h-full">
                      <CardContent className="p-0">
                        <div className="relative">
                          <img
                            src={professional.avatar || "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNkMWQ1ZGIiIHJ4PSIyNCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCA2MCkiPjxzdmcgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz48L2c+PC9zdmc+"}
                            alt={professional.name}
                            className="w-full h-48 object-cover"
                          />

                          <div className="absolute top-3 left-3">
                            <Badge className="bg-blue-600 hover:bg-blue-600">
                              {
                                fieldsOfExpertise.find(
                                  (f) =>
                                    f.id === professional.field_of_expertise,
                                )?.icon
                              }
                              {
                                fieldsOfExpertise.find(
                                  (f) =>
                                    f.id === professional.field_of_expertise,
                                )?.name
                              }
                            </Badge>
                          </div>
                        </div>
                        <div className="p-5">
                          <h3 className="font-semibold text-lg text-gray-200 mb-2 group-hover:text-blue-400 transition-colors">
                            {professional.name}
                          </h3>
                          <p className="text-sm text-gray-300 mb-4 line-clamp-3">
                            {professional.bio}
                          </p>

                          <div className="space-y-2 mb-4">
                            <div className="flex items-center text-sm text-gray-400">
                              <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                              {professional.location}
                            </div>
                            <div className="flex items-center text-sm text-gray-400">
                              <IndianRupee className="w-4 h-4 mr-2 flex-shrink-0" />
                              ₹{professional.fees_min.toLocaleString("en-IN")} -
                              ₹{professional.fees_max.toLocaleString("en-IN")}
                            </div>
                            {professional.experience_years && (
                              <div className="flex items-center text-sm text-gray-400">
                                <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                                {professional.experience_years} years experience
                              </div>
                            )}
                            <div className="flex items-center text-sm">
                              <div
                                className={`w-2 h-2 rounded-full mr-2 ${professional.availability === "available" ? "bg-green-500" : "bg-orange-500"}`}
                              ></div>
                              <span
                                className={`font-medium ${professional.availability === "available" ? "text-green-700" : "text-orange-700"}`}
                              >
                                {professional.availability === "available"
                                  ? "Available Now"
                                  : professional.availability === "busy"
                                    ? "Currently Busy"
                                    : "Unavailable"}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1 mb-4">
                            {professional.topics.slice(0, 3).map((topic) => (
                              <Badge
                                key={topic}
                                variant="secondary"
                                className="text-xs"
                              >
                                {topic}
                              </Badge>
                            ))}
                            {professional.topics.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{professional.topics.length - 3}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex gap-1">
                              {professional.languages
                                ?.slice(0, 2)
                                .map((lang) => (
                                  <Badge
                                    key={lang}
                                    variant="outline"
                                    className="text-xs"
                                  >
                                    {lang}
                                  </Badge>
                                ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}

            {/* Load More Button (placeholder) */}
            {filteredProfessionals.length > 0 &&
              filteredProfessionals.length >= 12 && (
                <div className="text-center mt-12">
                  <Button variant="outline" size="lg">
                    Load More Experts
                  </Button>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
