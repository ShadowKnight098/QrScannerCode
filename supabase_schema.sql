-- SQL Schema for Qrly Master QR Profile SaaS Platform
-- Paste this script into your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query -> Run)

-- 1. Create Profiles Table (syncs with Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT,
  email TEXT,
  bio TEXT,
  avatar_url TEXT,
  theme TEXT DEFAULT 'champagne' NOT NULL, -- champagne, obsidian, classic, warm-gold
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Allow users to update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Trigger to automatically create a profile when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, bio, theme)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', 'New Designer'),
    new.email,
    'Bespoke designer profile. Scan the master code to inspect custom links.',
    'champagne'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. Create Custom Links Table (Link-in-Bio links)
CREATE TABLE IF NOT EXISTS public.profile_links (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  icon TEXT DEFAULT 'website' NOT NULL, -- website, instagram, twitter, linkedin, github, email, whatsapp, upi, phone
  sort_order INT DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on Profile Links
ALTER TABLE public.profile_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to links" ON public.profile_links
  FOR SELECT USING (true);

CREATE POLICY "Allow users to manage own links" ON public.profile_links
  FOR ALL USING (auth.uid() = user_id);


-- 3. Create Scan Telemetry Logs Table (tracks hits to public profile page)
CREATE TABLE IF NOT EXISTS public.profile_scans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  device TEXT, -- Mobile, Desktop, Tablet
  os TEXT, -- iOS, Android, Windows, macOS, etc.
  browser TEXT, -- Chrome, Safari, etc.
  referrer TEXT,
  country TEXT DEFAULT 'Unknown',
  scanned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on Profile Scans
ALTER TABLE public.profile_scans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to view own profile scans" ON public.profile_scans
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow public insert of profile scans" ON public.profile_scans
  FOR INSERT WITH CHECK (true);


-- 4. Create Storage Bucket for Avatar Images
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT (id) DO NOTHING;

-- RLS policies for storage bucket 'avatars'
CREATE POLICY "Public Avatar Access" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users can upload avatars" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update own avatars" ON storage.objects
  FOR UPDATE USING (bucket_id = 'avatars' AND owner::text = auth.uid()::text);

CREATE POLICY "Users can delete own avatars" ON storage.objects
  FOR DELETE USING (bucket_id = 'avatars' AND owner::text = auth.uid()::text);
  