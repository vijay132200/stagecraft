// Builder.io Form Components for visual editor
import React, { useState } from 'react';
import { useBuilderData, useBuilderMutation } from './BuilderDataProvider';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { toast } from 'sonner';

// Generic Builder Form Component
interface BuilderFormProps {
  model: string;
  fields: string[];
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  initialData?: Record<string, any>;
  submitText?: string;
  title?: string;
}

export function BuilderForm({ 
  model, 
  fields, 
  onSuccess, 
  onError, 
  initialData = {},
  submitText = 'Submit',
  title = 'Form'
}: BuilderFormProps) {
  const { mutate, loading, error } = useBuilderMutation();
  const [formData, setFormData] = useState(initialData);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await mutate('create', {
      model,
      data: formData
    });

    if (result.success) {
      toast.success('Form submitted successfully!');
      onSuccess?.(result.data);
      setFormData({});
    } else {
      toast.error(result.error || 'Submission failed');
      onError?.(result.error || 'Submission failed');
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderField = (field: string) => {
    const value = formData[field] || '';

    switch (field) {
      case 'bio':
      case 'description':
      case 'message':
      case 'comment':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>{field.replace('_', ' ').toUpperCase()}</Label>
            <Textarea
              id={field}
              value={value}
              onChange={(e) => handleInputChange(field, e.target.value)}
              placeholder={`Enter ${field.replace('_', ' ')}`}
            />
          </div>
        );

      case 'status':
        const statusOptions = field === 'status' && model === 'experts' 
          ? ['pending', 'approved', 'rejected', 'suspended']
          : field === 'status' && model === 'bookings'
          ? ['pending', 'confirmed', 'completed', 'cancelled']
          : ['pending', 'paid', 'refunded'];
        
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>Status</Label>
            <Select value={value} onValueChange={(val) => handleInputChange(field, val)}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(option => (
                  <SelectItem key={option} value={option}>
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'rating':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>Rating (1-5)</Label>
            <Select value={value.toString()} onValueChange={(val) => handleInputChange(field, parseInt(val))}>
              <SelectTrigger>
                <SelectValue placeholder="Select rating" />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5].map(rating => (
                  <SelectItem key={rating} value={rating.toString()}>
                    {rating} Star{rating > 1 ? 's' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'event_date':
      case 'availability_start':
      case 'availability_end':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>{field.replace('_', ' ').toUpperCase()}</Label>
            <Input
              id={field}
              type={field.includes('date') ? 'datetime-local' : 'time'}
              value={value}
              onChange={(e) => handleInputChange(field, e.target.value)}
            />
          </div>
        );

      case 'email':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>Email</Label>
            <Input
              id={field}
              type="email"
              value={value}
              onChange={(e) => handleInputChange(field, e.target.value)}
              placeholder="Enter email address"
            />
          </div>
        );

      case 'phone':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>Phone</Label>
            <Input
              id={field}
              type="tel"
              value={value}
              onChange={(e) => handleInputChange(field, e.target.value)}
              placeholder="Enter phone number"
            />
          </div>
        );

      case 'fees_min':
      case 'fees_max':
      case 'agreed_fee':
      case 'duration':
      case 'experience_years':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>{field.replace('_', ' ').toUpperCase()}</Label>
            <Input
              id={field}
              type="number"
              value={value}
              onChange={(e) => handleInputChange(field, parseFloat(e.target.value))}
              placeholder={`Enter ${field.replace('_', ' ')}`}
            />
          </div>
        );

      default:
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>{field.replace('_', ' ').toUpperCase()}</Label>
            <Input
              id={field}
              value={value}
              onChange={(e) => handleInputChange(field, e.target.value)}
              placeholder={`Enter ${field.replace('_', ' ')}`}
            />
          </div>
        );
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(renderField)}
          
          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}
          
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Submitting...' : submitText}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// Expert Application Form
export function ExpertApplicationForm() {
  return (
    <BuilderForm
      model="experts"
      fields={[
        'name', 'email', 'phone', 'location', 'bio', 
        'field_of_expertise', 'experience_years', 'fees_min', 'fees_max',
        'availability_start', 'availability_end'
      ]}
      title="Apply to Become an Expert"
      submitText="Submit Application"
      onSuccess={() => toast.success('Application submitted! We will review it shortly.')}
    />
  );
}

// Booking Request Form
export function BookingRequestForm({ expertId }: { expertId?: string }) {
  return (
    <BuilderForm
      model="bookings"
      fields={[
        'event_type', 'event_date', 'duration', 'location', 'description', 'agreed_fee'
      ]}
      title="Book an Expert"
      submitText="Request Booking"
      initialData={{ expert_id: expertId }}
      onSuccess={() => toast.success('Booking request sent! The expert will respond soon.')}
    />
  );
}

// Feedback Form
export function FeedbackForm({ bookingId, expertId }: { bookingId?: string; expertId?: string }) {
  return (
    <BuilderForm
      model="feedbacks"
      fields={['rating', 'comment']}
      title="Leave Feedback"
      submitText="Submit Feedback"
      initialData={{ booking_id: bookingId, expert_id: expertId }}
      onSuccess={() => toast.success('Thank you for your feedback!')}
    />
  );
}

// Message Form
export function MessageForm({ bookingId }: { bookingId?: string }) {
  return (
    <BuilderForm
      model="messages"
      fields={['message']}
      title="Send Message"
      submitText="Send"
      initialData={{ booking_id: bookingId }}
      onSuccess={() => toast.success('Message sent!')}
    />
  );
}

// Update Form Component (for editing existing records)
interface BuilderUpdateFormProps extends BuilderFormProps {
  recordId: string;
  currentData: Record<string, any>;
}

export function BuilderUpdateForm({ 
  model, 
  recordId, 
  currentData, 
  fields, 
  onSuccess, 
  onError,
  submitText = 'Update',
  title = 'Update Form'
}: BuilderUpdateFormProps) {
  const { mutate, loading, error } = useBuilderMutation();
  const [formData, setFormData] = useState(currentData);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await mutate('update', {
      model,
      data: formData,
      where: { id: recordId }
    });

    if (result.success) {
      toast.success('Updated successfully!');
      onSuccess?.(result.data);
    } else {
      toast.error(result.error || 'Update failed');
      onError?.(result.error || 'Update failed');
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(field => {
            const value = formData[field] || '';
            
            return (
              <div key={field} className="space-y-2">
                <Label htmlFor={field}>{field.replace('_', ' ').toUpperCase()}</Label>
                <Input
                  id={field}
                  value={value}
                  onChange={(e) => handleInputChange(field, e.target.value)}
                  placeholder={`Enter ${field.replace('_', ' ')}`}
                />
              </div>
            );
          })}
          
          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}
          
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Updating...' : submitText}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
