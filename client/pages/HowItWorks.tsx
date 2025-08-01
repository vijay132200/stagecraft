import { Link } from 'react-router-dom';
import { 
  Search, UserPlus, MessageCircle, Calendar, CheckCircle, 
  Sparkles, Star, Shield, Clock, Users, ArrowRight,
  Target, Zap, Heart, Award, TrendingUp, Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function HowItWorks() {
  const steps = [
    {
      icon: Search,
      title: "Search & Discover",
      description: "Browse our curated directory of verified professionals across 50+ fields of expertise.",
      details: [
        "Use our intelligent search to find experts by topic, location, or expertise",
        "Filter by budget, availability, ratings, and experience level",
        "View detailed profiles with portfolios, reviews, and specializations"
      ],
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: UserPlus,
      title: "Connect & Compare",
      description: "Review expert profiles, ratings, and testimonials to find your perfect match.",
      details: [
        "Compare multiple experts side-by-side with detailed metrics",
        "Read authentic reviews from previous clients and organizations",
        "Check real-time availability and pricing for your event dates"
      ],
      color: "from-purple-500 to-purple-600"
    },
    {
      icon: MessageCircle,
      title: "Chat & Discuss",
      description: "Start a conversation to discuss your requirements and expectations.",
      details: [
        "Send direct messages to clarify your event needs and goals",
        "Schedule video calls for detailed planning and collaboration",
        "Get personalized proposals and custom pricing for your event"
      ],
      color: "from-green-500 to-green-600"
    },
    {
      icon: Calendar,
      title: "Book & Confirm",
      description: "Secure your expert with our simple and protected booking system.",
      details: [
        "Choose your preferred dates and confirm availability instantly",
        "Make secure payments with our encrypted payment processing",
        "Receive booking confirmations and automatic calendar invitations"
      ],
      color: "from-orange-500 to-orange-600"
    }
  ];

  const features = [
    {
      icon: Shield,
      title: "Verified Professionals",
      description: "All experts undergo a rigorous verification process including background checks and credential validation."
    },
    {
      icon: Star,
      title: "Quality Guaranteed",
      description: "Our review system ensures only the highest-rated professionals maintain active profiles."
    },
    {
      icon: Clock,
      title: "Real-Time Availability",
      description: "See live availability calendars and book experts instantly without back-and-forth emails."
    },
    {
      icon: Users,
      title: "Dedicated Support",
      description: "Our team provides 24/7 support to ensure your events run smoothly from planning to execution."
    }
  ];

  const benefits = [
    {
      icon: Target,
      title: "For Organizations",
      points: [
        "Access 1,200+ verified experts across all industries",
        "Save 70% time compared to traditional booking methods",
        "Get competitive pricing with transparent fee structures",
        "Enjoy secure payments and comprehensive insurance coverage"
      ]
    },
    {
      icon: Zap,
      title: "For Experts",
      points: [
        "Reach thousands of potential clients and organizations",
        "Set your own rates and manage your availability",
        "Build your reputation with our review and rating system",
        "Get paid securely with same-day payment processing"
      ]
    }
  ];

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
            <Link to="/how-it-works" className="text-blue-600 font-medium">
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
          <Badge className="mb-4 bg-blue-100 text-blue-800 hover:bg-blue-100">
            <Globe className="w-4 h-4 mr-2" />
            Trusted by 500+ Organizations
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent leading-tight">
            How ExpertConnect Works
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Discover how thousands of organizations use ExpertConnect to find and book world-class experts 
            for their events, workshops, and educational programs in just a few simple steps.
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">1,200+</div>
              <div className="text-gray-600 text-sm">Verified Experts</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">98%</div>
              <div className="text-gray-600 text-sm">Success Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">24h</div>
              <div className="text-gray-600 text-sm">Avg Response</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">50+</div>
              <div className="text-gray-600 text-sm">Expertise Fields</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Steps */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Simple. Fast. Reliable.
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              From discovery to booking, our streamlined process makes finding the perfect expert effortless
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <Card className="h-full hover:shadow-lg transition-all duration-300 border-2 hover:border-blue-200">
                  <CardHeader className="text-center pb-4">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-r ${step.color} flex items-center justify-center`}>
                      <step.icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="text-sm font-bold text-gray-500 mb-2">STEP {index + 1}</div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4 text-center">{step.description}</p>
                    <ul className="space-y-2 text-sm text-gray-600">
                      {step.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
                
                {/* Arrow for desktop */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-20 -right-4 z-10">
                    <ArrowRight className="w-8 h-8 text-gray-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose ExpertConnect?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We're not just a marketplace - we're your partner in creating exceptional experiences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-all duration-300">
                <CardContent className="p-6">
                  <div className="w-12 h-12 mx-auto mb-4 bg-blue-100 rounded-xl flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {benefits.map((benefit, index) => (
              <Card key={index} className="h-full">
                <CardHeader>
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <benefit.icon className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-xl">{benefit.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {benefit.points.map((point, idx) => (
                      <li key={idx} className="flex items-start">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700">{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-16 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Trusted by Leading Organizations
          </h2>
          <p className="text-xl mb-12 opacity-90">
            Join thousands of successful events powered by ExpertConnect
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">847</div>
              <div className="opacity-90">Successful Events</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">₹14.5L</div>
              <div className="opacity-90">Total Bookings Value</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">4.9⭐</div>
              <div className="opacity-90">Average Rating</div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 mb-12">
            <div className="flex items-center justify-center mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400 mr-1" />
              ))}
            </div>
            <blockquote className="text-lg italic mb-4">
              "ExpertConnect transformed how we book speakers for our conferences. The quality of experts 
              and the ease of booking has made our events consistently outstanding."
            </blockquote>
            <div className="font-semibold">Dr. Priya Sharma</div>
            <div className="opacity-75">Event Director, Tech Summit India</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of organizations who trust ExpertConnect to find exceptional talent for their events
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/directory">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Search className="w-5 h-5 mr-2" />
                Find Your Expert
              </Button>
            </Link>
            <Link to="/submit">
              <Button size="lg" variant="outline" className="border-2 border-blue-200 hover:bg-blue-50">
                <UserPlus className="w-5 h-5 mr-2" />
                Join as Expert
              </Button>
            </Link>
          </div>
          
          <div className="mt-12 flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
              No Hidden Fees
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
              Instant Booking
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
              24/7 Support
            </div>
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
