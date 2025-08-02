// Persistent database using localStorage for data persistence across sessions
import { Expert, User } from './completeDatabase';

const STORAGE_KEYS = {
  EXPERTS: 'stagecraft_experts',
  USERS: 'stagecraft_users',
  PASSWORDS: 'stagecraft_passwords'
};

// Get data from localStorage
export function getStoredExperts(): Expert[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.EXPERTS);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading experts from storage:', error);
    return [];
  }
}

export function getStoredUsers(): User[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading users from storage:', error);
    return [];
  }
}

export function getStoredPasswords(): { email: string; password: string }[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PASSWORDS);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading passwords from storage:', error);
    return [];
  }
}

// Save data to localStorage
export function saveExpertsToStorage(experts: Expert[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.EXPERTS, JSON.stringify(experts));
    console.log('✅ Experts saved to localStorage:', experts.length);
  } catch (error) {
    console.error('Error saving experts to storage:', error);
  }
}

export function saveUsersToStorage(users: User[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    console.log('✅ Users saved to localStorage:', users.length);
  } catch (error) {
    console.error('Error saving users to storage:', error);
  }
}

export function savePasswordsToStorage(passwords: { email: string; password: string }[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.PASSWORDS, JSON.stringify(passwords));
    console.log('✅ Passwords saved to localStorage');
  } catch (error) {
    console.error('Error saving passwords to storage:', error);
  }
}

// Clear all data (for testing)
export function clearAllStorageData(): void {
  if (typeof localStorage === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
  console.log('🗑️ All storage data cleared');
}

// Debug function to log current storage state
export function debugStorageState(): void {
  if (typeof localStorage === 'undefined') {
    console.log('❌ localStorage not available');
    return;
  }
  
  console.log('📊 Current Storage State:');
  console.log('- Experts:', getStoredExperts().length);
  console.log('- Users:', getStoredUsers().length);
  console.log('- Passwords:', getStoredPasswords().length);
  
  const experts = getStoredExperts();
  console.log('- Pending Experts:', experts.filter(e => e.status === 'pending').length);
  console.log('- Approved Experts:', experts.filter(e => e.status === 'approved').length);
}
