/**
 * Data models for the professional booking platform
 */

export interface SocialLink {
  platform: string;
  url: string;
}

export interface Professional {
  id: string;
  name: string;
  photo: string;
  bio: string;
  topics: string[];
  fees_min: number;
  fees_max: number;
  availability_start: string;
  availability_end: string;
  location: string;
  field_of_expertise: string;
  social_links: SocialLink[];
  profile_status: 'approved' | 'pending' | 'rejected';
  rating?: number;
  reviews_count?: number;
  languages?: string[];
  experience_years?: number;
  currently_available?: boolean;
  next_available_date?: string;
  available_until?: string;
}

export interface SearchFilters {
  query?: string;
  field_of_expertise?: string;
  location?: string;
  fees_min?: number;
  fees_max?: number;
  availability_date?: string;
}

export interface FieldOfExpertise {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export interface BookingRequest {
  professional_id: string;
  organizer_name: string;
  organizer_email: string;
  event_date: string;
  event_duration: number;
  event_description: string;
  expected_audience: number;
  budget: number;
  additional_requirements?: string;
}

export interface ProfessionalRegistration {
  name: string;
  email: string;
  phone: string;
  photo?: string;
  bio: string;
  topics: string[];
  fees_min: number;
  fees_max: number;
  availability_start: string;
  availability_end: string;
  location: string;
  field_of_expertise: string;
  social_links: SocialLink[];
  experience_years: number;
  languages: string[];
}
