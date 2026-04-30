
-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  display_name TEXT,
  age INT,
  weight_kg NUMERIC,
  height_cm NUMERIC,
  activity_level TEXT,
  dietary_preference TEXT,
  goal TEXT,
  target_calories INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile select" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Trigger to auto-create profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Dishes (public read)
CREATE TABLE public.dishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  category TEXT NOT NULL,
  dietary TEXT NOT NULL,
  description TEXT,
  calories INT NOT NULL,
  protein_g NUMERIC NOT NULL,
  carbs_g NUMERIC NOT NULL,
  fat_g NUMERIC NOT NULL,
  fiber_g NUMERIC NOT NULL DEFAULT 0,
  serving_size TEXT,
  emoji TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.dishes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "dishes public read" ON public.dishes FOR SELECT USING (true);

-- Thali analyses (per user)
CREATE TABLE public.thali_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  thali_name TEXT,
  region TEXT,
  image_url TEXT,
  dishes JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_calories INT,
  total_protein_g NUMERIC,
  total_carbs_g NUMERIC,
  total_fat_g NUMERIC,
  total_fiber_g NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.thali_analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own thali select" ON public.thali_analyses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own thali insert" ON public.thali_analyses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own thali delete" ON public.thali_analyses FOR DELETE USING (auth.uid() = user_id);

-- Meal plans
CREATE TABLE public.meal_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  name TEXT,
  target_calories INT NOT NULL,
  goal TEXT,
  days JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.meal_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own plan select" ON public.meal_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own plan insert" ON public.meal_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own plan delete" ON public.meal_plans FOR DELETE USING (auth.uid() = user_id);

-- Chat messages
CREATE TABLE public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own chat select" ON public.chat_messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own chat insert" ON public.chat_messages FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Storage bucket for thali images
INSERT INTO storage.buckets (id, name, public) VALUES ('thali-images', 'thali-images', true);
CREATE POLICY "thali images public read" ON storage.objects FOR SELECT USING (bucket_id = 'thali-images');
CREATE POLICY "thali images auth upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'thali-images' AND auth.uid() IS NOT NULL);

-- Seed dishes
INSERT INTO public.dishes (name, region, category, dietary, description, calories, protein_g, carbs_g, fat_g, fiber_g, serving_size, emoji) VALUES
('Butter Chicken', 'Mughlai', 'Main Course', 'Non-Vegetarian', 'Creamy tomato-based chicken curry from Delhi', 438, 28, 12, 32, 2, '1 bowl (250g)', '🍗'),
('Paneer Tikka Masala', 'Punjabi', 'Main Course', 'Vegetarian', 'Grilled paneer in spiced tomato gravy', 380, 18, 14, 28, 3, '1 bowl (200g)', '🧀'),
('Masala Dosa', 'South Indian', 'Breakfast', 'Vegetarian', 'Crispy rice crepe with spiced potato filling', 387, 8, 50, 17, 4, '1 dosa', '🥞'),
('Chole Bhature', 'Punjabi', 'Main Course', 'Vegan', 'Spiced chickpea curry with fried bread', 650, 18, 80, 28, 12, '1 plate', '🫓'),
('Hyderabadi Biryani', 'Hyderabadi', 'Main Course', 'Non-Vegetarian', 'Fragrant basmati rice with marinated meat', 540, 22, 65, 22, 3, '1 plate (300g)', '🍛'),
('Pav Bhaji', 'Maharashtrian', 'Street Food', 'Vegetarian', 'Spiced mashed vegetable curry with buttered buns', 480, 12, 60, 22, 8, '1 plate', '🥖'),
('Rajma Chawal', 'North Indian', 'Main Course', 'Vegan', 'Red kidney beans curry with steamed rice', 420, 16, 70, 8, 14, '1 plate', '🫘'),
('Dal Tadka', 'North Indian', 'Main Course', 'Vegetarian', 'Yellow lentil dal with tempered spices', 220, 12, 30, 6, 9, '1 bowl (200g)', '🍲'),
('Chettinad Chicken', 'Chettinad', 'Main Course', 'Non-Vegetarian', 'Spicy Tamil Nadu chicken with black pepper', 380, 30, 8, 24, 2, '1 bowl', '🌶️'),
('Galouti Kebab', 'Awadhi', 'Appetizer', 'Non-Vegetarian', 'Melt-in-mouth Lucknowi minced meat patties', 290, 22, 6, 20, 1, '4 pieces', '🍢'),
('Idli Sambar', 'South Indian', 'Breakfast', 'Vegan', 'Steamed rice cakes with lentil stew', 280, 10, 52, 4, 6, '4 idlis + sambar', '⚪'),
('Aloo Paratha', 'Punjabi', 'Breakfast', 'Vegetarian', 'Stuffed potato flatbread with butter', 330, 7, 45, 13, 4, '1 paratha', '🥔'),
('Vada Pav', 'Maharashtrian', 'Street Food', 'Vegan', 'Mumbai potato fritter sandwich', 290, 7, 38, 13, 3, '1 pav', '🍔'),
('Palak Paneer', 'Punjabi', 'Main Course', 'Vegetarian', 'Cottage cheese in creamy spinach gravy', 320, 16, 12, 24, 5, '1 bowl', '🥬'),
('Fish Curry Goan', 'Goan', 'Main Course', 'Non-Vegetarian', 'Coconut-based tangy fish curry', 350, 28, 10, 22, 2, '1 bowl', '🐟'),
('Misal Pav', 'Maharashtrian', 'Street Food', 'Vegan', 'Sprouted moth bean curry with bread', 380, 14, 55, 12, 11, '1 plate', '🌶️'),
('Rogan Josh', 'Kashmiri', 'Main Course', 'Non-Vegetarian', 'Slow-cooked lamb in aromatic Kashmiri spices', 420, 32, 6, 30, 1, '1 bowl', '🐑'),
('Sambar Rice', 'South Indian', 'Main Course', 'Vegan', 'Tangy lentil curry mixed with rice', 320, 10, 58, 6, 7, '1 plate', '🍚'),
('Dhokla', 'Gujarati', 'Snack', 'Vegetarian', 'Steamed fermented gram flour cake', 160, 6, 25, 4, 3, '4 pieces', '🟡'),
('Litti Chokha', 'Bihari', 'Main Course', 'Vegan', 'Roasted wheat balls with mashed eggplant', 380, 12, 55, 12, 10, '1 plate', '🟤'),
('Mango Lassi', 'Punjabi', 'Beverage', 'Vegetarian', 'Sweet yogurt mango drink', 220, 6, 38, 5, 1, '1 glass (300ml)', '🥭'),
('Gulab Jamun', 'North Indian', 'Dessert', 'Vegetarian', 'Fried milk dumplings in sugar syrup', 280, 4, 38, 12, 0, '2 pieces', '🟫'),
('Tandoori Roti', 'Punjabi', 'Bread', 'Vegan', 'Whole wheat clay-oven flatbread', 120, 4, 22, 2, 3, '1 roti (40g)', '🫓'),
('Steamed Basmati Rice', 'Pan-Indian', 'Side', 'Vegan', 'Plain steamed long-grain basmati', 200, 4, 45, 0, 1, '1 cup (150g)', '🍚');
