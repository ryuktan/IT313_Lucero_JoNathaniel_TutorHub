import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

function friendlyAuthError(message: string): string {
  const text = message.toLowerCase();
  if (text.includes('invalid login credentials')) return 'Wrong email or password.';
  if (text.includes('user already registered')) return 'That email is already registered. Try logging in.';
  if (text.includes('email not confirmed')) return 'Please confirm your email first, then log in.';
  if (text.includes('password should be at least')) return 'Your password needs at least 6 characters.';
  if (text.includes('unable to validate email')) return 'Please enter a valid email address.';
  if (/network|fetch|offline|timeout/.test(text)) {
    return 'You appear to be offline. Check your connection and try again.';
  }
  return 'Something went wrong. Please try again.';
}

export async function signIn(email: string, password: string): Promise<Session> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(friendlyAuthError(error.message));
  if (!data.session) throw new Error('Something went wrong. Please try again.');
  return data.session;
}

export async function signUp(email: string, password: string): Promise<Session | null> {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(friendlyAuthError(error.message));
  return data.session;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(friendlyAuthError(error.message));
}