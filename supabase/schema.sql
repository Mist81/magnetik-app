-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUMS
CREATE TYPE user_type AS ENUM ('creator', 'connector');
CREATE TYPE verification_status AS ENUM ('verified', 'manual', 'self-reported', 'unverified');
CREATE TYPE platform_type AS ENUM ('youtube', 'instagram', 'tiktok', 'x');
CREATE TYPE swipe_type AS ENUM ('like', 'skip');
CREATE TYPE match_status AS ENUM ('active', 'unmatched', 'blocked');
CREATE TYPE subscription_plan AS ENUM ('basic', 'premium');
CREATE TYPE boost_type AS ENUM ('visibility', 'super_like', 'featured');
CREATE TYPE report_reason AS ENUM ('spam', 'inappropriate', 'harassment', 'fake_profile', 'other');
CREATE TYPE report_status AS ENUM ('pending', 'reviewed', 'resolved');

-- 2. TABLES

-- Users Table
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    phone TEXT UNIQUE,
    user_type user_type NOT NULL DEFAULT 'connector',
    username TEXT UNIQUE,
    bio TEXT,
    location_city TEXT,
    location_country TEXT,
    latitude NUMERIC,
    longitude NUMERIC,
    is_premium BOOLEAN DEFAULT FALSE,
    profile_photo_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Photos
CREATE TABLE public.user_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    photo_url TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Verifications
CREATE TABLE public.creator_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    platform platform_type NOT NULL,
    platform_username TEXT NOT NULL,
    follower_count INTEGER DEFAULT 0,
    verification_status verification_status DEFAULT 'unverified',
    verified_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    oauth_token TEXT, -- Ideally encrypted, handled by app logic
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Interests
CREATE TABLE public.user_interests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    interest TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Swipes
CREATE TABLE public.swipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    target_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    swipe_type swipe_type NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, target_user_id)
);

-- Matches
CREATE TABLE public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id_1 UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    user_id_2 UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    matched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_message_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id_1, user_id_2)
);

-- Messages
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE NOT NULL,
    sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    message_text TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscriptions
CREATE TABLE public.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    plan_type subscription_plan NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_date TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    auto_renew BOOLEAN DEFAULT TRUE,
    stripe_subscription_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Boosts
CREATE TABLE public.boosts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    boost_type boost_type NOT NULL,
    purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    stripe_transaction_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Blocks
CREATE TABLE public.blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    blocker_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    blocked_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(blocker_id, blocked_id)
);

-- Reports
CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    reported_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    reason report_reason NOT NULL,
    description TEXT,
    status report_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- 3. ROW LEVEL SECURITY (RLS)

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boosts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Users Policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile via trigger" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- User Photos Policies
CREATE POLICY "Photos are viewable by everyone" ON public.user_photos FOR SELECT USING (true);
CREATE POLICY "Users can upload own photos" ON public.user_photos FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own photos" ON public.user_photos FOR DELETE USING (auth.uid() = user_id);

-- Creator Verifications Policies
CREATE POLICY "Verifications viewable by everyone" ON public.creator_verifications FOR SELECT USING (true);
CREATE POLICY "Creators can insert own request" ON public.creator_verifications FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Swipes Policies
CREATE POLICY "Users can view own swipes" ON public.swipes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create swipes" ON public.swipes FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Matches Policies
CREATE POLICY "Users find their own matches" ON public.matches FOR SELECT USING (
    auth.uid() = user_id_1 OR auth.uid() = user_id_2
);

-- Messages Policies
CREATE POLICY "Users view messages in their matches" ON public.messages FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.matches m
        WHERE m.id = match_id
        AND (m.user_id_1 = auth.uid() OR m.user_id_2 = auth.uid())
    )
);
CREATE POLICY "Users send messages to their matches" ON public.messages FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
        SELECT 1 FROM public.matches m
        WHERE m.id = match_id
        AND (m.user_id_1 = auth.uid() OR m.user_id_2 = auth.uid())
    )
);

-- Subscriptions/Boosts/Blocks/Reports
CREATE POLICY "Users view own subscription" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users view own boosts" ON public.boosts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users manage blocks" ON public.blocks FOR ALL USING (auth.uid() = blocker_id);
CREATE POLICY "Users create reports" ON public.reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);


-- 4. FUNCTIONS & TRIGGERS

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, username)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'username');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new auth user
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON public.messages FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Function to check for mutual match on swipe
CREATE OR REPLACE FUNCTION public.check_match()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if swipe is a 'like'
  IF NEW.swipe_type = 'like' THEN
    -- Check if the target user has already liked the current user
    IF EXISTS (
      SELECT 1 FROM public.swipes
      WHERE user_id = NEW.target_user_id
      AND target_user_id = NEW.user_id
      AND swipe_type = 'like'
    ) THEN
      -- Create a match!
      INSERT INTO public.matches (user_id_1, user_id_2)
      VALUES (LEAST(NEW.user_id, NEW.target_user_id), GREATEST(NEW.user_id, NEW.target_user_id));
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_swipe_created
  AFTER INSERT ON public.swipes
  FOR EACH ROW EXECUTE PROCEDURE public.check_match();


-- 5. STORAGE BUCKETS (Instructions in comments as this needs SQL Editor/Dashboard usually)
-- insert into storage.buckets (id, name, public) values ('profile-photos', 'profile-photos', true);
-- insert into storage.buckets (id, name, public) values ('messages-media', 'messages-media', false);
