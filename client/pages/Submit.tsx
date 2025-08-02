import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Shield, Upload, Plus, X, CheckCircle,
  User, Mail, Phone, MapPin, IndianRupee,
  Calendar, Globe, FileText, Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { toast } from '@/hooks/use-toast';
import { fieldsOfExpertise } from '@shared/mockData';
import { trackRegistration } from '@shared/analytics';
import { AuthHeader } from '@/components/AuthHeader';
import { useAuth } from '@/contexts/AuthContext';

const registrationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  location: z.string().min(2, 'Please enter your location'),
  bio: z.string().min(100, 'Bio must be at least 100 characters'),
  field_of_expertise: z.string().min(1, 'Please select your field of expertise'),
  experience_years: z.number().min(1, 'Experience must be at least 1 year').max(50, 'Experience cannot exceed 50 years'),
  fees_min: z.number().min(5000, 'Minimum fee must be at least ₹5,000'),
  fees_max: z.number().min(5000, 'Maximum fee must be at least ₹5,000'),
  availability_start: z.string().min(1, 'Please select availability start date'),
  availability_end: z.string().min(1, 'Please select availability end date'),
});

type RegistrationForm = z.infer<typeof registrationSchema>;

export default function Submit() {
  const [currentStep, setCurrentStep] = useState(1);
  const [topics, setTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState('');
  const [socialLinks, setSocialLinks] = useState<{ platform: string; url: string }[]>([]);
  const [languages, setLanguages] = useState<string[]>(['English']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const form = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      location: '',
      bio: '',
      field_of_expertise: '',
      experience_years: 1,
      fees_min: 80000,
      fees_max: 400000,
      availability_start: '',
      availability_end: '',
    },
  });

  // Validation functions for each step
  const validateStep = (step: number): { isValid: boolean; missingFields: string[] } => {
    const values = form.getValues();
    const missingFields: string[] = [];

    switch (step) {
      case 1:
        if (!values.name?.trim()) missingFields.push('Full Name');
        if (!values.email?.trim()) missingFields.push('Email Address');
        if (!values.phone?.trim()) missingFields.push('Phone Number');
        if (!values.location?.trim()) missingFields.push('Location');
        if (!values.bio?.trim() || values.bio.length < 100) missingFields.push('Professional Bio (minimum 100 characters)');
        if (!values.experience_years || values.experience_years < 1) missingFields.push('Years of Experience');
        break;
      case 2:
        if (!values.field_of_expertise?.trim()) missingFields.push('Primary Field of Expertise');
        if (topics.length === 0) missingFields.push('At least one Area of Expertise/Topic');
        break;
      case 3:
        if (!values.fees_min || values.fees_min < 5000) missingFields.push('Minimum Fee');
        if (!values.fees_max || values.fees_max < 5000) missingFields.push('Maximum Fee');
        if (!values.availability_start?.trim()) missingFields.push('Availability Start Date');
        if (!values.availability_end?.trim()) missingFields.push('Availability End Date');
        break;
    }

    return { isValid: missingFields.length === 0, missingFields };
  };

  const handleNextStep = () => {
    const validation = validateStep(currentStep);

    if (!validation.isValid) {
      toast({
        title: "Missing Information",
        description: `Please fill in the following fields: ${validation.missingFields.join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    setCurrentStep(Math.min(4, currentStep + 1));
  };

  const addTopic = () => {
    if (newTopic.trim() && !topics.includes(newTopic.trim())) {
      setTopics([...topics, newTopic.trim()]);
      setNewTopic('');
    }
  };

  const removeTopic = (topicToRemove: string) => {
    setTopics(topics.filter(topic => topic !== topicToRemove));
  };

  const addSocialLink = () => {
    setSocialLinks([...socialLinks, { platform: '', url: '' }]);
  };

  const updateSocialLink = (index: number, field: 'platform' | 'url', value: string) => {
    const updated = [...socialLinks];
    updated[index][field] = value;
    setSocialLinks(updated);
  };

  const removeSocialLink = (index: number) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== index));
  };

  const addLanguage = (language: string) => {
    if (!languages.includes(language)) {
      setLanguages([...languages, language]);
    }
  };

  const removeLanguage = (language: string) => {
    if (language !== 'English') { // Don't allow removing English
      setLanguages(languages.filter(lang => lang !== language));
    }
  };

  const onSubmit = async (data: RegistrationForm) => {
    // Validate form data
    if (!data.name || !data.email || !data.phone || !data.location || !data.bio || !data.field_of_expertise) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Check if user is authenticated
    if (!isAuthenticated || !user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to submit your expert application.",
        variant: "destructive",
      });
      return;
    }

    const token = localStorage.getItem('stagecraft_token');
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "No authentication token found. Please sign in again.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('Submitting expert application for user:', user.email);

      // First try to submit to backend API
      const response = await fetch('/api/experts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...data,
          topics,
          languages,
          socialLinks: socialLinks.filter(link => link.platform && link.url)
        })
      });

      // Check if the response is from the API or a 404/routing issue
      const contentType = response.headers.get('content-type');
      if (!contentType?.includes('application/json') && !response.ok) {
        // Likely a routing issue - fallback to client-side storage
        console.warn('API not available, using client-side storage');
        throw new Error('API_NOT_AVAILABLE');
      }

      // Handle response based on status
      if (!response.ok) {
        // For error responses, try to get error message
        let errorMessage = `Server error (${response.status})`;
        try {
          const errorData = await response.json();
          errorMessage = errorData?.error || errorData?.message || errorMessage;
        } catch {
          // If JSON parsing fails, try to get text
          try {
            const errorText = await response.text();
            errorMessage = errorText || errorMessage;
          } catch {
            // If both fail, use default message
          }
        }
        throw new Error(errorMessage);
      }

      // For successful responses, parse as JSON
      const result = await response.json();

      if (result.success) {
        setIsSubmitting(false);
        setIsSubmitted(true);

        toast({
          title: "Application Submitted!",
          description: "We'll review your profile and get back to you within 2-3 business days. Check your email for confirmation.",
        });
      } else {
        throw new Error(result.error || 'Submission failed');
      }

    } catch (error) {
      setIsSubmitting(false);
      console.error('Submission error:', error);

      // If API is not available, fallback to client-side tracking
      if (error instanceof Error && error.message === 'API_NOT_AVAILABLE') {
        try {
          // Track registration locally
          const registration = trackRegistration({
            name: data.name,
            email: data.email,
            phone: data.phone,
            type: 'expert',
            status: 'pending',
            field_of_expertise: data.field_of_expertise,
            experience_years: data.experience_years,
            location: data.location
          });

          console.log('Expert registered successfully (client-side):', registration);

          setIsSubmitted(true);
          toast({
            title: "Application Submitted!",
            description: "We'll review your profile and get back to you within 2-3 business days.",
          });
          return;
        } catch (fallbackError) {
          console.error('Fallback registration failed:', fallbackError);
        }
      }

      let errorMessage = "There was an error submitting your application. Please try again.";

      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('403')) {
          errorMessage = "Authentication failed. Please sign in again to submit your application.";
          // Clear invalid token
          localStorage.removeItem('stagecraft_token');
        } else if (error.message.includes('500')) {
          errorMessage = "Server error. Please try again later.";
        } else if (error.message !== 'API_NOT_AVAILABLE') {
          errorMessage = error.message;
        }
      }

      toast({
        title: "Submission Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const progress = ((currentStep - 1) / 3) * 100;

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Application Submitted!</h2>
            <p className="text-gray-600 mb-6">
              Thank you for joining StageCraft. We'll review your profile and contact you within 2-3 business days.
            </p>
            <div className="space-y-3">
              <Link to="/directory">
                <Button className="w-full">Browse Other Experts</Button>
              </Link>
              <Link to="/">
                <Button variant="outline" className="w-full">Back to Homepage</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <AuthHeader currentPage="submit" />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">Join as an Expert</h1>
            <Badge variant="outline">Step {currentStep} of 4</Badge>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span className={currentStep >= 1 ? 'text-blue-600 font-medium' : ''}>Basic Info</span>
            <span className={currentStep >= 2 ? 'text-blue-600 font-medium' : ''}>Expertise</span>
            <span className={currentStep >= 3 ? 'text-blue-600 font-medium' : ''}>Pricing & Availability</span>
            <span className={currentStep >= 4 ? 'text-blue-600 font-medium' : ''}>Review & Submit</span>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="w-5 h-5 mr-2" />
                    Basic Information
                  </CardTitle>
                  <CardDescription>
                    Tell us about yourself and your professional background
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your full name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="your.email@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 (555) 123-4567" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input placeholder="City, State" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Professional Bio</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Tell us about your professional background, experience, and what makes you unique..."
                            className="min-h-32"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Minimum 100 characters. This will be displayed on your profile.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="experience_years"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Years of Experience</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            max="50"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}

            {/* Step 2: Expertise */}
            {currentStep === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Award className="w-5 h-5 mr-2" />
                    Expertise & Skills
                  </CardTitle>
                  <CardDescription>
                    Define your areas of expertise and the topics you can speak about
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="field_of_expertise"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Field of Expertise</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select your primary field" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {fieldsOfExpertise.map((field) => (
                              <SelectItem key={field.id} value={field.id}>
                                {field.icon} {field.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div>
                    <Label>Areas of Expertise / Topics</Label>
                    <div className="flex gap-2 mt-2 mb-3">
                      <Input
                        placeholder="Add a topic (e.g., Machine Learning)"
                        value={newTopic}
                        onChange={(e) => setNewTopic(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
                      />
                      <Button type="button" onClick={addTopic} size="sm">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    {topics.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {topics.map((topic) => (
                          <Badge key={topic} variant="secondary" className="flex items-center gap-1">
                            {topic}
                            <button
                              type="button"
                              onClick={() => removeTopic(topic)}
                              className="ml-1 hover:text-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                    <p className="text-sm text-gray-600 mt-2">
                      Add at least 3 topics that you can speak about or teach
                    </p>
                  </div>

                  <div>
                    <Label>Languages You Speak</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {languages.map((language) => (
                        <Badge key={language} variant="outline" className="flex items-center gap-1">
                          {language}
                          {language !== 'English' && (
                            <button
                              type="button"
                              onClick={() => removeLanguage(language)}
                              className="ml-1 hover:text-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-3">
                      {['Spanish', 'French', 'German', 'Mandarin', 'Japanese', 'Hindi', 'Arabic'].map((lang) => (
                        !languages.includes(lang) && (
                          <Button
                            key={lang}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addLanguage(lang)}
                          >
                            Add {lang}
                          </Button>
                        )
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Social Links (Optional)</Label>
                    <div className="space-y-3 mt-2">
                      {socialLinks.map((link, index) => (
                        <div key={index} className="flex gap-2">
                          <Select
                            value={link.platform}
                            onValueChange={(value) => updateSocialLink(index, 'platform', value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue placeholder="Platform" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                              <SelectItem value="Twitter">Twitter</SelectItem>
                              <SelectItem value="Instagram">Instagram</SelectItem>
                              <SelectItem value="YouTube">YouTube</SelectItem>
                              <SelectItem value="Website">Website</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            placeholder="https://..."
                            value={link.url}
                            onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                            className="flex-1"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeSocialLink(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                      <Button type="button" variant="outline" onClick={addSocialLink}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Social Link
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Pricing & Availability */}
            {currentStep === 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <IndianRupee className="w-5 h-5 mr-2" />
                    Pricing & Availability
                  </CardTitle>
                  <CardDescription>
                    Set your rates and availability for bookings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="fees_min"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Minimum Fee (₹)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="5000"
                              step="5000"
                              placeholder="80000"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 5000)}
                            />
                          </FormControl>
                          <FormDescription>
                            Minimum fee for a single session or event
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="fees_max"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Maximum Fee (₹)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="5000"
                              step="5000"
                              placeholder="400000"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 5000)}
                            />
                          </FormControl>
                          <FormDescription>
                            Maximum fee for premium engagements
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="availability_start"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Available From</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="availability_end"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Available Until</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg">
                    <h4 className="font-medium text-white mb-2">Pricing Guidelines</h4>
                    <ul className="text-sm text-gray-300 space-y-1">
                      <li>• Consider your experience level and market rates</li>
                      <li>• Factor in preparation time and travel if applicable</li>
                      <li>• You can always adjust your rates later</li>
                      <li>• Higher rates often indicate premium expertise</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 4: Review & Submit */}
            {currentStep === 4 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Review Your Application
                  </CardTitle>
                  <CardDescription>
                    Review all information before submitting your application
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-2">Basic Information</h4>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>Name: {form.watch('name')}</p>
                        <p>Email: {form.watch('email')}</p>
                        <p>Phone: {form.watch('phone')}</p>
                        <p>Location: {form.watch('location')}</p>
                        <p>Experience: {form.watch('experience_years')} years</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Expertise</h4>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>Field: {fieldsOfExpertise.find(f => f.id === form.watch('field_of_expertise'))?.name}</p>
                        <p>Topics: {topics.length} added</p>
                        <p>Languages: {languages.join(', ')}</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-2">Bio Preview</h4>
                    <p className="text-sm text-gray-300 p-3 bg-gray-800 border border-gray-700 rounded">
                      {form.watch('bio') || 'No bio provided yet...'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-2">Pricing</h4>
                      <p className="text-sm text-gray-600">
                        ₹{form.watch('fees_min')?.toLocaleString()} - ₹{form.watch('fees_max')?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Availability</h4>
                      <p className="text-sm text-gray-600">
                        {form.watch('availability_start')} to {form.watch('availability_end')}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg">
                    <h4 className="font-medium text-white mb-2">What happens next?</h4>
                    <ul className="text-sm text-gray-300 space-y-1">
                      <li>• We'll review your application within 2-3 business days</li>
                      <li>• You'll receive an email notification about the status</li>
                      <li>• Once approved, your profile will go live on our platform</li>
                      <li>• You can start receiving booking requests immediately</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
              >
                Previous
              </Button>
              
              {currentStep < 4 ? (
                <Button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Next
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </Button>
              )}
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
