import { Professional, FieldOfExpertise } from "./types";

export const fieldsOfExpertise: FieldOfExpertise[] = [
  {
    id: "ai-tech",
    name: "AI & Technology",
    icon: "🤖",
    description:
      "Artificial Intelligence, Machine Learning, and Technology experts",
    color: "bg-blue-500",
  },
  {
    id: "dance-arts",
    name: "Dance & Arts",
    icon: "💃",
    description: "Professional dancers, choreographers, and performing artists",
    color: "bg-pink-500",
  },
  {
    id: "education",
    name: "Education",
    icon: "📚",
    description: "Professors, teachers, and educational specialists",
    color: "bg-green-500",
  },
  {
    id: "mental-health",
    name: "Mental Health",
    icon: "🧠",
    description: "Psychologists, therapists, and wellness experts",
    color: "bg-purple-500",
  },
  {
    id: "business",
    name: "Business",
    icon: "💼",
    description: "Business leaders, entrepreneurs, and industry experts",
    color: "bg-orange-500",
  },
  {
    id: "health-wellness",
    name: "Health & Wellness",
    icon: "🏥",
    description: "Medical professionals and wellness coaches",
    color: "bg-red-500",
  },
  {
    id: "science",
    name: "Science",
    icon: "🔬",
    description: "Researchers, scientists, and STEM professionals",
    color: "bg-indigo-500",
  },
  {
    id: "arts-culture",
    name: "Arts & Culture",
    icon: "🎨",
    description: "Artists, musicians, and cultural experts",
    color: "bg-yellow-500",
  },
];

