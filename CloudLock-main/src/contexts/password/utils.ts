
import { PasswordEntry } from "@/types";
import { User } from "@supabase/supabase-js";

/**
 * Formats password data from Supabase to our application format
 */
export function formatPasswordData(item: any): PasswordEntry {
  return {
    ...item,
    createdAt: new Date(item.created_at || item.createdAt),
    updatedAt: new Date(item.updated_at || item.updatedAt),
    files: item.files || [],
    color: item.color as any // Type casting required due to Supabase returning a string
  };
}

/**
 * Load passwords from local storage as backup
 */
export function loadPasswordsFromStorage(user: User): PasswordEntry[] {
  try {
    const storedPasswords = localStorage.getItem(`cloudlock_passwords_${user.email}`);
    if (storedPasswords) {
      const parsedPasswords = JSON.parse(storedPasswords);
      return parsedPasswords.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt)
      }));
    }
  } catch (e) {
    console.error('Error loading passwords from storage:', e);
  }
  return [];
}

/**
 * Save passwords to local storage as backup
 */
export function savePasswordsToStorage(user: User | null, passwords: PasswordEntry[]): void {
  if (user) {
    localStorage.setItem(`cloudlock_passwords_${user.email}`, JSON.stringify(passwords));
  }
}
