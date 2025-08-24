// Validation utilities for STAGECRAFT platform

// UUID validation
export function isValidUUID(str: string): boolean {
  if (!str || typeof str !== "string") return false;
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

// Email validation
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Safe integer parsing
export function safeParseInt(
  value: string | number | undefined,
  defaultValue: number = 0,
): number {
  if (typeof value === "number") return Math.floor(value);
  if (typeof value === "string") {
    const parsed = parseInt(value.trim(), 10);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

// Safe JSON parsing
export function safeParseJSON<T = any>(jsonString: string, defaultValue: T): T {
  try {
    return JSON.parse(jsonString);
  } catch {
    return defaultValue;
  }
}

// Sanitize search strings for database queries
export function sanitizeSearchString(input: string): string {
  if (!input || typeof input !== "string") return "";
  // Remove potentially problematic characters for JSON and SQL
  return input.replace(/[{}[\]"'\\]/g, "").trim();
}

// Validate booking data
export interface BookingValidationResult {
  isValid: boolean;
  errors: string[];
}

export function validateBookingData(data: {
  clientName?: string;
  clientEmail?: string;
  eventType?: string;
  audienceSize?: string;
}): BookingValidationResult {
  const errors: string[] = [];

  if (!data.clientName || data.clientName.trim().length < 2) {
    errors.push("Client name must be at least 2 characters long");
  }

  if (!data.clientEmail || !isValidEmail(data.clientEmail)) {
    errors.push("Please provide a valid email address");
  }

  if (!data.eventType || data.eventType.trim().length < 3) {
    errors.push("Event type must be at least 3 characters long");
  }

  if (data.audienceSize && safeParseInt(data.audienceSize, -1) < 0) {
    errors.push("Audience size must be a positive number");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Database error helper
export function getDatabaseErrorMessage(error: any): string {
  if (!error) return "Unknown error occurred";

  const message = error.message || error.toString();

  // Handle common Supabase/PostgreSQL errors
  if (message.includes("row level security")) {
    return "Permission denied. Please ensure you are properly authenticated.";
  }

  if (message.includes("duplicate key")) {
    return "This record already exists.";
  }

  if (message.includes("foreign key")) {
    return "Invalid reference to related data.";
  }

  if (message.includes("invalid input syntax for type uuid")) {
    return "Invalid ID format provided.";
  }

  if (message.includes("invalid input syntax for type json")) {
    return "Invalid data format provided.";
  }

  if (message.includes("relation") && message.includes("does not exist")) {
    return "Database table not found. Please ensure the database is properly set up.";
  }

  if (message.includes("connect")) {
    return "Unable to connect to database. Please check your connection.";
  }

  // Return the original message if it's user-friendly, otherwise a generic message
  if (
    message.length < 100 &&
    !message.includes("pg_") &&
    !message.includes("ERROR:")
  ) {
    return message;
  }

  return "An error occurred while processing your request. Please try again.";
}
