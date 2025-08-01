import { Link } from 'react-router-dom';
import { ArrowLeft, Construction, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface PlaceholderPageProps {
  title: string;
  description: string;
  suggestions?: string[];
}

export default function PlaceholderPage({ 
  title, 
  description, 
  suggestions = [] 
}: PlaceholderPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white">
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
            <Button variant="outline" size="sm">Sign In</Button>
            <Button size="sm" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              Get Started
            </Button>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <Card>
            <CardContent className="p-12">
              <div className="w-16 h-16 mx-auto mb-6 bg-blue-100 rounded-full flex items-center justify-center">
                <Construction className="w-8 h-8 text-blue-600" />
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{title}</h1>
              <p className="text-lg text-gray-600 mb-8">{description}</p>

              {suggestions.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    What you can do right now:
                  </h3>
                  <ul className="text-left space-y-2 text-gray-600">
                    {suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start">
                        <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/">
                  <Button variant="outline">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Homepage
                  </Button>
                </Link>
                <Link to="/directory">
                  <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                    Browse Experts
                  </Button>
                </Link>
              </div>

              <p className="text-sm text-gray-500 mt-8">
                Need something specific? Continue prompting our AI assistant to build this page for you!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Specific placeholder components for different pages
export const HowItWorksPage = () => (
  <PlaceholderPage
    title="How It Works"
    description="Learn how ExpertConnect makes finding and booking professionals simple and secure."
    suggestions={[
      "Browse our directory of verified professionals",
      "Use filters to find experts that match your needs",
      "Contact professionals directly through our platform",
      "Book with confidence using our secure booking system"
    ]}
  />
);

export const ContactPage = () => (
  <PlaceholderPage
    title="Contact Us"
    description="Get in touch with our team for support, partnerships, or general inquiries."
    suggestions={[
      "Email us at support@expertconnect.com",
      "Call our support line during business hours",
      "Check our FAQ section for common questions",
      "Follow us on social media for updates"
    ]}
  />
);

export const HelpPage = () => (
  <PlaceholderPage
    title="Help Center"
    description="Find answers to common questions and learn how to make the most of ExpertConnect."
    suggestions={[
      "Browse our comprehensive FAQ section",
      "Watch tutorial videos on how to use the platform",
      "Learn about our booking and payment processes",
      "Contact support for personalized assistance"
    ]}
  />
);

export const PricingPage = () => (
  <PlaceholderPage
    title="Pricing"
    description="Transparent pricing for organizations and professionals using ExpertConnect."
    suggestions={[
      "Free to browse and contact experts",
      "Small platform fee on successful bookings",
      "No monthly subscriptions or hidden costs",
      "Premium features available for frequent users"
    ]}
  />
);

export const PrivacyPage = () => (
  <PlaceholderPage
    title="Privacy Policy"
    description="Learn how we protect your data and respect your privacy on ExpertConnect."
    suggestions={[
      "We use industry-standard security measures",
      "Your personal information is never sold to third parties",
      "You control what information is visible in your profile",
      "Contact us with any privacy concerns"
    ]}
  />
);

export const ExpertResourcesPage = () => (
  <PlaceholderPage
    title="Expert Resources"
    description="Tools and resources to help professionals succeed on ExpertConnect."
    suggestions={[
      "Tips for creating an attractive profile",
      "Best practices for client communication",
      "Guidance on pricing your services",
      "Marketing strategies to increase bookings"
    ]}
  />
);

export const SuccessStoriesPage = () => (
  <PlaceholderPage
    title="Success Stories"
    description="Inspiring stories from professionals and organizations using ExpertConnect."
    suggestions={[
      "Read case studies from successful collaborations",
      "Learn how experts have grown their businesses",
      "See testimonials from satisfied organizations",
      "Get inspired by diverse professional journeys"
    ]}
  />
);
