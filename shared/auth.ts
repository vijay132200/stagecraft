// Authentication system for STAGECRAFT platform
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'expert' | 'client';
  status: 'active' | 'pending' | 'suspended';
  profile?: {
    phone?: string;
    location?: string;
    bio?: string;
    field_of_expertise?: string;
    experience_years?: number;
    fees_min?: number;
    fees_max?: number;
    availability_start?: string;
    availability_end?: string;
    avatar?: string;
  };
  createdAt: string;
  lastLogin?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role: 'expert' | 'client';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// In-memory storage for demo (replace with real database in production)
let users: User[] = [
  {
    id: 'admin-1',
    email: 'grishab995@gmail.com',
    name: 'Hardik Pandya',
    role: 'admin',
    status: 'active',
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  }
];

let sessions: { token: string; userId: string; expiresAt: string }[] = [];

// Simple password storage (in production, use proper hashing)
let passwordStore: { email: string; password: string }[] = [
  { email: 'grishab995@gmail.com', password: 'Vijaymallya735' }
];

// Generate simple session token
function generateToken(): string {
  return Math.random().toString(36).substr(2) + Date.now().toString(36);
}

// Hash password (simplified - use bcrypt in production)
function hashPassword(password: string): string {
  return btoa(password); // Base64 encoding for demo
}

// Verify password
function verifyPassword(password: string, hash: string): boolean {
  return btoa(password) === hash;
}

// Register new user
export function registerUser(data: RegisterData): { success: boolean; user?: User; error?: string } {
  try {
    // Check if user already exists
    const existingUser = users.find(u => u.email === data.email);
    if (existingUser) {
      return { success: false, error: 'User already exists' };
    }

    // Create new user
    const newUser: User = {
      id: `${data.role}-${Date.now()}`,
      email: data.email,
      name: data.name,
      role: data.role,
      status: data.role === 'expert' ? 'pending' : 'active',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    
    // Store password
    passwordStore.push({
      email: data.email,
      password: hashPassword(data.password)
    });

    return { success: true, user: newUser };
  } catch (error) {
    return { success: false, error: 'Registration failed' };
  }
}

// Login user
export function loginUser(credentials: LoginCredentials): { success: boolean; token?: string; user?: User; error?: string } {
  try {
    // Find user
    const user = users.find(u => u.email === credentials.email);
    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Check password
    const storedPassword = passwordStore.find(p => p.email === credentials.email);
    if (!storedPassword || !verifyPassword(credentials.password, storedPassword.password)) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Check user status
    if (user.status === 'suspended') {
      return { success: false, error: 'Account suspended' };
    }

    // Generate session token
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours
    
    sessions.push({ token, userId: user.id, expiresAt });

    // Update last login
    user.lastLogin = new Date().toISOString();

    return { success: true, token, user };
  } catch (error) {
    return { success: false, error: 'Login failed' };
  }
}

// Verify session token
export function verifyToken(token: string): { valid: boolean; user?: User } {
  try {
    const session = sessions.find(s => s.token === token);
    if (!session) {
      return { valid: false };
    }

    // Check if token is expired
    if (new Date(session.expiresAt) < new Date()) {
      // Remove expired session
      sessions = sessions.filter(s => s.token !== token);
      return { valid: false };
    }

    // Find user
    const user = users.find(u => u.id === session.userId);
    if (!user) {
      return { valid: false };
    }

    return { valid: true, user };
  } catch (error) {
    return { valid: false };
  }
}

// Logout user
export function logoutUser(token: string): boolean {
  try {
    sessions = sessions.filter(s => s.token !== token);
    return true;
  } catch (error) {
    return false;
  }
}

// Get user by ID
export function getUserById(id: string): User | null {
  return users.find(u => u.id === id) || null;
}

// Update user profile
export function updateUserProfile(userId: string, updates: Partial<User['profile']>): { success: boolean; user?: User; error?: string } {
  try {
    const user = users.find(u => u.id === userId);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    user.profile = { ...user.profile, ...updates };
    return { success: true, user };
  } catch (error) {
    return { success: false, error: 'Update failed' };
  }
}

// Admin functions
export function getAllUsers(): User[] {
  return users;
}

export function updateUserStatus(userId: string, status: User['status']): { success: boolean; user?: User; error?: string } {
  try {
    const user = users.find(u => u.id === userId);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    user.status = status;
    return { success: true, user };
  } catch (error) {
    return { success: false, error: 'Update failed' };
  }
}

// Session management in browser
export function saveTokenToStorage(token: string): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('stagecraft_token', token);
  }
}

export function getTokenFromStorage(): string | null {
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem('stagecraft_token');
  }
  return null;
}

export function removeTokenFromStorage(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('stagecraft_token');
  }
}
