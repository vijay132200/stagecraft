// Builder.io Data Display Components for visual editor
import React from 'react';
import { useBuilderQuery, useBuilderData } from './BuilderDataProvider';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Star, MapPin, Clock, User, Calendar, MessageSquare } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

// Generic Data List Component
interface BuilderDataListProps {
  model: string;
  where?: Record<string, any>;
  orderBy?: Record<string, 'asc' | 'desc'>;
  limit?: number;
  renderItem: (item: any) => React.ReactNode;
  emptyMessage?: string;
  title?: string;
}

export function BuilderDataList({ 
  model, 
  where = {}, 
  orderBy, 
  limit, 
  renderItem, 
  emptyMessage = 'No data found',
  title 
}: BuilderDataListProps) {
  const { data, loading, error } = useBuilderQuery({
    model,
    where,
    orderBy,
    limit
  });

  if (loading) {
    return (
      <div className="space-y-4">
        {title && <h2 className="text-2xl font-bold">{title}</h2>}
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2 mb-4" />
              <Skeleton className="h-8 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Error loading data: {error}</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8">
        {title && <h2 className="text-2xl font-bold mb-4">{title}</h2>}
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {title && <h2 className="text-2xl font-bold">{title}</h2>}
      {data.map((item: any) => (
        <div key={item.id}>
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
}

// Expert Card Component
export function ExpertCard({ expert }: { expert: any }) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={expert.avatar} alt={expert.name} />
            <AvatarFallback>{expert.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">{expert.name}</h3>
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">{expert.rating || 0}</span>
              </div>
            </div>
            
            <p className="text-muted-foreground">{expert.field_of_expertise}</p>
            
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <MapPin className="h-4 w-4" />
                <span>{expert.location}</span>
              </div>
              <div className="flex items-center space-x-1">
                <User className="h-4 w-4" />
                <span>{expert.total_bookings || 0} bookings</span>
              </div>
            </div>
            
            <p className="text-sm line-clamp-2">{expert.bio}</p>
            
            <div className="flex items-center justify-between">
              <div className="text-sm">
                <span className="font-medium">${expert.fees_min || 0} - ${expert.fees_max || 0}</span>
                <span className="text-muted-foreground"> / hour</span>
              </div>
              
              <Badge variant={expert.status === 'approved' ? 'default' : 'secondary'}>
                {expert.status}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Booking Card Component
export function BookingCard({ booking }: { booking: any }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'completed': return 'secondary';
      case 'cancelled': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{booking.event_type}</h3>
            <Badge variant={getStatusColor(booking.status)}>
              {booking.status}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Expert: {booking.expert_name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>{new Date(booking.event_date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>{booking.duration} hours</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4" />
              <span>{booking.location}</span>
            </div>
          </div>
          
          {booking.description && (
            <p className="text-sm text-muted-foreground">{booking.description}</p>
          )}
          
          <div className="flex items-center justify-between">
            <span className="font-medium">${booking.agreed_fee}</span>
            <Badge variant="outline">
              Payment: {booking.payment_status}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Message Component
export function MessageBubble({ message, isOwnMessage }: { message: any; isOwnMessage: boolean }) {
  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
        isOwnMessage 
          ? 'bg-primary text-primary-foreground' 
          : 'bg-muted'
      }`}>
        <p className="text-sm">{message.message}</p>
        <p className="text-xs opacity-75 mt-1">
          {new Date(message.timestamp).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}

// Feedback Card Component
export function FeedbackCard({ feedback }: { feedback: any }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star 
                  key={i} 
                  className={`h-4 w-4 ${
                    i < feedback.rating 
                      ? 'fill-yellow-400 text-yellow-400' 
                      : 'text-gray-300'
                  }`} 
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {new Date(feedback.created_at).toLocaleDateString()}
            </span>
          </div>
          
          {feedback.comment && (
            <p className="text-sm">{feedback.comment}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Pre-configured Data Lists for common use cases
export function ExpertsList({ filters = {} }: { filters?: Record<string, any> }) {
  return (
    <BuilderDataList
      model="experts"
      where={{ status: 'approved', ...filters }}
      orderBy={{ rating: 'desc' }}
      renderItem={(expert) => <ExpertCard expert={expert} />}
      title="Available Experts"
      emptyMessage="No experts available"
    />
  );
}

export function UserBookingsList({ userId }: { userId?: string }) {
  const { user } = useBuilderData();
  const targetUserId = userId || user?.id;

  return (
    <BuilderDataList
      model="bookings"
      where={{ client_id: targetUserId }}
      orderBy={{ created_at: 'desc' }}
      renderItem={(booking) => <BookingCard booking={booking} />}
      title="My Bookings"
      emptyMessage="No bookings found"
    />
  );
}

export function ExpertBookingsList({ expertId }: { expertId?: string }) {
  return (
    <BuilderDataList
      model="bookings"
      where={{ expert_id: expertId }}
      orderBy={{ created_at: 'desc' }}
      renderItem={(booking) => <BookingCard booking={booking} />}
      title="Expert Bookings"
      emptyMessage="No bookings found"
    />
  );
}

export function BookingMessagesList({ bookingId }: { bookingId: string }) {
  const { user } = useBuilderData();
  
  return (
    <BuilderDataList
      model="messages"
      where={{ booking_id: bookingId }}
      orderBy={{ timestamp: 'asc' }}
      renderItem={(message) => (
        <MessageBubble 
          message={message} 
          isOwnMessage={message.sender_id === user?.id} 
        />
      )}
      title="Messages"
      emptyMessage="No messages yet"
    />
  );
}

export function ExpertFeedbacksList({ expertId }: { expertId: string }) {
  return (
    <BuilderDataList
      model="feedbacks"
      where={{ expert_id: expertId }}
      orderBy={{ created_at: 'desc' }}
      limit={10}
      renderItem={(feedback) => <FeedbackCard feedback={feedback} />}
      title="Reviews & Feedback"
      emptyMessage="No feedback yet"
    />
  );
}

// Analytics Dashboard Component
export function AnalyticsDashboard() {
  const { data: bookings } = useBuilderQuery({ model: 'bookings' });
  const { data: experts } = useBuilderQuery({ model: 'experts' });
  const { data: messages } = useBuilderQuery({ model: 'messages' });
  const { data: feedbacks } = useBuilderQuery({ model: 'feedbacks' });

  const stats = [
    { label: 'Total Bookings', value: bookings?.length || 0 },
    { label: 'Active Experts', value: experts?.filter((e: any) => e.status === 'approved').length || 0 },
    { label: 'Messages Sent', value: messages?.length || 0 },
    { label: 'Reviews Given', value: feedbacks?.length || 0 }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-3xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
