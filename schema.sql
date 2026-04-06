-- Enum for user roles
CREATE TYPE user_role AS ENUM ('user', 'subscriber', 'admin');

-- Profiles Table (Extended user data)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    role user_role DEFAULT 'user'::user_role,
    generation_count INTEGER DEFAULT 0, -- Tracks total generations
    stripe_customer_id TEXT UNIQUE,
    stripe_subscription_id TEXT UNIQUE,
    subscription_status TEXT, -- e.g., 'active', 'canceled', 'past_due'
    subscription_plan TEXT, -- To track limits
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Prompts Table (History of generated prompts)
CREATE TABLE public.prompts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    prompt_text TEXT NOT NULL,
    generated_result TEXT NOT NULL,
    model_used TEXT NOT NULL, -- e.g., 'o1-preview', 'gpt-4o'
    tokens_used INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- RLS Policies for Profiles
-- ==========================================

-- Users can read their own profile
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

-- Admins can read all profiles
CREATE POLICY "Admins can view all profiles"
    ON public.profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only service role (Server Actions/Webhooks) can update profiles (Stripe webhooks, generation counts)
-- Direct client-side updates to profiles are blocked for security.

-- ==========================================
-- RLS Policies for Prompts
-- ==========================================

-- Users can read their own prompt history
CREATE POLICY "Users can view own prompts"
    ON public.prompts FOR SELECT
    USING (auth.uid() = user_id);

-- Admins can read all prompts
CREATE POLICY "Admins can view all prompts"
    ON public.prompts FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Users can insert prompts (The actual generation logic/limits should be enforced at the API/Server Action level)
-- The Server Action will verify: Email verified, Role, and Generation Count before inserting here.
CREATE POLICY "Users can insert own prompts"
    ON public.prompts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- Triggers and Functions
-- ==========================================

-- Trigger to automatically create a profile when a new user signs up in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, role)
    VALUES (
        NEW.id,
        NEW.email,
        -- Automatically assign admin role to specific email
        CASE 
            WHEN NEW.email = 'admin@yourdomain.com' THEN 'admin'::user_role
            ELSE 'user'::user_role
        END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_modtime
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
