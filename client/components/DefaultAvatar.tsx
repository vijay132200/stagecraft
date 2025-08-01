import { User } from 'lucide-react';

interface DefaultAvatarProps {
  size?: number;
  className?: string;
}

export function DefaultAvatar({ size = 300, className = "" }: DefaultAvatarProps) {
  return (
    <div 
      className={`bg-gray-300 flex items-center justify-center rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      <User 
        className="text-gray-500" 
        style={{ width: size * 0.6, height: size * 0.6 }}
      />
    </div>
  );
}

// Generate a data URL for the default avatar
export function getDefaultAvatarUrl(size: number = 300): string {
  // Create an SVG that looks like Facebook's default avatar
  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="#d1d5db" rx="${size/2}"/>
      <g transform="translate(${size * 0.2}, ${size * 0.2})">
        <svg width="${size * 0.6}" height="${size * 0.6}" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="1.5">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      </g>
    </svg>
  `;
  
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
