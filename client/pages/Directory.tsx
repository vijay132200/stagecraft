import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, MapPin, DollarSign, Star, Calendar, Sparkles, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { mockProfessionals, fieldsOfExpertise, searchProfessionals } from '@shared/mockData';
import { Professional } from '@shared/types';

export default function Directory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedField, setSelectedField] = useState(searchParams.get('field') || 'all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [feeRange, setFeeRange] = useState([0, 2000000]);
  const [sortBy, setSortBy] = useState('rating');

  // Filter professionals based on current filters
  const filteredProfessionals = useMemo(() => {
    let results = mockProfessionals.filter(professional => {
      const matchesQuery = !searchQuery || 
        professional.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        professional.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
        professional.topics.some(topic => topic.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesField = !selectedField || selectedField === 'all' || professional.field_of_expertise === selectedField;
      const matchesLocation = !selectedLocation || selectedLocation === 'all' || professional.location.toLowerCase().includes(selectedLocation.toLowerCase());
      const matchesFees = professional.fees_min >= feeRange[0] && professional.fees_max <= feeRange[1];
      
      return matchesQuery && matchesField && matchesLocation && matchesFees && professional.profile_status === 'approved';
    });

    // Sort results
    switch (sortBy) {
      case 'rating':
        return results.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case 'price-low':
        return results.sort((a, b) => a.fees_min - b.fees_min);
      case 'price-high':
        return results.sort((a, b) => b.fees_min - a.fees_min);
      case 'experience':
        return results.sort((a, b) => (b.experience_years || 0) - (a.experience_years || 0));
      default:
        return results;
    }
  }, [searchQuery, selectedField, selectedLocation, feeRange, sortBy]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Update URL params
    const params = new URLSearchParams(searchParams);
    if (searchQuery) {
      params.set('q', searchQuery);
    } else {
      params.delete('q');
    }
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedField('all');
    setSelectedLocation('all');
    setFeeRange([0, 2000000]);
    setSearchParams(new URLSearchParams());
  };

  const locations = [...new Set(mockProfessionals.map(p => p.location.split(',')[1]?.trim() || p.location))];

  const FilterPanel = ({ isMobile = false }) => (
    <div className={`space-y-6 ${isMobile ? 'p-0' : 'p-6 bg-white rounded-lg border'}`}>
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">Field of Expertise</label>
        <Select value={selectedField} onValueChange={setSelectedField}>
          <SelectTrigger>
            <SelectValue placeholder="All fields" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All fields</SelectItem>
            {fieldsOfExpertise.map(field => (
              <SelectItem key={field.id} value={field.id}>
                {field.icon} {field.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">Location</label>
        <Select value={selectedLocation} onValueChange={setSelectedLocation}>
          <SelectTrigger>
            <SelectValue placeholder="All locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All locations</SelectItem>
            {locations.map(location => (
              <SelectItem key={location} value={location}>
                {location}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-3 block">
          Fee Range: ₹{feeRange[0].toLocaleString('en-IN')} - ₹{feeRange[1].toLocaleString('en-IN')}
        </label>
        <Slider
          value={feeRange}
          onValueChange={setFeeRange}
          max={2000000}
          step={50000}
          className="w-full"
        />
      </div>

      <Button variant="outline" onClick={clearFilters} className="w-full">
        Clear Filters
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              ExpertConnect
            </span>
          </Link>
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/directory" className="text-blue-600 font-medium">
              Find Experts
            </Link>
            <Link to="/submit" className="text-gray-600 hover:text-gray-900 transition-colors">
              Join as Expert
            </Link>
            <Link to="/how-it-works" className="text-gray-600 hover:text-gray-900 transition-colors">
              How it Works
            </Link>
            <Button variant="outline" size="sm">Sign In</Button>
            <Button size="sm" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              Get Started
            </Button>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Find Your Perfect Expert
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Browse our curated directory of professionals across all fields
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mb-6">
            <div className="relative flex">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search by name, topic, or expertise..."
                  className="pl-12 pr-4 py-3 border-2 border-gray-200 rounded-l-lg focus:border-blue-500 focus:ring-0"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button 
                type="submit"
                className="px-6 rounded-l-none rounded-r-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                Search
              </Button>
            </div>
          </form>

          {/* Results Info & Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-gray-600">
              Showing {filteredProfessionals.length} experts
              {searchQuery && ` for "${searchQuery}"`}
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Sort by:</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">Rating</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="experience">Experience</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {/* Mobile Filter Button */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="md:hidden">
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Filter Experts</SheetTitle>
                    <SheetDescription>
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
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Filters
              </h3>
              <FilterPanel />
            </div>
          </div>

          {/* Professionals Grid */}
          <div className="lg:col-span-3">
            {filteredProfessionals.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No experts found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your filters or search terms</p>
                <Button onClick={clearFilters} variant="outline">
                  Clear all filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProfessionals.map((professional) => (
                  <Link key={professional.id} to={`/professional/${professional.id}`} className="group">
                    <Card className="hover:shadow-xl transition-all duration-300 group-hover:scale-[1.02] overflow-hidden h-full">
                      <CardContent className="p-0">
                        <div className="relative">
                          <img
                            src={professional.photo}
                            alt={professional.name}
                            className="w-full h-48 object-cover"
                          />
                          <div className="absolute top-3 right-3 flex gap-2">
                            {professional.rating && (
                              <Badge className="bg-white/90 text-gray-800 hover:bg-white/90">
                                <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                                {professional.rating}
                              </Badge>
                            )}
                          </div>
                          <div className="absolute top-3 left-3">
                            <Badge className="bg-blue-600 hover:bg-blue-600">
                              {fieldsOfExpertise.find(f => f.id === professional.field_of_expertise)?.icon} 
                              {fieldsOfExpertise.find(f => f.id === professional.field_of_expertise)?.name}
                            </Badge>
                          </div>
                        </div>
                        <div className="p-5">
                          <h3 className="font-semibold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                            {professional.name}
                          </h3>
                          <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                            {professional.bio}
                          </p>
                          
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center text-sm text-gray-500">
                              <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                              {professional.location}
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <DollarSign className="w-4 h-4 mr-2 flex-shrink-0" />
                              ₹{professional.fees_min.toLocaleString('en-IN')} - ₹{professional.fees_max.toLocaleString('en-IN')}
                            </div>
                            {professional.experience_years && (
                              <div className="flex items-center text-sm text-gray-500">
                                <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                                {professional.experience_years} years experience
                              </div>
                            )}
                            <div className="flex items-center text-sm">
                              <div className={`w-2 h-2 rounded-full mr-2 ${professional.currently_available ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                              <span className={`font-medium ${professional.currently_available ? 'text-green-700' : 'text-orange-700'}`}>
                                {professional.currently_available ? 'Available Now' : `Next: ${professional.next_available_date ? new Date(professional.next_available_date).toLocaleDateString('en-IN') : 'TBD'}`}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1 mb-4">
                            {professional.topics.slice(0, 3).map((topic) => (
                              <Badge key={topic} variant="secondary" className="text-xs">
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
                            {professional.reviews_count && (
                              <span className="text-sm text-gray-500">
                                {professional.reviews_count} reviews
                              </span>
                            )}
                            <div className="flex gap-1">
                              {professional.languages?.slice(0, 2).map((lang) => (
                                <Badge key={lang} variant="outline" className="text-xs">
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
            {filteredProfessionals.length > 0 && filteredProfessionals.length >= 12 && (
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
