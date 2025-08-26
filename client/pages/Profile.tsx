// Dynamic Profile Page for Clients and Experts
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Star, 
  DollarSign, 
  Clock,
  Save,
  Plus,
  X,
  Calendar,
  Briefcase
} from 'lucide-react';
import { toast } from 'sonner';

interface ExpertProfile {
  id: string;
  title: string;
  expertise_areas: string[];
  experience_years: number;
  hourly_rate: number;
  currency: string;
  languages: string[];
  education?: string;
  certifications?: string[];
  portfolio_url?: string;
  linkedin_url?: string;
  website_url?: string;
  rating: number;
  total_bookings: number;
  total_earnings: number;
  is_available: boolean;
  is_verified: boolean;
}

interface Availability {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  timezone: string;
  is_available: boolean;
}

export default function Profile() {
  const { profile, updateProfile, isExpert, isClient } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [expertProfile, setExpertProfile] = useState<ExpertProfile | null>(null);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [activeTab, setActiveTab] = useState('basic');

  // Form states
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    location: profile?.location || '',
    bio: profile?.bio || '',
  });

  const [expertFormData, setExpertFormData] = useState({
    title: '',
    expertise_areas: [] as string[],
    experience_years: 0,
    hourly_rate: 0,
    currency: 'USD',
    languages: ['English'],
    education: '',
    certifications: [] as string[],
    portfolio_url: '',
    linkedin_url: '',
    website_url: '',
  });

  const [newExpertiseArea, setNewExpertiseArea] = useState('');
  const [newCertification, setNewCertification] = useState('');
  const [newLanguage, setNewLanguage] = useState('');

  const daysOfWeek = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];

  useEffect(() => {
    if (isExpert()) {
      loadExpertProfile();
      loadAvailability();
    }
  }, []);

  const loadExpertProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('expert_profiles')
        .select('*')
        .eq('user_id', profile?.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading expert profile:', error);
        return;
      }

      if (data) {
        setExpertProfile(data);
        setExpertFormData({
          title: data.title || '',
          expertise_areas: data.expertise_areas || [],
          experience_years: data.experience_years || 0,
          hourly_rate: data.hourly_rate || 0,
          currency: data.currency || 'USD',
          languages: data.languages || ['English'],
          education: data.education || '',
          certifications: data.certifications || [],
          portfolio_url: data.portfolio_url || '',
          linkedin_url: data.linkedin_url || '',
          website_url: data.website_url || '',
        });
      }
    } catch (error) {
      console.error('Error loading expert profile:', error);
    }
  };

  const loadAvailability = async () => {
    try {
      const { data, error } = await supabase
        .from('expert_availability')
        .select('*')
        .eq('expert_id', expertProfile?.id)
        .order('day_of_week');

      if (error) {
        console.error('Error loading availability:', error);
        return;
      }

      setAvailability(data || []);
    } catch (error) {
      console.error('Error loading availability:', error);
    }
  };

  const updateBasicProfile = async () => {
    setIsLoading(true);
    try {
      const result = await updateProfile(formData);
      if (result.success) {
        toast.success('Profile updated successfully!');
      } else {
        toast.error(result.error || 'Failed to update profile');
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const updateExpertProfile = async () => {
    setIsLoading(true);
    try {
      const expertData = {
        user_id: profile?.id,
        ...expertFormData,
      };

      if (expertProfile) {
        const { error } = await supabase
          .from('expert_profiles')
          .update(expertData)
          .eq('id', expertProfile.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('expert_profiles')
          .insert([expertData]);

        if (error) throw error;
      }

      await loadExpertProfile();
      toast.success('Expert profile updated successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update expert profile');
    } finally {
      setIsLoading(false);
    }
  };

  const addExpertiseArea = () => {
    if (newExpertiseArea.trim() && !expertFormData.expertise_areas.includes(newExpertiseArea.trim())) {
      setExpertFormData(prev => ({
        ...prev,
        expertise_areas: [...prev.expertise_areas, newExpertiseArea.trim()]
      }));
      setNewExpertiseArea('');
    }
  };

  const removeExpertiseArea = (area: string) => {
    setExpertFormData(prev => ({
      ...prev,
      expertise_areas: prev.expertise_areas.filter(a => a !== area)
    }));
  };

  const addCertification = () => {
    if (newCertification.trim() && !expertFormData.certifications.includes(newCertification.trim())) {
      setExpertFormData(prev => ({
        ...prev,
        certifications: [...prev.certifications, newCertification.trim()]
      }));
      setNewCertification('');
    }
  };

  const removeCertification = (cert: string) => {
    setExpertFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter(c => c !== cert)
    }));
  };

  const addLanguage = () => {
    if (newLanguage.trim() && !expertFormData.languages.includes(newLanguage.trim())) {
      setExpertFormData(prev => ({
        ...prev,
        languages: [...prev.languages, newLanguage.trim()]
      }));
      setNewLanguage('');
    }
  };

  const removeLanguage = (lang: string) => {
    if (expertFormData.languages.length > 1) {
      setExpertFormData(prev => ({
        ...prev,
        languages: prev.languages.filter(l => l !== lang)
      }));
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-4 mb-8">
            <Avatar className="h-20 w-20">
              <AvatarImage src={profile.avatar_url} />
              <AvatarFallback className="bg-blue-600 text-white text-2xl">
                {profile.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold">{profile.full_name}</h1>
              <div className="flex items-center space-x-2">
                <Badge className={`${
                  profile.role === 'expert' ? 'bg-blue-600' : 
                  profile.role === 'admin' ? 'bg-red-600' : 'bg-green-600'
                }`}>
                  {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                </Badge>
                {isExpert() && expertProfile && (
                  <div className="flex items-center text-yellow-400">
                    <Star className="w-4 h-4 mr-1" />
                    <span>{expertProfile.rating.toFixed(1)}</span>
                    <span className="text-gray-400 ml-2">({expertProfile.total_bookings} bookings)</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 bg-gray-800">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              {isExpert() && <TabsTrigger value="expert">Expert Profile</TabsTrigger>}
              {isExpert() && <TabsTrigger value="availability">Availability</TabsTrigger>}
              {isClient() && <TabsTrigger value="bookings">My Bookings</TabsTrigger>}
            </TabsList>

            <TabsContent value="basic">
              <Card className="bg-gray-900 border-gray-700">
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        <User className="inline w-4 h-4 mr-2" />
                        Full Name
                      </label>
                      <Input
                        value={formData.full_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                        className="bg-gray-800 border-gray-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        <Mail className="inline w-4 h-4 mr-2" />
                        Email
                      </label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="bg-gray-800 border-gray-600"
                        disabled
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        <Phone className="inline w-4 h-4 mr-2" />
                        Phone
                      </label>
                      <Input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="bg-gray-800 border-gray-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        <MapPin className="inline w-4 h-4 mr-2" />
                        Location
                      </label>
                      <Input
                        value={formData.location}
                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                        className="bg-gray-800 border-gray-600"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Bio</label>
                    <Textarea
                      value={formData.bio}
                      onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                      className="bg-gray-800 border-gray-600"
                      rows={4}
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                  <Button onClick={updateBasicProfile} disabled={isLoading}>
                    <Save className="w-4 h-4 mr-2" />
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {isExpert() && (
              <TabsContent value="expert">
                <Card className="bg-gray-900 border-gray-700">
                  <CardHeader>
                    <CardTitle>Expert Profile</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Professional Title</label>
                        <Input
                          value={expertFormData.title}
                          onChange={(e) => setExpertFormData(prev => ({ ...prev, title: e.target.value }))}
                          className="bg-gray-800 border-gray-600"
                          placeholder="e.g., Senior Software Engineer"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Years of Experience</label>
                        <Input
                          type="number"
                          value={expertFormData.experience_years}
                          onChange={(e) => setExpertFormData(prev => ({ ...prev, experience_years: parseInt(e.target.value) || 0 }))}
                          className="bg-gray-800 border-gray-600"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Hourly Rate (USD)</label>
                        <Input
                          type="number"
                          value={expertFormData.hourly_rate}
                          onChange={(e) => setExpertFormData(prev => ({ ...prev, hourly_rate: parseFloat(e.target.value) || 0 }))}
                          className="bg-gray-800 border-gray-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Areas of Expertise</label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {expertFormData.expertise_areas.map((area) => (
                          <Badge key={area} variant="secondary" className="flex items-center gap-1">
                            {area}
                            <X 
                              className="w-3 h-3 cursor-pointer" 
                              onClick={() => removeExpertiseArea(area)}
                            />
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={newExpertiseArea}
                          onChange={(e) => setNewExpertiseArea(e.target.value)}
                          placeholder="Add expertise area"
                          className="bg-gray-800 border-gray-600"
                          onKeyPress={(e) => e.key === 'Enter' && addExpertiseArea()}
                        />
                        <Button onClick={addExpertiseArea} variant="outline">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Languages</label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {expertFormData.languages.map((lang) => (
                          <Badge key={lang} variant="secondary" className="flex items-center gap-1">
                            {lang}
                            {expertFormData.languages.length > 1 && (
                              <X 
                                className="w-3 h-3 cursor-pointer" 
                                onClick={() => removeLanguage(lang)}
                              />
                            )}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={newLanguage}
                          onChange={(e) => setNewLanguage(e.target.value)}
                          placeholder="Add language"
                          className="bg-gray-800 border-gray-600"
                          onKeyPress={(e) => e.key === 'Enter' && addLanguage()}
                        />
                        <Button onClick={addLanguage} variant="outline">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Education</label>
                      <Textarea
                        value={expertFormData.education}
                        onChange={(e) => setExpertFormData(prev => ({ ...prev, education: e.target.value }))}
                        className="bg-gray-800 border-gray-600"
                        placeholder="Describe your educational background"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Certifications</label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {expertFormData.certifications.map((cert) => (
                          <Badge key={cert} variant="secondary" className="flex items-center gap-1">
                            {cert}
                            <X 
                              className="w-3 h-3 cursor-pointer" 
                              onClick={() => removeCertification(cert)}
                            />
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={newCertification}
                          onChange={(e) => setNewCertification(e.target.value)}
                          placeholder="Add certification"
                          className="bg-gray-800 border-gray-600"
                          onKeyPress={(e) => e.key === 'Enter' && addCertification()}
                        />
                        <Button onClick={addCertification} variant="outline">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Portfolio URL</label>
                        <Input
                          type="url"
                          value={expertFormData.portfolio_url}
                          onChange={(e) => setExpertFormData(prev => ({ ...prev, portfolio_url: e.target.value }))}
                          className="bg-gray-800 border-gray-600"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">LinkedIn URL</label>
                        <Input
                          type="url"
                          value={expertFormData.linkedin_url}
                          onChange={(e) => setExpertFormData(prev => ({ ...prev, linkedin_url: e.target.value }))}
                          className="bg-gray-800 border-gray-600"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Website URL</label>
                        <Input
                          type="url"
                          value={expertFormData.website_url}
                          onChange={(e) => setExpertFormData(prev => ({ ...prev, website_url: e.target.value }))}
                          className="bg-gray-800 border-gray-600"
                        />
                      </div>
                    </div>

                    <Button onClick={updateExpertProfile} disabled={isLoading}>
                      <Save className="w-4 h-4 mr-2" />
                      {isLoading ? 'Saving...' : 'Save Expert Profile'}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {isExpert() && (
              <TabsContent value="availability">
                <Card className="bg-gray-900 border-gray-700">
                  <CardHeader>
                    <CardTitle>Set Your Availability</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {daysOfWeek.map((day, index) => (
                        <div key={day} className="flex items-center space-x-4 p-4 bg-gray-800 rounded-lg">
                          <div className="w-20 font-medium">{day}</div>
                          <div className="flex items-center space-x-2">
                            <Input
                              type="time"
                              className="bg-gray-700 border-gray-600 w-32"
                            />
                            <span>to</span>
                            <Input
                              type="time"
                              className="bg-gray-700 border-gray-600 w-32"
                            />
                            <Button variant="outline" size="sm">
                              Available
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {isClient() && (
              <TabsContent value="bookings">
                <Card className="bg-gray-900 border-gray-700">
                  <CardHeader>
                    <CardTitle>My Bookings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8 text-gray-400">
                      <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p>No bookings yet. Start by finding an expert!</p>
                      <Button className="mt-4" onClick={() => window.location.href = '/experts'}>
                        Find Experts
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </div>
    </div>
  );
}
