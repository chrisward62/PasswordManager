
import { useState, useEffect } from "react";
import { PasswordEntry } from "@/types";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { loadPasswordsFromStorage, formatPasswordData } from "./utils";

export function useLoadPasswords(user: User | null) {
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load passwords from Supabase when user logs in
  useEffect(() => {
    const loadPasswords = async () => {
      if (!user) {
        setPasswords([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        // Try to load from Supabase first
        const { data: supabaseData, error } = await supabase
          .from('passwords')
          .select('*')
          .eq('user_id', user.id);
          
        if (error) {
          console.error('Error loading passwords from Supabase:', error);
          // Fall back to local storage if Supabase fails
          const localPasswords = loadPasswordsFromStorage(user);
          setPasswords(localPasswords);
        } else if (supabaseData && supabaseData.length > 0) {
          // Format the data from Supabase
          const formattedData = supabaseData.map(formatPasswordData);
          setPasswords(formattedData);
        } else {
          // If no data in Supabase, check localStorage for migration
          const localPasswords = loadPasswordsFromStorage(user);
          
          if (localPasswords.length > 0) {
            // Migrate localStorage passwords to Supabase
            for (const pwd of localPasswords) {
              await supabase.from('passwords').insert({
                id: pwd.id,
                user_id: user.id,
                title: pwd.title,
                username: pwd.username,
                password: pwd.password,
                url: pwd.url,
                notes: pwd.notes,
                color: pwd.color,
                created_at: pwd.createdAt.toISOString(),
                updated_at: pwd.updatedAt.toISOString()
              });
            }
            
            setPasswords(localPasswords);
          } else {
            setPasswords([]);
          }
        }
      } catch (error) {
        console.error('Error in password loading process:', error);
        setPasswords([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadPasswords();
  }, [user]);

  return { passwords, setPasswords, isLoading };
}
