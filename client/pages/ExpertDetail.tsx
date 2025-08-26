import React from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, Star, MapPin, Phone, Mail, Calendar, MessageCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { AuthHeader } from '../components/AuthHeader';

export default function ExpertDetail() {
  const { id } = useParams();

  // Mock expert data - in a real app, this would be fetched based on the ID
  const expert = {
    id: id || '1',
    name: 'John Smith',
    title: 'Senior Lighting Designer',
    avatar: '/placeholder.svg',
    rating: 4.9,
    reviews: 127,
    location: 'Los Angeles, CA',
    phone: '+1 (555) 123-4567',
    email: 'john.smith@example.com',
    hourlyRate: '$150',
    specialties: ['Concert Lighting', 'Theater Design', 'LED Systems'],
    bio: 'With over 15 years of experience in lighting design, I specialize in creating immersive experiences for concerts, theater productions, and corporate events. My expertise includes advanced LED systems, color theory, and sustainable lighting solutions.',
    experience: '15+ years',
    completedProjects: 250,
    availability: 'Available this week'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthHeader />
      
      <div className="container mx-auto px-4 py-8">
        <Button 
          variant="ghost" 
          className="mb-6"
          onClick={() => window.history.back()}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Experts
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Expert Profile Card */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={expert.avatar} alt={expert.name} />
                    <AvatarFallback>{expert.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-2xl">{expert.name}</CardTitle>
                    <p className="text-muted-foreground text-lg">{expert.title}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{expert.rating}</span>
                        <span className="text-muted-foreground">({expert.reviews} reviews)</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{expert.location}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Specialties</h3>
                    <div className="flex flex-wrap gap-2">
                      {expert.specialties.map((specialty) => (
                        <Badge key={specialty} variant="secondary">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">About</h3>
                    <p className="text-muted-foreground">{expert.bio}</p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-medium">Experience</h4>
                      <p className="text-muted-foreground">{expert.experience}</p>
                    </div>
                    <div>
                      <h4 className="font-medium">Projects Completed</h4>
                      <p className="text-muted-foreground">{expert.completedProjects}</p>
                    </div>
                    <div>
                      <h4 className="font-medium">Hourly Rate</h4>
                      <p className="text-muted-foreground">{expert.hourlyRate}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact & Booking Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{expert.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{expert.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{expert.availability}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Book This Expert</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" size="lg">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Consultation
                </Button>
                <Button variant="outline" className="w-full" size="lg">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
                <div className="text-center text-sm text-muted-foreground">
                  Response time: Usually within 2 hours
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
