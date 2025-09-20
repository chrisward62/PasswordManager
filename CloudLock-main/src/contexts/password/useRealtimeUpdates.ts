
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';
import { PasswordEntry } from '@/types';
import { toast } from '@/components/ui/use-toast';
import { toast as sonnerToast } from "sonner";

export function useRealtimeUpdates(
  user: User | null,
  passwords: PasswordEntry[],
  setPasswords: React.Dispatch<React.SetStateAction<PasswordEntry[]>>
) {
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('password-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'passwords',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('Received realtime update:', payload);

          if (payload.eventType === 'INSERT' && payload.new) {
            // Format the data properly for PasswordEntry
            const newPassword: PasswordEntry = {
              id: payload.new.id,
              title: payload.new.title,
              username: payload.new.username,
              password: payload.new.password,
              url: payload.new.url,
              notes: payload.new.notes,
              color: payload.new.color,
              createdAt: new Date(payload.new.created_at),
              updatedAt: new Date(payload.new.updated_at),
              files: payload.new.files ? payload.new.files.map((file: any) => ({
                id: file.id,
                name: file.name,
                size: file.size,
                type: file.type,
                url: file.url,
                createdAt: new Date(file.created_at)
              })) : []
            };

            // Only add if it doesn't already exist (prevent duplicates)
            setPasswords(prev => {
              if (!prev.some(p => p.id === newPassword.id)) {
                sonnerToast.info("Password Added", {
                  description: `${newPassword.title} was added from another device`
                });
                return [...prev, newPassword];
              }
              return prev;
            });
          } 
          else if (payload.eventType === 'UPDATE' && payload.new) {
            // Update the password in the state
            setPasswords(prev => 
              prev.map(p => {
                if (p.id === payload.new.id) {
                  // If this is our own update, don't show a notification
                  if (Math.abs(new Date(payload.new.updated_at).getTime() - p.updatedAt.getTime()) > 5000) {
                    sonnerToast.info("Password Updated", {
                      description: `${payload.new.title} was updated from another device`
                    });
                  }
                  
                  return {
                    ...p,
                    title: payload.new.title,
                    username: payload.new.username,
                    password: payload.new.password,
                    url: payload.new.url,
                    notes: payload.new.notes,
                    color: payload.new.color,
                    updatedAt: new Date(payload.new.updated_at),
                    files: payload.new.files ? payload.new.files.map((file: any) => ({
                      id: file.id,
                      name: file.name,
                      size: file.size,
                      type: file.type,
                      url: file.url,
                      createdAt: new Date(file.created_at)
                    })) : p.files
                  };
                }
                return p;
              })
            );
          } 
          else if (payload.eventType === 'DELETE' && payload.old) {
            // Remove the deleted password from state
            setPasswords(prev => {
              const filteredPasswords = prev.filter(p => p.id !== payload.old.id);
              if (filteredPasswords.length !== prev.length) {
                sonnerToast.info("Password Deleted", {
                  description: "A password was deleted from another device"
                });
              }
              return filteredPasswords;
            });
          }
        }
      )
      .subscribe();

    // Cleanup function
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, setPasswords]);

  // This hook doesn't return anything, it just sets up the realtime listener
  return null;
}
