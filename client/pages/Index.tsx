import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, MapPin, DollarSign, Calendar, ArrowRight, Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { fieldsOfExpertise, getPopularProfessionals, getNewProfessionals } from '@shared/mockData';

export default function Index() {
  const [searchQuery, setSearchQuery] = useState('');
  const popularProfessionals = getPopularProfessionals();
  const newProfessionals = getNewProfessionals();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Navigate to directory with search query
    window.location.href = `/directory?q=${encodeURIComponent(searchQuery)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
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
            <Link to="/directory" className="text-gray-600 hover:text-gray-900 transition-colors">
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

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="mb-8">
            <Badge className="mb-4 bg-blue-100 text-blue-800 hover:bg-blue-100">
              <Users className="w-4 h-4 mr-2" />
              Trusted by 500+ Organizations
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent leading-tight">
              Find the Perfect Expert for Your Event
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Connect with world-class professionals, speakers, and performers. From AI experts to dance instructors, 
              find the right talent for your lectures, workshops, and cultural events.
            </p>
          </div>

          {/* Hero Search */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12">
            <div className="relative flex">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="What topic are you looking for? (e.g., AI, Dance, Psychology)"
                  className="pl-12 pr-4 py-4 text-lg border-2 border-gray-200 rounded-l-xl focus:border-blue-500 focus:ring-0"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button 
                type="submit"
                size="lg"
                className="px-8 rounded-l-none rounded-r-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                Search Experts
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </form>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">1,200+</div>
              <div className="text-gray-600">Verified Experts</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">50+</div>
              <div className="text-gray-600">Fields of Expertise</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">98%</div>
              <div className="text-gray-600">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Fields of Expertise */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Explore Fields of Expertise
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover experts across diverse domains, from cutting-edge technology to creative arts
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
                  <CardContent className="p-6">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl ${field.color} flex items-center justify-center text-2xl`}>
                      {field.icon}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {field.name}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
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
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Top-Rated Professionals
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Meet some of our highest-rated experts who consistently deliver exceptional experiences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {popularProfessionals.map((professional) => (
              <Link key={professional.id} to={`/professional/${professional.id}`} className="group">
                <Card className="hover:shadow-xl transition-all duration-300 group-hover:scale-105 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="relative">
                      <img
                        src={professional.photo}
                        alt={professional.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-white/90 text-gray-800 hover:bg-white/90">
                          <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                          {professional.rating}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {professional.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {professional.bio}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center text-sm text-gray-500">
                          <MapPin className="w-4 h-4 mr-2" />
                          {professional.location}
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <DollarSign className="w-4 h-4 mr-2" />
                          ₹{professional.fees_min.toLocaleString('en-IN')} - ₹{professional.fees_max.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-3">
                        {professional.topics.slice(0, 2).map((topic) => (
                          <Badge key={topic} variant="secondary" className="text-xs">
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
              <Button size="lg" variant="outline" className="border-2 border-blue-200 hover:bg-blue-50">
                View All Professionals
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* New Professionals */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Newest Experts
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Fresh talent bringing innovative perspectives to your events
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {newProfessionals.map((professional) => (
              <Link key={professional.id} to={`/professional/${professional.id}`} className="group">
                <Card className="hover:shadow-lg transition-all duration-300 group-hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src={professional.photo} alt={professional.name} />
                        <AvatarFallback>{professional.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                          {professional.name}
                        </h3>
                        <p className="text-sm text-gray-500">{professional.location}</p>
                        {professional.rating && (
                          <div className="flex items-center mt-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
                            <span className="text-sm text-gray-600">{professional.rating}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                      {professional.bio}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {professional.topics.slice(0, 3).map((topic) => (
                        <Badge key={topic} variant="secondary" className="text-xs">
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
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Find Your Perfect Expert?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of organizations who trust ExpertConnect to find exceptional talent for their events
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/directory">
              <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
                Browse Experts
                <Search className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/submit">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600">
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
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">ExpertConnect</span>
              </div>
              <p className="text-gray-400 mb-4">
                Connecting organizations with world-class professionals for exceptional events and experiences.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Organizers</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/directory" className="hover:text-white transition-colors">Find Experts</Link></li>
                <li><Link to="/how-it-works" className="hover:text-white transition-colors">How it Works</Link></li>
                <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Experts</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/submit" className="hover:text-white transition-colors">Join as Expert</Link></li>
                <li><Link to="/expert-resources" className="hover:text-white transition-colors">Resources</Link></li>
                <li><Link to="/success-stories" className="hover:text-white transition-colors">Success Stories</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ExpertConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
