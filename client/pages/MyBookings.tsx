import React from 'react';
import { Calendar, Clock, MapPin, User, Phone, Star } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { AuthHeader } from '../components/AuthHeader';

export default function MyBookings() {
  // Mock bookings data
  const bookings = [
    {
      id: '1',
      expert: {
        name: 'John Smith',
        title: 'Senior Lighting Designer',
        avatar: '/placeholder.svg',
        rating: 4.9
      },
      service: 'Concert Lighting Consultation',
      date: '2024-01-15',
      time: '2:00 PM - 4:00 PM',
      location: 'Studio A, Downtown LA',
      status: 'confirmed',
      price: '$300'
    },
    {
      id: '2',
      expert: {
        name: 'Sarah Johnson',
        title: 'Sound Engineer',
        avatar: '/placeholder.svg',
        rating: 4.8
      },
      service: 'Audio System Setup',
      date: '2024-01-20',
      time: '10:00 AM - 2:00 PM',
      location: 'Event Center, Beverly Hills',
      status: 'pending',
      price: '$450'
    },
    {
      id: '3',
      expert: {
        name: 'Mike Chen',
        title: 'Stage Manager',
        avatar: '/placeholder.svg',
        rating: 4.7
      },
      service: 'Production Planning',
      date: '2024-01-10',
      time: '1:00 PM - 3:00 PM',
      location: 'Virtual Meeting',
      status: 'completed',
      price: '$200'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthHeader />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Bookings</h1>
          <p className="text-muted-foreground">Manage your scheduled consultations and services</p>
        </div>

        <div className="space-y-6">
          {bookings.map((booking) => (
            <Card key={booking.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={booking.expert.avatar} alt={booking.expert.name} />
                      <AvatarFallback>
                        {booking.expert.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{booking.service}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-muted-foreground">with</span>
                        <span className="font-medium">{booking.expert.name}</span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm">{booking.expert.rating}</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{booking.expert.title}</p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(booking.status)}>
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{new Date(booking.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{booking.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{booking.location}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-lg font-semibold">{booking.price}</div>
                  <div className="flex gap-2">
                    {booking.status === 'confirmed' && (
                      <>
                        <Button variant="outline" size="sm">
                          <Phone className="h-4 w-4 mr-2" />
                          Contact Expert
                        </Button>
                        <Button variant="outline" size="sm">
                          Reschedule
                        </Button>
                        <Button variant="destructive" size="sm">
                          Cancel
                        </Button>
                      </>
                    )}
                    {booking.status === 'pending' && (
                      <>
                        <Button variant="outline" size="sm">
                          Modify Request
                        </Button>
                        <Button variant="destructive" size="sm">
                          Cancel
                        </Button>
                      </>
                    )}
                    {booking.status === 'completed' && (
                      <>
                        <Button variant="outline" size="sm">
                          Leave Review
                        </Button>
                        <Button variant="outline" size="sm">
                          Book Again
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {bookings.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium mb-2">No bookings yet</h3>
            <p className="text-muted-foreground mb-4">Start by finding an expert in our directory</p>
            <Button>Browse Experts</Button>
          </div>
        )}
      </div>
    </div>
  );
}
