// Experts Directory with Search, Filtering, and Sorting
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { AuthHeader } from '../components/AuthHeader';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { 
  Search, 
  Star, 
  MapPin, 
  DollarSign, 
  Filter,
  SortAsc,
  SortDesc,
  Users,
  Clock,
  Verified
} from 'lucide-react';

interface Expert {
  id: string;
  user_id: string;
  title: string;
  expertise_areas: string[];
  experience_years: number;
  hourly_rate: number;
  currency: string;
  languages: string[];
  rating: number;
  total_bookings: number;
  is_available: boolean;
  is_verified: boolean;
  profiles: {
    full_name: string;
    avatar_url: string;
    location: string;
    bio: string;
  };
}

export default function Experts() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [filteredExperts, setFilteredExperts] = useState<Expert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExpertise, setSelectedExpertise] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [sortOrder, setSortOrder] = useState('desc');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [showFilters, setShowFilters] = useState(false);

  // Get unique values for filters
  const [allExpertiseAreas, setAllExpertiseAreas] = useState<string[]>([]);
  const [allLocations, setAllLocations] = useState<string[]>([]);

  useEffect(() => {
    loadExperts();
  }, []);

  useEffect(() => {
    filterAndSortExperts();
  }, [experts, searchQuery, selectedExpertise, selectedLocation, sortBy, sortOrder, priceRange]);

  const loadExperts = async () => {
    try {
      const { data, error } = await supabase
        .from('expert_profiles')
        .select(`
          *,
          profiles!inner (
            full_name,
            avatar_url,
            location,
            bio
          )
        `)
        .eq('is_available', true)
        .order('rating', { ascending: false });

      if (error) {
        console.error('Error loading experts:', error);
        return;
      }

      setExperts(data || []);
      
      // Extract unique values for filters
      const expertiseAreas = new Set<string>();
      const locations = new Set<string>();
      
      data?.forEach(expert => {
        expert.expertise_areas?.forEach(area => expertiseAreas.add(area));
        if (expert.profiles.location) {
          locations.add(expert.profiles.location);
        }
      });
      
      setAllExpertiseAreas(Array.from(expertiseAreas).sort());
      setAllLocations(Array.from(locations).sort());
    } catch (error) {
      console.error('Error loading experts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortExperts = () => {
    let filtered = [...experts];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(expert =>
        expert.profiles.full_name.toLowerCase().includes(query) ||
        expert.title.toLowerCase().includes(query) ||
        expert.profiles.bio?.toLowerCase().includes(query) ||
        expert.expertise_areas.some(area => area.toLowerCase().includes(query))
      );
    }

    // Expertise filter
    if (selectedExpertise) {
      filtered = filtered.filter(expert =>
        expert.expertise_areas.includes(selectedExpertise)
      );
    }

    // Location filter
    if (selectedLocation) {
      filtered = filtered.filter(expert =>
        expert.profiles.location === selectedLocation
      );
    }

    // Price range filter
    filtered = filtered.filter(expert =>
      expert.hourly_rate >= priceRange.min && expert.hourly_rate <= priceRange.max
    );

    // Sort
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'rating':
          aValue = a.rating;
          bValue = b.rating;
          break;
        case 'price':
          aValue = a.hourly_rate;
          bValue = b.hourly_rate;
          break;
        case 'experience':
          aValue = a.experience_years;
          bValue = b.experience_years;
          break;
        case 'bookings':
          aValue = a.total_bookings;
          bValue = b.total_bookings;
          break;
        case 'name':
          aValue = a.profiles.full_name;
          bValue = b.profiles.full_name;
          break;
        default:
          aValue = a.rating;
          bValue = b.rating;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredExperts(filtered);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedExpertise('');
    setSelectedLocation('');
    setPriceRange({ min: 0, max: 1000 });
    setSortBy('rating');
    setSortOrder('desc');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <AuthHeader currentPage="experts" />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <AuthHeader currentPage="experts" />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Find Expert Professionals</h1>
          <p className="text-gray-400 text-lg">
            Connect with verified experts across various fields and industries
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-gray-900 rounded-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by name, title, or expertise..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-800 border-gray-600 text-white"
              />
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="border-gray-600"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 bg-gray-800 border-gray-600">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="experience">Experience</SelectItem>
                  <SelectItem value="bookings">Bookings</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="border-gray-600"
              >
                {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Expertise Area</label>
                  <Select value={selectedExpertise} onValueChange={setSelectedExpertise}>
                    <SelectTrigger className="bg-gray-800 border-gray-600">
                      <SelectValue placeholder="Any expertise" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      <SelectItem value="">Any expertise</SelectItem>
                      {allExpertiseAreas.map(area => (
                        <SelectItem key={area} value={area}>{area}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger className="bg-gray-800 border-gray-600">
                      <SelectValue placeholder="Any location" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      <SelectItem value="">Any location</SelectItem>
                      {allLocations.map(location => (
                        <SelectItem key={location} value={location}>{location}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Price Range: ${priceRange.min} - ${priceRange.max}/hour
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, min: parseInt(e.target.value) || 0 }))}
                      className="bg-gray-800 border-gray-600"
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, max: parseInt(e.target.value) || 1000 }))}
                      className="bg-gray-800 border-gray-600"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-4">
                <div className="text-sm text-gray-400">
                  Showing {filteredExperts.length} of {experts.length} experts
                </div>
                <Button variant="outline" onClick={clearFilters} size="sm">
                  Clear Filters
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {filteredExperts.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold mb-2">No experts found</h3>
            <p className="text-gray-400 mb-4">Try adjusting your search criteria</p>
            <Button onClick={clearFilters} variant="outline">
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExperts.map((expert) => (
              <Link key={expert.id} to={`/expert/${expert.id}`}>
                <Card className="bg-gray-900 border-gray-700 hover:bg-gray-800 transition-colors cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4 mb-4">
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={expert.profiles.avatar_url} />
                        <AvatarFallback className="bg-blue-600 text-white">
                          {expert.profiles.full_name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{expert.profiles.full_name}</h3>
                          {expert.is_verified && (
                            <Verified className="w-4 h-4 text-blue-400" />
                          )}
                        </div>
                        <p className="text-blue-400 text-sm">{expert.title}</p>
                        <div className="flex items-center mt-1">
                          <Star className="w-4 h-4 text-yellow-400 mr-1" />
                          <span className="text-sm">{expert.rating.toFixed(1)}</span>
                          <span className="text-gray-400 text-sm ml-2">({expert.total_bookings})</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                      {expert.profiles.bio}
                    </p>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {expert.expertise_areas.slice(0, 3).map((area) => (
                        <Badge key={area} variant="secondary" className="text-xs">
                          {area}
                        </Badge>
                      ))}
                      {expert.expertise_areas.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{expert.expertise_areas.length - 3} more
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-400">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {expert.profiles.location || 'Remote'}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {expert.experience_years}y exp
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-700">
                      <div className="flex items-center text-green-400 font-semibold">
                        <DollarSign className="w-4 h-4 mr-1" />
                        ${expert.hourly_rate}/hour
                      </div>
                      <Badge className="bg-green-600 text-white">
                        Available
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
