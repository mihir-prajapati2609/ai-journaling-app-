-- ============================================
-- SoulBook Database Schema
-- Migration 003: Insights, Patterns, Manifestations, Memory Vault, Quotes
-- ============================================

-- AI-generated insights per journal entry
CREATE TABLE public.insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  entry_id UUID REFERENCES public.journal_entries(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('summary', 'emotional', 'psychology', 'daily')),
  summary TEXT,
  emotional_analysis TEXT,
  psychology_insight TEXT,
  patterns JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Long-term emotional/behavioral patterns
CREATE TABLE public.emotional_patterns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  pattern_name TEXT NOT NULL,
  description TEXT,
  frequency INTEGER DEFAULT 1,
  related_emotions TEXT[] DEFAULT '{}',
  timeline JSONB DEFAULT '[]',
  first_detected TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_detected TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Manifestations / goals / desires
CREATE TABLE public.manifestations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'achieved', 'released', 'paused')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  related_entries JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Memory Vault — significant moments
CREATE TABLE public.memory_vault (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  entry_id UUID REFERENCES public.journal_entries(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  significance TEXT,
  category TEXT CHECK (category IN ('life-changing', 'big-win', 'major-lesson', 'breakthrough', 'relationship', 'personal')),
  importance_score INTEGER DEFAULT 50 CHECK (importance_score >= 0 AND importance_score <= 100),
  event_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Daily quotes
CREATE TABLE public.quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  text_en TEXT,
  text_hi TEXT,
  author TEXT,
  category TEXT,
  display_date DATE
);

-- Indexes
CREATE INDEX idx_insights_user ON public.insights(user_id);
CREATE INDEX idx_insights_entry ON public.insights(entry_id);
CREATE INDEX idx_patterns_user ON public.emotional_patterns(user_id);
CREATE INDEX idx_manifestations_user ON public.manifestations(user_id);
CREATE INDEX idx_manifestations_status ON public.manifestations(user_id, status);
CREATE INDEX idx_memory_vault_user ON public.memory_vault(user_id);
CREATE INDEX idx_memory_vault_importance ON public.memory_vault(user_id, importance_score DESC);

-- Enable RLS
ALTER TABLE public.insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emotional_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manifestations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can access own insights" ON public.insights
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can access own patterns" ON public.emotional_patterns
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can access own manifestations" ON public.manifestations
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can access own memories" ON public.memory_vault
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can read quotes" ON public.quotes
  FOR SELECT USING (true);

-- Manifestation updated_at trigger
CREATE TRIGGER manifestations_updated_at
  BEFORE UPDATE ON public.manifestations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed initial quotes
INSERT INTO public.quotes (text_en, text_hi, author, category) VALUES
  ('The unexamined life is not worth living.', 'Jo zindagi jaanchi na jaye, woh jeene ke laayak nahi.', 'Socrates', 'wisdom'),
  ('Knowing yourself is the beginning of all wisdom.', 'Apne aap ko jaanna sabse badi vidya hai.', 'Aristotle', 'self-awareness'),
  ('Your task is not to seek for love, but merely to seek and find all the barriers within yourself that you have built against it.', 'Tumhara kaam pyaar dhoondhna nahi, balki apne andar ki deewaron ko girna hai.', 'Rumi', 'love'),
  ('The wound is the place where the Light enters you.', 'Dard woh jagah hai jahan se roshni andar aati hai.', 'Rumi', 'healing'),
  ('What lies behind us and what lies before us are tiny matters compared to what lies within us.', 'Jo peeche chhoot gaya aur jo aage hai, woh sab kuch hamare andar se chhota hai.', 'Ralph Waldo Emerson', 'inner-strength'),
  ('The only journey is the one within.', 'Asli safar woh hai jo andar ka hai.', 'Rainer Maria Rilke', 'journey'),
  ('Until you make the unconscious conscious, it will direct your life and you will call it fate.', 'Jab tak tum apne andar ke anjaane ko nahi jaanoge, woh tumhari zindagi chalayega.', 'Carl Jung', 'psychology'),
  ('You are not a drop in the ocean. You are the entire ocean in a drop.', 'Tum samundar mein ek boond nahi ho. Tum ek boond mein poora samundar ho.', 'Rumi', 'identity'),
  ('The privilege of a lifetime is to become who you truly are.', 'Zindagi ka sabse bada saubhagya yeh hai ki tum woh ban jao jo tum sach mein ho.', 'Carl Jung', 'authenticity'),
  ('Be yourself; everyone else is already taken.', 'Apne aap bano; baaki sab log pehle se le liye gaye hain.', 'Oscar Wilde', 'authenticity');