export const mockProfessionals: Professional[] = [
  {
    id: "10000000-0000-0000-0000-000000000001",
    name: "Dr. Sarah Chen",
    photo:
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNkMWQ1ZGIiIHJ4PSIyNCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCA2MCkiPjxzdmcgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz48L2c+PC9zdmc+",
    bio: "Leading AI researcher with 15+ years in machine learning and neural networks. Former Google AI researcher, now consulting for Fortune 500 companies on AI transformation.",
    topics: [
      "Artificial Intelligence",
      "Machine Learning",
      "Neural Networks",
      "AI Ethics",
      "Data Science",
    ],
    fees_min: 400000,
    fees_max: 1200000,
    availability_start: "2024-02-01",
    availability_end: "2024-12-31",
    location: "San Francisco, CA",
    field_of_expertise: "ai-tech",
    social_links: [
      { platform: "LinkedIn", url: "https://linkedin.com/in/sarahchen" },
      { platform: "Twitter", url: "https://twitter.com/sarahchen_ai" },
    ],
    profile_status: "approved",
    languages: ["English", "Mandarin"],
    experience_years: 15,
    currently_available: true,
    next_available_date: "2024-02-15",
    available_until: "2024-03-30",
  },
  {
    id: "10000000-0000-0000-0000-000000000002",
    name: "Maria Rodriguez",
    photo:
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNkMWQ1ZGIiIHJ4PSIyNCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCA2MCkiPjxzdmcgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz48L2c+PC9zdmc+",
    bio: "Professional contemporary dancer and choreographer. Performed with major dance companies worldwide and now teaches movement therapy and creative expression.",
    topics: [
      "Contemporary Dance",
      "Choreography",
      "Movement Therapy",
      "Creative Expression",
      "Performance Art",
    ],
    fees_min: 120000,
    fees_max: 650000,
    availability_start: "2024-01-15",
    availability_end: "2024-11-30",
    location: "New York, NY",
    field_of_expertise: "dance-arts",
    social_links: [
      { platform: "Instagram", url: "https://instagram.com/mariamoves" },
      { platform: "YouTube", url: "https://youtube.com/mariadance" },
    ],
    profile_status: "approved",
    languages: ["English", "Spanish"],
    experience_years: 12,
    currently_available: false,
    next_available_date: "2024-03-01",
    available_until: "2024-03-20",
  },
  {
    id: "10000000-0000-0000-0000-000000000003",
    name: "Prof. James Wilson",
    photo:
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNkMWQ1ZGIiIHJ4PSIyNCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCA2MCkiPjxzdmcgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz48L2c+PC9zdmc+",
    bio: "Psychology professor at Harvard University specializing in cognitive psychology and mental health. Author of bestselling books on mindfulness and stress management.",
    topics: [
      "Cognitive Psychology",
      "Mental Health",
      "Mindfulness",
      "Stress Management",
      "Behavioral Science",
    ],
    fees_min: 250000,
    fees_max: 980000,
    availability_start: "2024-03-01",
    availability_end: "2024-10-31",
    location: "Boston, MA",
    field_of_expertise: "mental-health",
    social_links: [
      { platform: "LinkedIn", url: "https://linkedin.com/in/jameswilsonphd" },
      { platform: "Website", url: "https://jameswilsonpsych.com" },
    ],
    profile_status: "approved",
    languages: ["English"],
    experience_years: 18,
    currently_available: true,
    next_available_date: "2024-02-20",
    available_until: "2024-04-15",
  },
  {
    id: "10000000-0000-0000-0000-000000000004",
    name: "Priya Sharma",
    photo:
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNkMWQ1ZGIiIHJ4PSIyNCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCA2MCkiPjxzdmcgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz48L2c+PC9zdmc+",
    bio: "Serial entrepreneur and startup advisor. Built and sold 3 tech companies. Now helps organizations with innovation strategy and digital transformation.",
    topics: [
      "Entrepreneurship",
      "Innovation",
      "Digital Transformation",
      "Startup Strategy",
      "Leadership",
    ],
    fees_min: 320000,
    fees_max: 1650000,
    availability_start: "2024-01-01",
    availability_end: "2024-12-31",
    location: "Austin, TX",
    field_of_expertise: "business",
    social_links: [
      { platform: "LinkedIn", url: "https://linkedin.com/in/priyasharma" },
      { platform: "Twitter", url: "https://twitter.com/priya_startup" },
    ],
    profile_status: "approved",
    languages: ["English", "Hindi"],
    experience_years: 14,
    currently_available: true,
    next_available_date: "2024-02-10",
    available_until: "2024-05-30",
  },
  {
    id: "10000000-0000-0000-0000-000000000005",
    name: "Dr. Michael Thompson",
    photo:
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNkMWQ1ZGIiIHJ4PSIyNCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCA2MCkiPjxzdmcgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz48L2c+PC9zdmc+",
    bio: "Emergency medicine physician and wellness advocate. Speaks on burnout prevention, work-life balance, and healthcare innovation.",
    topics: [
      "Healthcare Innovation",
      "Burnout Prevention",
      "Work-Life Balance",
      "Emergency Medicine",
      "Wellness",
    ],
    fees_min: 200000,
    fees_max: 820000,
    availability_start: "2024-02-15",
    availability_end: "2024-11-15",
    location: "Seattle, WA",
    field_of_expertise: "health-wellness",
    social_links: [
      {
        platform: "LinkedIn",
        url: "https://linkedin.com/in/michaelthompsonmd",
      },
    ],
    profile_status: "approved",
    languages: ["English"],
    experience_years: 11,
    currently_available: false,
    next_available_date: "2024-04-01",
    available_until: "2024-04-25",
  },
  {
    id: "10000000-0000-0000-0000-000000000006",
    name: "Dr. Elena Kowalski",
    photo:
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNkMWQ1ZGIiIHJ4PSIyNCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCA2MCkiPjxzdmcgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggZD0iTTIwIDIxdi0yYTQgNCAwIDAgMC00LTRIOGE0IDQgMCAwIDAtNCA0djIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjciIHI9IjQiLz48L3N2Zz48L2c+PC9zdmc+",
    bio: "Astrophysicist and science communicator. Makes complex scientific concepts accessible to general audiences. Regular contributor to science documentaries.",
    topics: [
      "Astrophysics",
      "Space Science",
      "Science Communication",
      "STEM Education",
      "Climate Science",
    ],
    fees_min: 290000,
    fees_max: 1150000,
    availability_start: "2024-01-20",
    availability_end: "2024-09-30",
    location: "Chicago, IL",
    field_of_expertise: "science",
    social_links: [
      { platform: "Twitter", url: "https://twitter.com/elenaspace" },
      { platform: "YouTube", url: "https://youtube.com/spacewithelena" },
    ],
    profile_status: "approved",
    languages: ["English", "Polish"],
    experience_years: 13,
    currently_available: true,
    next_available_date: "2024-02-25",
    available_until: "2024-06-10",
  },
];

export const getPopularProfessionals = () => {
  return mockProfessionals
    .filter((p) => p.experience_years && p.experience_years >= 10)
    .sort((a, b) => (b.experience_years || 0) - (a.experience_years || 0))
    .slice(0, 4);
};

export const getNewProfessionals = () => {
  return mockProfessionals.slice(-3);
};

export const searchProfessionals = (
  query: string,
  field?: string,
  location?: string,
  minFee?: number,
  maxFee?: number,
) => {
  return mockProfessionals.filter((professional) => {
    const matchesQuery =
      !query ||
      professional.name.toLowerCase().includes(query.toLowerCase()) ||
      professional.bio.toLowerCase().includes(query.toLowerCase()) ||
      professional.topics.some((topic) =>
        topic.toLowerCase().includes(query.toLowerCase()),
      );

    const matchesField = !field || professional.field_of_expertise === field;
    const matchesLocation =
      !location ||
      professional.location.toLowerCase().includes(location.toLowerCase());
    const matchesFees =
      (!minFee || professional.fees_min >= minFee) &&
      (!maxFee || professional.fees_max <= maxFee);

    return matchesQuery && matchesField && matchesLocation && matchesFees;
  });
};
