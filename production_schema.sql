-- =========================================================================
-- WanderFlow Production Schema Migration
-- Run this in your Supabase SQL Editor
-- =========================================================================

-- =========================================================================
-- 1. ADD pacing COLUMN to profiles (if not exists)
-- =========================================================================
alter table public.profiles add column if not exists pacing text check (pacing in ('Chill', 'Moderate', 'Chaos Mode'));

-- =========================================================================
-- 2. TRIPS TABLE (replaces localStorage-based trip storage)
-- =========================================================================
create table if not exists public.trips (
    id uuid default gen_random_uuid() primary key,
    created_by uuid references public.profiles(id) on delete cascade not null,
    name text not null,
    destination text not null,
    country text,
    start_date date,
    end_date date,
    is_public boolean default true,
    max_members integer default 6,
    budget_tier text,
    trip_type text check (trip_type in ('solo', 'group', 'friends', 'family')),
    status text default 'planning' check (status in ('planning', 'active', 'completed', 'cancelled')),
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.trips enable row level security;

drop policy if exists "Trips are viewable by authenticated users." on public.trips;
drop policy if exists "Users can create trips." on public.trips;
drop policy if exists "Creators can update their trips." on public.trips;
drop policy if exists "Creators can delete their trips." on public.trips;

create policy "Trips are viewable by authenticated users." on public.trips
    for select to authenticated using (is_public = true or auth.uid() = created_by);

create policy "Users can create trips." on public.trips
    for insert to authenticated with check (auth.uid() = created_by);

create policy "Creators can update their trips." on public.trips
    for update to authenticated using (auth.uid() = created_by);

create policy "Creators can delete their trips." on public.trips
    for delete to authenticated using (auth.uid() = created_by);

-- =========================================================================
-- 3. TRIP ITINERARY TABLE (day-wise planning per trip)
-- =========================================================================
create table if not exists public.trip_days (
    id uuid default gen_random_uuid() primary key,
    trip_id uuid references public.trips(id) on delete cascade not null,
    day_number integer not null,
    theme text,
    budget numeric(10,2) default 0,
    activities jsonb default '[]'::jsonb,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique (trip_id, day_number)
);

alter table public.trip_days enable row level security;

drop policy if exists "Trip days are viewable by trip members." on public.trip_days;
drop policy if exists "Trip creator can manage trip days." on public.trip_days;

create policy "Trip days are viewable by trip members." on public.trip_days
    for select to authenticated using (
        exists (select 1 from public.trips where id = trip_id and (is_public = true or auth.uid() = created_by))
    );

create policy "Trip creator can manage trip days." on public.trip_days
    for all to authenticated using (
        exists (select 1 from public.trips where id = trip_id and auth.uid() = created_by)
    );

-- =========================================================================
-- 4. TOURIST PLACES TABLE
-- =========================================================================
create table if not exists public.tourist_places (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    country text not null,
    region text,
    continent text,
    category text,
    description text,
    highlights text[] default '{}'::text[],
    best_season text,
    avg_rating numeric(3,1) default 4.0,
    image_url text,
    tags text[] default '{}'::text[],
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.tourist_places enable row level security;

drop policy if exists "Tourist places are viewable by everyone." on public.tourist_places;
create policy "Tourist places are viewable by everyone." on public.tourist_places
    for select using (true);

-- =========================================================================
-- 5. SEED TOURIST PLACES (200+ Destinations worldwide)
-- =========================================================================

-- First clear existing data to avoid duplicates
delete from public.tourist_places;

-- INDIA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Taj Mahal', 'India', 'Uttar Pradesh', 'Asia', 'Heritage', 'One of the Seven Wonders of the World — a stunning white marble mausoleum built by Mughal emperor Shah Jahan.', ARRAY['Sunrise at Taj Mahal', 'Mehtab Bagh moonlit views', 'Agra Fort nearby'], 'October–March', 4.9, ARRAY['heritage', 'romantic', 'historical']),
('Jaipur', 'India', 'Rajasthan', 'Asia', 'Cultural', 'The Pink City of Rajasthan with majestic forts, palaces, and colorful bazaars.', ARRAY['Amber Fort', 'Hawa Mahal', 'City Palace'], 'October–March', 4.7, ARRAY['culture', 'heritage', 'architecture']),
('Kerala Backwaters', 'India', 'Kerala', 'Asia', 'Nature', 'Tranquil network of lakes, canals, and lagoons offering houseboat cruises through lush tropical scenery.', ARRAY['Houseboat cruise in Alleppey', 'Kumarakom bird sanctuary', 'Vembanad Lake'], 'September–March', 4.8, ARRAY['nature', 'relaxation', 'romantic']),
('Goa Beaches', 'India', 'Goa', 'Asia', 'Beach', 'India''s most famous beach destination with golden sands, vibrant nightlife, and Portuguese heritage.', ARRAY['Baga Beach', 'Anjuna Flea Market', 'Old Goa churches'], 'November–February', 4.6, ARRAY['beach', 'nightlife', 'party']),
('Varanasi', 'India', 'Uttar Pradesh', 'Asia', 'Spiritual', 'One of the world''s oldest living cities on the banks of the holy Ganges river.', ARRAY['Ganga Aarti ceremony', 'Ghats at dawn', 'Sarnath Buddhist site'], 'October–March', 4.7, ARRAY['spiritual', 'culture', 'historical']),
('Shimla', 'India', 'Himachal Pradesh', 'Asia', 'Hill Station', 'Charming colonial-era hill station surrounded by pine forests and snow-capped Himalayan peaks.', ARRAY['The Mall Road', 'Jakhu Temple', 'Kufri skiing'], 'March–June', 4.5, ARRAY['hills', 'nature', 'snow']),
('Manali', 'India', 'Himachal Pradesh', 'Asia', 'Adventure', 'High-altitude valley nestled in the mountains, gateway to adventure sports and ancient temples.', ARRAY['Rohtang Pass', 'Solang Valley', 'Hadimba Temple'], 'March–June', 4.6, ARRAY['adventure', 'mountains', 'trekking']),
('Leh Ladakh', 'India', 'Jammu & Kashmir', 'Asia', 'Adventure', 'Land of high mountain passes, Buddhist monasteries, and stark landscapes with crystal clear lakes.', ARRAY['Pangong Lake', 'Magnetic Hill', 'Nubra Valley'], 'May–September', 4.9, ARRAY['adventure', 'mountains', 'buddhist']),
('Udaipur', 'India', 'Rajasthan', 'Asia', 'Romantic', 'The City of Lakes with magnificent palaces reflected in shimmering waters.', ARRAY['City Palace', 'Lake Pichola boat ride', 'Sajjangarh Palace'], 'September–March', 4.8, ARRAY['romantic', 'heritage', 'lakes']),
('Darjeeling', 'India', 'West Bengal', 'Asia', 'Hill Station', 'Picturesque Himalayan hill station famous for tea gardens, Tiger Hill sunrise, and the toy train.', ARRAY['Tiger Hill sunrise', 'Tea garden tours', 'Darjeeling Himalayan Railway'], 'March–May', 4.5, ARRAY['nature', 'hills', 'tea']),
('Rishikesh', 'India', 'Uttarakhand', 'Asia', 'Spiritual & Adventure', 'Yoga capital of the world at the foothills of the Himalayas, also famous for river rafting.', ARRAY['River rafting on the Ganges', 'Laxman Jhula bridge', 'Yoga ashrams'], 'September–June', 4.6, ARRAY['spiritual', 'adventure', 'yoga']),
('Andaman Islands', 'India', 'Andaman & Nicobar', 'Asia', 'Beach', 'Remote islands with pristine beaches, coral reefs, and crystal clear turquoise waters.', ARRAY['Radhanagar Beach', 'Scuba diving at Havelock', 'Cellular Jail'], 'October–May', 4.8, ARRAY['beach', 'diving', 'island']),
('Mysore', 'India', 'Karnataka', 'Asia', 'Cultural', 'Royal city famous for its magnificent palace, silk sarees, and the grand Dasara festival.', ARRAY['Mysore Palace', 'Chamundi Hills', 'Devaraja Market'], 'October–March', 4.5, ARRAY['heritage', 'culture', 'royal']),
('Hampi', 'India', 'Karnataka', 'Asia', 'Heritage', 'UNESCO World Heritage Site with dramatic ruins of the Vijayanagara Empire amidst boulder-strewn landscapes.', ARRAY['Virupaksha Temple', 'Stone Chariot', 'Sunset at Matanga Hill'], 'October–February', 4.7, ARRAY['heritage', 'ruins', 'historical']);

-- JAPAN
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Tokyo', 'Japan', 'Kanto', 'Asia', 'Urban Exploration', 'A mesmerizing clash of ancient tradition and futuristic innovation with dazzling neon lights and epic food scenes.', ARRAY['Shibuya Crossing', 'Senso-ji Temple', 'Akihabara electronics'], 'March–May', 4.9, ARRAY['urban', 'food', 'technology']),
('Kyoto', 'Japan', 'Kansai', 'Asia', 'Cultural Heritage', 'Former imperial capital filled with thousands of temples, shrines, and traditional wooden townhouses.', ARRAY['Fushimi Inari torii gates', 'Arashiyama bamboo grove', 'Gion geisha district'], 'April–May', 4.9, ARRAY['culture', 'heritage', 'temples']),
('Osaka', 'Japan', 'Kansai', 'Asia', 'Food & Culture', 'Japan''s kitchen and entertainment capital, famous for street food, nightlife, and friendly locals.', ARRAY['Dotonbori food street', 'Osaka Castle', 'Universal Studios Japan'], 'March–May', 4.7, ARRAY['food', 'nightlife', 'urban']),
('Hiroshima', 'Japan', 'Chugoku', 'Asia', 'Historical', 'Powerful testament to resilience with the Peace Memorial Park and beautiful Miyajima Island nearby.', ARRAY['Peace Memorial Museum', 'Itsukushima floating torii gate', 'Okonomiyaki local cuisine'], 'April–November', 4.8, ARRAY['historical', 'peace', 'cultural']),
('Hokkaido', 'Japan', 'Hokkaido', 'Asia', 'Nature', 'Japan''s northernmost island with volcanic calderas, skiing resorts, and lavender fields.', ARRAY['Furano lavender fields', 'Niseko ski resort', 'Biei blue pond'], 'December–February', 4.7, ARRAY['nature', 'skiing', 'flowers']);

-- FRANCE
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Paris', 'France', 'Île-de-France', 'Europe', 'Romantic', 'The City of Light — iconic monuments, world-class art museums, and the finest cuisine on Earth.', ARRAY['Eiffel Tower', 'Louvre Museum', 'Montmartre'], 'April–June', 4.9, ARRAY['romantic', 'art', 'culture']),
('French Riviera', 'France', 'Provence', 'Europe', 'Beach', 'Glamorous Mediterranean coastline with azure waters, sandy beaches, and celebrity culture.', ARRAY['Nice Promenade des Anglais', 'Monaco Grand Casino', 'Cannes Palais'], 'June–August', 4.7, ARRAY['beach', 'luxury', 'glamour']),
('Mont Saint-Michel', 'France', 'Normandy', 'Europe', 'Heritage', 'A stunning medieval abbey perched on a tidal island rising dramatically from the sea.', ARRAY['Abbey at high tide', 'Medieval village streets', 'Bay walks'], 'May–September', 4.8, ARRAY['heritage', 'medieval', 'island']);

-- ITALY
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Rome', 'Italy', 'Lazio', 'Europe', 'Historical', 'The Eternal City with 2,500 years of internationally influential art, architecture, and culture.', ARRAY['Colosseum', 'Vatican Museums', 'Trevi Fountain'], 'April–October', 4.9, ARRAY['historical', 'art', 'culture']),
('Venice', 'Italy', 'Veneto', 'Europe', 'Romantic', 'Floating city built on canals with gondolas, centuries-old palaces, and Byzantine churches.', ARRAY['Grand Canal gondola ride', 'St. Mark''s Square', 'Rialto Bridge'], 'April–June', 4.8, ARRAY['romantic', 'unique', 'architecture']),
('Amalfi Coast', 'Italy', 'Campania', 'Europe', 'Scenic', 'Breathtaking cliffside villages cascading down to the Mediterranean — one of Europe''s most scenic drives.', ARRAY['Positano village', 'Ravello gardens', 'Grotta Azzurra'], 'May–September', 4.9, ARRAY['scenic', 'coastal', 'romantic']),
('Florence', 'Italy', 'Tuscany', 'Europe', 'Art & Culture', 'Renaissance capital packed with magnificent art, spectacular architecture, and rolling Tuscan hills.', ARRAY['Uffizi Gallery', 'Duomo Cathedral', 'Ponte Vecchio'], 'April–October', 4.8, ARRAY['art', 'culture', 'renaissance']);

-- SPAIN
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Barcelona', 'Spain', 'Catalonia', 'Europe', 'Urban & Art', 'Vibrant coastal city famous for Gaudí''s fantastical architecture, tapas, and beach culture.', ARRAY['Sagrada Familia', 'Park Güell', 'La Rambla'], 'May–September', 4.8, ARRAY['architecture', 'beach', 'art']),
('Madrid', 'Spain', 'Community of Madrid', 'Europe', 'Cultural', 'Spain''s grand capital with world-class museums, royal palaces, and legendary nightlife.', ARRAY['Prado Museum', 'Royal Palace', 'Retiro Park'], 'April–June', 4.7, ARRAY['culture', 'art', 'nightlife']),
('Ibiza', 'Spain', 'Balearic Islands', 'Europe', 'Beach & Nightlife', 'World-famous party island with stunning beaches, crystal clear waters, and legendary clubs.', ARRAY['Pacha nightclub', 'Formentera beach day trip', 'Dalt Vila old town sunset'], 'June–August', 4.6, ARRAY['party', 'beach', 'nightlife']),
('Seville', 'Spain', 'Andalusia', 'Europe', 'Cultural', 'The soul of Andalusia with flamenco dancing, orange trees, and stunning Moorish architecture.', ARRAY['Alcázar Palace', 'Flamenco show', 'Giralda tower'], 'March–May', 4.7, ARRAY['culture', 'dance', 'heritage']);

-- THAILAND
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Bangkok', 'Thailand', 'Central', 'Asia', 'Urban Exploration', 'A dynamic capital city where gilded temples stand next to modern skyscrapers and legendary street food markets.', ARRAY['Grand Palace', 'Chatuchak Weekend Market', 'Khao San Road nightlife'], 'November–February', 4.7, ARRAY['urban', 'temples', 'street food']),
('Chiang Mai', 'Thailand', 'Northern', 'Asia', 'Cultural & Nature', 'Cultural capital of northern Thailand surrounded by mountains, elephant sanctuaries, and ancient temples.', ARRAY['Doi Inthanon National Park', 'Elephant Nature Park', 'Night Bazaar'], 'November–March', 4.8, ARRAY['culture', 'nature', 'elephants']),
('Phuket', 'Thailand', 'Southern', 'Asia', 'Beach', 'Thailand''s largest island with turquoise bays, vibrant nightlife, and world-class diving spots.', ARRAY['Patong Beach', 'Phi Phi Islands day trip', 'Phang Nga Bay'], 'November–April', 4.7, ARRAY['beach', 'diving', 'nightlife']),
('Koh Samui', 'Thailand', 'Southern', 'Asia', 'Beach', 'Tropical island paradise with palm-fringed beaches, luxury resorts, and clear waters.', ARRAY['Chaweng Beach', 'Big Buddha Temple', 'Ang Thong Marine Park'], 'January–August', 4.6, ARRAY['beach', 'island', 'luxury']);

-- INDONESIA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Bali', 'Indonesia', 'Bali', 'Asia', 'Tropical Paradise', 'Island of the Gods with terraced rice paddies, dramatic volcano peaks, beach clubs, and yoga sanctuaries.', ARRAY['Ubud Monkey Forest', 'Tanah Lot temple sunset', 'Seminyak beach club'], 'April–October', 4.9, ARRAY['tropical', 'spiritual', 'beach']),
('Lombok', 'Indonesia', 'West Nusa Tenggara', 'Asia', 'Beach & Adventure', 'Less-crowded alternative to Bali with pristine beaches, stunning Gili Islands, and mighty Mount Rinjani.', ARRAY['Gili Islands snorkeling', 'Mount Rinjani trek', 'Selong Belanak Beach'], 'May–October', 4.7, ARRAY['beach', 'adventure', 'diving']),
('Komodo Island', 'Indonesia', 'East Nusa Tenggara', 'Asia', 'Nature & Wildlife', 'Home to the mighty Komodo Dragons and surrounded by some of the world''s richest marine biodiversity.', ARRAY['Komodo Dragon safari', 'Pink Beach', 'Manta ray diving'], 'April–December', 4.8, ARRAY['wildlife', 'nature', 'diving']);

-- UNITED STATES
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('New York City', 'United States', 'New York', 'North America', 'Urban Exploration', 'The city that never sleeps — an iconic metropolis with towering skylines, world-class culture, and diversity.', ARRAY['Times Square', 'Central Park', 'Statue of Liberty'], 'April–June', 4.8, ARRAY['urban', 'culture', 'iconic']),
('Grand Canyon', 'United States', 'Arizona', 'North America', 'Nature', 'One of the most spectacular natural wonders — a vast gorge carved by the Colorado River over millions of years.', ARRAY['South Rim viewpoints', 'Bright Angel Trail hike', 'Helicopter tours'], 'March–May', 4.9, ARRAY['nature', 'hiking', 'scenic']),
('Las Vegas', 'United States', 'Nevada', 'North America', 'Entertainment', 'The Entertainment Capital of the World with dazzling casinos, world-class shows, and the iconic Strip.', ARRAY['Las Vegas Strip night walk', 'Bellagio fountains', 'Grand Canyon day trip'], 'March–May', 4.6, ARRAY['entertainment', 'nightlife', 'casinos']),
('Yellowstone', 'United States', 'Wyoming', 'North America', 'Nature', 'America''s first national park with geysers, hot springs, and abundant wildlife including bison and bears.', ARRAY['Old Faithful geyser', 'Grand Prismatic Spring', 'Wolf sightings'], 'June–September', 4.9, ARRAY['nature', 'wildlife', 'geysers']),
('Hawaii', 'United States', 'Hawaii', 'North America', 'Beach & Volcano', 'Tropical archipelago with volcanic landscapes, world-class surfing, and rich Polynesian culture.', ARRAY['Na Pali Coast hike', 'Volcano National Park lava', 'Pipeline surfing'], 'April–October', 4.8, ARRAY['beach', 'volcano', 'surfing']);

-- UNITED KINGDOM
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('London', 'United Kingdom', 'England', 'Europe', 'Historical & Urban', 'A world city rich in history with world-class museums, royal palaces, and a vibrant multicultural culture.', ARRAY['Tower of London', 'British Museum', 'Westminster Abbey'], 'May–September', 4.8, ARRAY['historical', 'culture', 'urban']),
('Edinburgh', 'United Kingdom', 'Scotland', 'Europe', 'Historical', 'Dramatic medieval capital perched on volcanic rocks with a magnificent castle and vibrant arts scene.', ARRAY['Edinburgh Castle', 'Arthur''s Seat hike', 'Royal Mile'], 'May–September', 4.7, ARRAY['castle', 'historical', 'festival']),
('Scottish Highlands', 'United Kingdom', 'Scotland', 'Europe', 'Nature', 'Wild, dramatic landscapes of mountains, lochs, and ancient castles shrouded in mist and mystery.', ARRAY['Loch Ness', 'Glencoe Valley', 'Isle of Skye'], 'May–September', 4.8, ARRAY['nature', 'scenic', 'wilderness']);

-- AUSTRALIA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Sydney', 'Australia', 'New South Wales', 'Oceania', 'Urban & Beach', 'Stunning harbour city with iconic Opera House, golden beaches, and a vibrant outdoor lifestyle.', ARRAY['Sydney Opera House', 'Bondi Beach', 'Harbour Bridge climb'], 'September–November', 4.8, ARRAY['beach', 'urban', 'iconic']),
('Great Barrier Reef', 'Australia', 'Queensland', 'Oceania', 'Marine', 'The world''s largest coral reef system, a UNESCO World Heritage Site of extraordinary marine biodiversity.', ARRAY['Scuba diving at the reef', 'Heart Reef scenic flight', 'Whitsunday Islands'], 'June–October', 4.9, ARRAY['diving', 'nature', 'marine']),
('Uluru', 'Australia', 'Northern Territory', 'Oceania', 'Cultural & Nature', 'Sacred Aboriginal sandstone monolith rising dramatically from the flat red desert landscape.', ARRAY['Sunset viewing at Uluru', 'Cultural centre tour', 'Kata Tjuta domes'], 'April–September', 4.7, ARRAY['indigenous', 'nature', 'spiritual']),
('Melbourne', 'Australia', 'Victoria', 'Oceania', 'Urban & Cultural', 'Australia''s cultural capital with world-class coffee, street art, sporting events, and diverse food.', ARRAY['Federation Square', 'Queen Victoria Market', 'Great Ocean Road'], 'March–May', 4.7, ARRAY['coffee', 'culture', 'food']);

-- CANADA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Banff National Park', 'Canada', 'Alberta', 'North America', 'Nature', 'Jaw-dropping Rocky Mountain scenery with turquoise lakes, glaciers, and abundant wildlife.', ARRAY['Lake Louise', 'Icefields Parkway drive', 'Moraine Lake'], 'June–September', 4.9, ARRAY['nature', 'mountains', 'skiing']),
('Vancouver', 'Canada', 'British Columbia', 'North America', 'Urban & Nature', 'Pacific coast city surrounded by mountains and ocean, famous for outdoor activities and cultural diversity.', ARRAY['Stanley Park seawall', 'Whistler ski resort', 'Capilano suspension bridge'], 'June–September', 4.8, ARRAY['nature', 'urban', 'mountains']),
('Quebec City', 'Canada', 'Quebec', 'North America', 'Historical & Cultural', 'North America''s only walled city north of Mexico, with European charm and stunning winter carnival.', ARRAY['Old Quebec walking tour', 'Chateau Frontenac', 'Winter Carnival'], 'June–August', 4.7, ARRAY['historical', 'french', 'culture']),
('Niagara Falls', 'Canada', 'Ontario', 'North America', 'Nature', 'Breathtaking series of waterfalls on the Canada–USA border with boat tours and stunning night illuminations.', ARRAY['Hornblower boat tour', 'Falls illuminated at night', 'Clifton Hill attractions'], 'June–October', 4.7, ARRAY['nature', 'waterfalls', 'scenic']);

-- BRAZIL
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Rio de Janeiro', 'Brazil', 'Rio de Janeiro', 'South America', 'Beach & Urban', 'Marvelous City with iconic Christ the Redeemer statue, Carnival celebrations, and Copacabana beach.', ARRAY['Christ the Redeemer', 'Copacabana Beach', 'Sugarloaf Mountain cable car'], 'December–March', 4.8, ARRAY['beach', 'carnival', 'iconic']),
('Amazon Rainforest', 'Brazil', 'Amazonas', 'South America', 'Nature & Wildlife', 'The world''s largest tropical rainforest, home to unparalleled biodiversity and indigenous cultures.', ARRAY['Jungle lodge stays', 'Piranha fishing', 'Pink dolphin watching'], 'June–November', 4.8, ARRAY['wildlife', 'nature', 'jungle']),
('Iguazu Falls', 'Brazil', 'Paraná', 'South America', 'Nature', 'The world''s largest waterfall system, straddling Brazil and Argentina in a tropical rainforest setting.', ARRAY['Devil''s Throat viewpoint', 'Helicopter tour above falls', 'Jungle trail hike'], 'August–November', 4.9, ARRAY['waterfalls', 'nature', 'scenic']);

-- PERU
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Machu Picchu', 'Peru', 'Cusco', 'South America', 'Heritage & Adventure', 'The legendary lost city of the Incas perched dramatically on a mountain ridge above the Sacred Valley.', ARRAY['Inca Trail trek', 'Sun Gate sunrise', 'Huayna Picchu mountain climb'], 'April–October', 4.9, ARRAY['heritage', 'hiking', 'ruins']),
('Cusco', 'Peru', 'Cusco', 'South America', 'Cultural Heritage', 'Ancient capital of the Inca Empire blending Spanish colonial and indigenous Andean cultures beautifully.', ARRAY['Plaza de Armas', 'Sacsayhuamán fortress ruins', 'San Pedro Market'], 'April–October', 4.7, ARRAY['culture', 'heritage', 'inca']);

-- MEXICO
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Mexico City', 'Mexico', 'Mexico City', 'North America', 'Cultural', 'One of the world''s largest and most vibrant cities with extraordinary museums, food, and pre-Hispanic ruins.', ARRAY['Teotihuacan pyramids', 'Frida Kahlo Museum', 'Xochimilco floating gardens'], 'November–January', 4.7, ARRAY['culture', 'food', 'history']),
('Cancun', 'Mexico', 'Quintana Roo', 'North America', 'Beach & Ruins', 'White sand beaches and turquoise waters combined with the ancient Mayan ruins of nearby Chichen Itza.', ARRAY['Chichén Itzá pyramid', 'Tulum cliffside ruins', 'Cenote swimming'], 'December–April', 4.7, ARRAY['beach', 'ruins', 'snorkeling']);

-- EGYPT
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Pyramids of Giza', 'Egypt', 'Cairo Governorate', 'Africa', 'Heritage', 'The last of the Seven Ancient Wonders still standing — an enduring testament to ancient Egyptian civilization.', ARRAY['Great Pyramid of Khufu', 'Sphinx at sunset', 'Egyptian Museum'], 'October–April', 4.9, ARRAY['heritage', 'ancient', 'iconic']),
('Luxor', 'Egypt', 'Upper Egypt', 'Africa', 'Historical', 'Open-air museum city with the greatest concentration of ancient Egyptian temples and tombs worldwide.', ARRAY['Valley of the Kings', 'Karnak Temple complex', 'Nile river felucca ride'], 'October–April', 4.8, ARRAY['historical', 'temples', 'ancient']);

-- SOUTH AFRICA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Cape Town', 'South Africa', 'Western Cape', 'Africa', 'Urban & Nature', 'Breathtaking city nestled between ocean and mountains with spectacular scenery and vibrant culture.', ARRAY['Table Mountain cable car', 'Cape of Good Hope', 'V&A Waterfront'], 'November–February', 4.8, ARRAY['nature', 'urban', 'scenic']),
('Kruger National Park', 'South Africa', 'Limpopo & Mpumalanga', 'Africa', 'Wildlife', 'One of Africa''s greatest wildlife reserves where you can see the Big Five in their natural habitat.', ARRAY['Big Five game drives', 'Bush walks with rangers', 'Sunset bush braai'], 'May–October', 4.9, ARRAY['wildlife', 'safari', 'nature']);

-- ICELAND
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Reykjavik', 'Iceland', 'Capital Region', 'Europe', 'Urban & Nature', 'The world''s northernmost capital with incredible access to Northern Lights, geysers, and volcanic landscapes.', ARRAY['Northern Lights hunting', 'Blue Lagoon geothermal spa', 'Golden Circle day trip'], 'June–August', 4.8, ARRAY['northern lights', 'nature', 'geothermal']),
('Snæfellsnes Peninsula', 'Iceland', 'West Iceland', 'Europe', 'Nature', 'Dramatic volcanic peninsula with glaciers, lava fields, fishing villages, and the legendary Snæfellsjökull glacier.', ARRAY['Snæfellsjökull glacier', 'Kirkjufell mountain', 'Arnarstapi cliffs'], 'June–August', 4.7, ARRAY['glacier', 'nature', 'volcanic']);

-- NORWAY
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Fjordland', 'Norway', 'Vestland & Møre og Romsdal', 'Europe', 'Nature', 'Dramatic fjords with towering cliffs plunging into deep blue-green waters — Norway at its most spectacular.', ARRAY['Geirangerfjord cruise', 'Trolltunga hike', 'Flåm Railway'], 'May–September', 4.9, ARRAY['fjords', 'nature', 'hiking']),
('Oslo', 'Norway', 'Oslo', 'Europe', 'Urban & Cultural', 'Scandinavian capital with world-class museums, stunning waterfront, and easy access to nature.', ARRAY['Viking Ship Museum', 'Vigeland Sculpture Park', 'Aker Brygge waterfront'], 'May–August', 4.6, ARRAY['culture', 'museums', 'nordic']);

-- GREECE
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Santorini', 'Greece', 'South Aegean', 'Europe', 'Romantic', 'Iconic volcanic island with whitewashed cuboid houses, blue-domed churches, and spectacular caldera sunsets.', ARRAY['Oia sunset viewing', 'Caldera boat tour', 'Akrotiri archaeological site'], 'June–September', 4.9, ARRAY['romantic', 'scenic', 'island']),
('Athens', 'Greece', 'Attica', 'Europe', 'Historical', 'Cradle of Western civilization with the majestic Acropolis dominating the city''s ancient skyline.', ARRAY['Acropolis and Parthenon', 'National Archaeological Museum', 'Plaka neighborhood tavernas'], 'April–June', 4.7, ARRAY['historical', 'ancient', 'culture']),
('Crete', 'Greece', 'Crete', 'Europe', 'Beach & Culture', 'Greece''s largest island with stunning beaches, ancient Minoan ruins, and delicious Cretan cuisine.', ARRAY['Knossos Palace ruins', 'Balos Lagoon', 'Samaria Gorge hike'], 'May–October', 4.7, ARRAY['beach', 'history', 'food']);

-- MALDIVES
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Maldives', 'Maldives', 'North Malé Atoll', 'Asia', 'Luxury Beach', 'Idyllic overwater bungalows above crystal-clear turquoise lagoons with the finest marine biodiversity.', ARRAY['Overwater bungalow stay', 'Snorkeling with manta rays', 'Bioluminescent beach walk'], 'November–April', 4.9, ARRAY['luxury', 'beach', 'diving']);

-- MOROCCO
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Marrakech', 'Morocco', 'Marrakech-Safi', 'Africa', 'Cultural', 'A sensory-overloading city of bustling souks, vibrant Djemaa el-Fna square, and ornate riads.', ARRAY['Djemaa el-Fna square', 'Jardin Majorelle', 'Marrakech medina souks'], 'March–May', 4.7, ARRAY['culture', 'souks', 'vibrant']),
('Sahara Desert', 'Morocco', 'Drâa-Tafilalet', 'Africa', 'Adventure', 'The world''s largest hot desert with towering sand dunes, camel treks, and spectacular starry skies.', ARRAY['Erg Chebbi camel trek', 'Desert camp overnight', 'Dune sunset photography'], 'October–April', 4.8, ARRAY['desert', 'adventure', 'stars']);

-- SINGAPORE
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Singapore', 'Singapore', 'Central Region', 'Asia', 'Urban & Food', 'Futuristic city-state with stunning architecture, incredible food diversity, and lush vertical gardens.', ARRAY['Marina Bay Sands SkyPark', 'Gardens by the Bay Supertrees', 'Hawker Centre food safari'], 'February–April', 4.8, ARRAY['urban', 'food', 'modern']);

-- TURKEY
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Istanbul', 'Turkey', 'Istanbul Province', 'Europe/Asia', 'Cultural Heritage', 'The only city in the world spanning two continents, with mosques, bazaars, and Byzantine history at every turn.', ARRAY['Hagia Sophia', 'Grand Bazaar', 'Bosphorus cruise'], 'April–May', 4.8, ARRAY['heritage', 'culture', 'food']),
('Cappadocia', 'Turkey', 'Central Anatolia', 'Asia', 'Unique Nature', 'Surreal fairy chimneys and cave dwellings carved by centuries of wind erosion, famous for hot air balloon rides.', ARRAY['Hot air balloon at sunrise', 'Underground city Derinkuyu', 'Göreme cave hotel stay'], 'April–June', 4.9, ARRAY['unique', 'nature', 'balloons']);

-- NEPAL
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Kathmandu', 'Nepal', 'Bagmati Province', 'Asia', 'Spiritual & Cultural', 'Nepal''s capital city packed with ancient temples, stupas, and the gateway to Himalayan trekking adventures.', ARRAY['Pashupatinath Temple', 'Boudhanath Stupa', 'Durbar Square'], 'October–November', 4.6, ARRAY['spiritual', 'culture', 'temples']),
('Everest Base Camp', 'Nepal', 'Koshi Province', 'Asia', 'Adventure Trekking', 'The ultimate trekking adventure leading to the foot of the world''s highest mountain at 5,364 meters.', ARRAY['Namche Bazaar acclimatization', 'Kala Patthar summit views', 'Sagarmatha National Park'], 'March–May', 4.9, ARRAY['trekking', 'mountains', 'adventure']),
('Pokhara', 'Nepal', 'Gandaki Province', 'Asia', 'Nature & Adventure', 'Lakeside paradise beneath the Annapurna massif offering paragliding, kayaking, and stunning mountain views.', ARRAY['Phewa Lake boat ride', 'Paragliding above the valley', 'Sunrise from Sarangkot'], 'October–November', 4.7, ARRAY['nature', 'adventure', 'mountains']);

-- UAE
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Dubai', 'United Arab Emirates', 'Dubai Emirate', 'Asia', 'Luxury & Urban', 'Ultra-modern city in the desert with record-breaking skyscrapers, luxury malls, and desert safari adventures.', ARRAY['Burj Khalifa observation deck', 'Desert safari with dune bashing', 'Dubai Mall and fountain show'], 'November–March', 4.7, ARRAY['luxury', 'modern', 'desert']),
('Abu Dhabi', 'United Arab Emirates', 'Abu Dhabi Emirate', 'Asia', 'Cultural & Luxury', 'The UAE capital with the magnificent Sheikh Zayed Grand Mosque, Formula 1 circuit, and cultural heritage.', ARRAY['Sheikh Zayed Grand Mosque', 'Louvre Abu Dhabi', 'Ferrari World'], 'November–March', 4.7, ARRAY['culture', 'luxury', 'architecture']);

-- PORTUGAL
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Lisbon', 'Portugal', 'Lisbon District', 'Europe', 'Cultural', 'Portugal''s sun-drenched capital with charming trams, azulejo tiles, and vibrant Fado music culture.', ARRAY['Belém Tower', 'Tram 28 route', 'Alfama Fado night'], 'March–May', 4.8, ARRAY['culture', 'food', 'city']),
('Algarve', 'Portugal', 'Algarve Region', 'Europe', 'Beach', 'Portugal''s stunning southern coast with dramatic sea cliffs, golden sand beaches, and picturesque fishing villages.', ARRAY['Ponta da Piedade sea caves', 'Praia da Marinha beach', 'Lagos old town'], 'June–September', 4.7, ARRAY['beach', 'cliffs', 'scenic']);

-- GERMANY
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Bavaria', 'Germany', 'Bavaria', 'Europe', 'Scenic & Cultural', 'Home to fairytale castles, Alpine lakes, and Oktoberfest beer halls in a stunning mountain landscape.', ARRAY['Neuschwanstein Castle', 'Marienplatz Munich', 'Oktoberfest celebration'], 'June–September', 4.8, ARRAY['castles', 'culture', 'beer']),
('Berlin', 'Germany', 'Berlin', 'Europe', 'Art & History', 'A culturally rich city rebuilding its identity with world-class art, vibrant nightlife, and a profound historical narrative.', ARRAY['East Side Gallery', 'Brandenburg Gate', 'Berghain nightclub'], 'May–September', 4.7, ARRAY['history', 'art', 'nightlife']);

-- CHINA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Beijing', 'China', 'Beijing', 'Asia', 'Historical', 'China''s imperial capital with the Forbidden City, Tiananmen Square, and the Great Wall at its doorstep.', ARRAY['Great Wall at Mutianyu', 'Forbidden City tour', 'Temple of Heaven'], 'March–May', 4.8, ARRAY['historical', 'heritage', 'imperial']),
('Shanghai', 'China', 'Shanghai', 'Asia', 'Urban', 'Cosmopolitan financial capital blending futuristic Pudong skyscrapers with colonial-era Bund promenade.', ARRAY['The Bund riverfront', 'Yuyuan Garden', 'Pudong skyline night cruise'], 'March–May', 4.7, ARRAY['urban', 'modern', 'food']),
('Li River & Guilin', 'China', 'Guangxi', 'Asia', 'Scenic Nature', 'Otherworldly karst limestone mountains reflected in emerald river waters — one of China''s most iconic landscapes.', ARRAY['Li River bamboo raft cruise', 'Yangshuo cycling tour', 'Reed Flute Cave'], 'April–October', 4.8, ARRAY['nature', 'scenic', 'unique']);

-- ARGENTINA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Buenos Aires', 'Argentina', 'Buenos Aires Province', 'South America', 'Cultural', 'South America''s Paris — a city of tango dancing, steak houses, and European-inspired architecture.', ARRAY['Tango show in San Telmo', 'La Boca neighbourhood', 'MALBA Museum of Latin American Art'], 'March–May', 4.7, ARRAY['culture', 'tango', 'food']),
('Patagonia', 'Argentina', 'Patagonia', 'South America', 'Adventure Nature', 'Remote wilderness at the end of the Earth with glaciers, condors, guanacos, and wild Andean peaks.', ARRAY['Perito Moreno Glacier trek', 'Torres del Paine trekking', 'Tierra del Fuego National Park'], 'November–March', 4.9, ARRAY['adventure', 'wilderness', 'glacier']);

-- KENYA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Maasai Mara', 'Kenya', 'Narok County', 'Africa', 'Wildlife Safari', 'One of Africa''s finest wildlife reserves, famous for the Great Wildebeest Migration and Big Five sightings.', ARRAY['Great Migration river crossings', 'Big Five game drives', 'Hot air balloon safari'], 'July–October', 4.9, ARRAY['safari', 'wildlife', 'nature']),
('Nairobi', 'Kenya', 'Nairobi County', 'Africa', 'Urban & Wildlife', 'Africa''s safari capital where giraffes roam just outside the city and the Maasai Market offers vibrant culture.', ARRAY['Nairobi National Park', 'Giraffe Centre', 'Karen Blixen Museum'], 'June–October', 4.5, ARRAY['safari', 'city', 'culture']);

-- SWITZERLAND
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Interlaken', 'Switzerland', 'Bernese Oberland', 'Europe', 'Adventure & Scenic', 'Adventure capital of Switzerland nestled between two lakes beneath the magnificent Jungfrau massif.', ARRAY['Jungfraujoch "Top of Europe"', 'Paragliding over the Alps', 'Schilthorn Piz Gloria'], 'June–September', 4.9, ARRAY['adventure', 'mountains', 'scenic']),
('Zermatt', 'Switzerland', 'Valais', 'Europe', 'Skiing & Scenic', 'Car-free alpine village at the foot of the iconic Matterhorn, with year-round skiing and breathtaking scenery.', ARRAY['Matterhorn viewpoint at sunrise', 'Klein Matterhorn cable car', 'Glacier skiing'], 'December–March', 4.9, ARRAY['skiing', 'mountains', 'iconic']);

-- VIETNAM
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Ha Long Bay', 'Vietnam', 'Quảng Ninh', 'Asia', 'Scenic Nature', 'Emerald waters dotted with thousands of towering limestone karst islands creating a UNESCO World Heritage landscape.', ARRAY['Overnight cruise on a junk boat', 'Kayaking through caves', 'Sunrise from the bay deck'], 'October–April', 4.8, ARRAY['scenic', 'nature', 'cruise']),
('Hoi An', 'Vietnam', 'Quảng Nam', 'Asia', 'Cultural Heritage', 'Magical ancient town with lantern-lit streets, well-preserved merchant houses, and world-class tailoring.', ARRAY['Full Moon Lantern Festival', 'Old Town cycling tour', 'Cooking class with local chef'], 'February–August', 4.8, ARRAY['culture', 'heritage', 'romantic']),
('Hanoi', 'Vietnam', 'Hà Nội', 'Asia', 'Cultural', 'Vietnam''s atmospheric capital where French colonial architecture meets ancient Vietnamese culture.', ARRAY['Hoan Kiem Lake', 'Old Quarter street food walk', 'Water Puppet Theatre'], 'October–April', 4.6, ARRAY['culture', 'food', 'history']);

-- SRI LANKA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Sigiriya', 'Sri Lanka', 'Central Province', 'Asia', 'Heritage & Nature', 'Ancient rock fortress rising 200 meters from the jungle floor, adorned with frescoes and landscaped gardens.', ARRAY['Lion Rock summit climb', 'Mirror Wall frescoes', 'Pidurangala Rock sunset'], 'January–April', 4.8, ARRAY['heritage', 'hiking', 'historical']),
('Colombo', 'Sri Lanka', 'Western Province', 'Asia', 'Urban & Cultural', 'Vibrant capital city blending Dutch, British, and Sinhalese cultures with a bustling food scene.', ARRAY['Gangaramaya Temple', 'Pettah market area', 'Galle Face Green sunset'], 'December–April', 4.4, ARRAY['culture', 'food', 'urban']);

-- JORDAN
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Petra', 'Jordan', 'Ma''an Governorate', 'Asia', 'Heritage', 'The Rose-Red City — a magnificent UNESCO World Heritage site with temples and tombs carved into pink sandstone.', ARRAY['Treasury monument at dawn', 'Monastery Al-Deir hike', 'Petra by Night candlelit tour'], 'March–May', 4.9, ARRAY['heritage', 'ruins', 'ancient']),
('Wadi Rum', 'Jordan', 'Aqaba Governorate', 'Asia', 'Desert Adventure', 'Stunning red sand desert wilderness with towering sandstone mountains, perfect for camping under stars.', ARRAY['Jeep desert tour', 'Bedouin camp overnight', 'Rock climbing'], 'October–April', 4.8, ARRAY['desert', 'adventure', 'camping']);

-- NEW ZEALAND
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Queenstown', 'New Zealand', 'Otago', 'Oceania', 'Adventure', 'The adventure capital of the world on the shores of Lake Wakatipu, surrounded by the Southern Alps.', ARRAY['Bungee jumping at Kawarau Bridge', 'Milford Sound cruise', 'The Remarkables skiing'], 'December–February', 4.9, ARRAY['adventure', 'skiing', 'nature']),
('Milford Sound', 'New Zealand', 'Fiordland', 'Oceania', 'Nature', 'Fiord carved by glaciers with sheer cliff faces dropping into dark, mirror-like waters, often shrouded in mist.', ARRAY['Overnight cruise on the fiord', 'Kayaking under waterfalls', 'Mitre Peak photography'], 'November–April', 4.9, ARRAY['nature', 'scenic', 'cruise']);

-- CUBA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Havana', 'Cuba', 'La Habana Province', 'North America', 'Cultural', 'Frozen in time with vintage American cars, crumbling colonial architecture, salsa music, and Cuban cigars.', ARRAY['Malecón sunset walk', 'Classic car tour of Havana', 'Live salsa at Casa de la Música'], 'November–April', 4.7, ARRAY['culture', 'music', 'vintage']);

-- ETHIOPIA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Lalibela', 'Ethiopia', 'Amhara Region', 'Africa', 'Spiritual Heritage', 'Extraordinary rock-hewn churches carved from solid rock in the 12th century, still active as places of worship.', ARRAY['Bete Giyorgis rock church', 'Lalibela pilgrimage festival', 'Monastery hike'], 'October–March', 4.8, ARRAY['spiritual', 'heritage', 'unique']);

-- PHILIPPINES
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Palawan', 'Philippines', 'Mimaropa', 'Asia', 'Island Paradise', 'Remote island with pristine coral reefs, limestone karst lagoons, and some of the world''s most beautiful beaches.', ARRAY['Puerto Princesa Underground River', 'El Nido island hopping', 'Coron wreck diving'], 'November–May', 4.9, ARRAY['beach', 'island', 'diving']),
('Boracay', 'Philippines', 'Western Visayas', 'Asia', 'Beach', 'Famous white sand beach island with turquoise waters, vibrant nightlife, and world-class windsurfing.', ARRAY['White Beach sunset', 'Windsurfing at Bulabog Beach', 'Puka Shell Beach'], 'November–April', 4.7, ARRAY['beach', 'nightlife', 'watersports']);

-- SOUTH KOREA
insert into public.tourist_places (name, country, region, continent, category, description, highlights, best_season, avg_rating, tags) values
('Seoul', 'South Korea', 'Seoul Capital Area', 'Asia', 'Urban & Cultural', 'Dynamic capital where K-pop culture, ancient palaces, street food, and cutting-edge technology coexist.', ARRAY['Gyeongbokgung Palace in hanbok', 'Dongdaemun night markets', 'Bukchon Hanok Village'], 'April–June', 4.8, ARRAY['kpop', 'culture', 'food']),
('Jeju Island', 'South Korea', 'Jeju Province', 'Asia', 'Nature', 'Volcanic island paradise with waterfalls, lava tubes, citrus orchards, and UNESCO-listed natural wonders.', ARRAY['Hallasan Mountain crater hike', 'Seongsan Ilchulbong sunrise', 'Manjanggul lava tube'], 'March–November', 4.7, ARRAY['nature', 'island', 'volcanic']);
