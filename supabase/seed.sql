-- SankalpSeva seed data (existing hard-coded catalogue)
-- Run AFTER supabase/schema.sql in Supabase Dashboard -> SQL Editor.
-- Safe to re-run: temples, poojas, links, online pujas, sections and settings are upserted.
-- Banners, navigation buttons and media are only inserted when their table is empty, so
-- re-running this file never overwrites changes made in the admin panel.

begin;

-- ---------------------------------------------------------------------------
-- Temples
-- ---------------------------------------------------------------------------
insert into public.temples
  (slug, name_en, name_kn, description_en, description_kn, location_en, location_kn, category_en, category_kn,
   availability_en, availability_kn, featured_puja_en, featured_puja_kn, image_url, gallery, rating, distance_km,
   is_featured, is_active, sort_order)
values
  ('udupi-sri-krishna-matha', 'Sri Krishna Matha', 'ಶ್ರೀ ಕೃಷ್ಣ ಮಠ', 'A cherished Krishna shrine known for its daily worship and the traditions of Udupi.', 'ಉಡುಪಿಯ ಸಂಪ್ರದಾಯ ಮತ್ತು ನಿತ್ಯ ಪೂಜೆಗೆ ಪ್ರಸಿದ್ಧವಾದ ಶ್ರೀಕೃಷ್ಣನ ಪವಿತ್ರ ಕ್ಷೇತ್ರ.', 'Udupi', 'ಉಡುಪಿ', 'Krishna Sevas', 'ಕೃಷ್ಣ ಸೇವೆಗಳು', 'Daily sevas', 'ನಿತ್ಯ ಸೇವೆಗಳು', 'Sri Krishna Pooja', 'ಶ್ರೀ ಕೃಷ್ಣ ಪೂಜೆ', '/images/temples/temple-1.webp', array['/images/temples/temple-1.webp']::text[], 4.9, 55, true, true, 1),
  ('mangaluru-kadri-manjunatha', 'Kadri Manjunatha Temple', 'ಕದ್ರಿ ಮಂಜುನಾಥ ದೇವಸ್ಥಾನ', 'An ancient hilltop temple dedicated to Lord Manjunatha in the heart of Mangaluru.', 'ಮಂಗಳೂರಿನ ಹೃದಯಭಾಗದಲ್ಲಿರುವ ಮಂಜುನಾಥ ಸ್ವಾಮಿಗೆ ಸಮರ್ಪಿತವಾದ ಪುರಾತನ ಬೆಟ್ಟದ ದೇವಾಲಯ.', 'Mangaluru', 'ಮಂಗಳೂರು', 'Shiva Sevas', 'ಶಿವ ಸೇವೆಗಳು', 'Daily sevas', 'ನಿತ್ಯ ಸೇವೆಗಳು', 'Rudrabhisheka', 'ರುದ್ರಾಭಿಷೇಕ', '/images/temples/temple-2.webp', array['/images/temples/temple-2.webp']::text[], 4.8, 0, true, true, 2),
  ('dharmasthala-manjunatha', 'Dharmasthala Manjunatha Temple', 'ಧರ್ಮಸ್ಥಳ ಮಂಜುನಾಥ ದೇವಸ್ಥಾನ', 'A sacred place of devotion and service nestled in the Western Ghats.', 'ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಮಡಿಲಲ್ಲಿರುವ ಭಕ್ತಿ ಮತ್ತು ಸೇವೆಯ ಪವಿತ್ರ ಕ್ಷೇತ್ರ.', 'Dharmasthala', 'ಧರ್ಮಸ್ಥಳ', 'Shiva Sevas', 'ಶಿವ ಸೇವೆಗಳು', 'Daily sevas', 'ನಿತ್ಯ ಸೇವೆಗಳು', 'Manjunatha Pooja', 'ಮಂಜುನಾಥ ಪೂಜೆ', '/images/temples/temple-3.webp', array['/images/temples/temple-3.webp']::text[], 4.9, 75, true, true, 3),
  ('sringeri-sharadamba', 'Sri Sharadamba Temple', 'ಶ್ರೀ ಶಾರದಾಂಬ ದೇವಸ್ಥಾನ', 'A revered shrine of Goddess Sharadamba on the banks of the Tunga River.', 'ತುಂಗಾ ನದಿಯ ದಡದಲ್ಲಿರುವ ಶಾರದಾಂಬೆ ದೇವಿಯ ಪ್ರಸಿದ್ಧ ಪವಿತ್ರ ಕ್ಷೇತ್ರ.', 'Sringeri', 'ಶೃಂಗೇರಿ', 'Devi Sevas', 'ದೇವಿ ಸೇವೆಗಳು', 'Daily sevas', 'ನಿತ್ಯ ಸೇವೆಗಳು', 'Sharada Archana', 'ಶಾರದಾ ಅರ್ಚನೆ', '/images/temples/temple-4.webp', array['/images/temples/temple-4.webp']::text[], 4.9, 105, false, true, 4),
  ('kukke-subramanya', 'Kukke Subramanya Temple', 'ಕುಕ್ಕೆ ಸುಬ್ರಹ್ಮಣ್ಯ ದೇವಸ್ಥಾನ', 'A celebrated temple surrounded by the green hills of the Western Ghats.', 'ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಹಸಿರು ಬೆಟ್ಟಗಳಿಂದ ಸುತ್ತುವರಿದ ಪ್ರಸಿದ್ಧ ಸುಬ್ರಹ್ಮಣ್ಯ ಕ್ಷೇತ್ರ.', 'Kukke Subramanya', 'ಕುಕ್ಕೆ ಸುಬ್ರಹ್ಮಣ್ಯ', 'Subramanya Sevas', 'ಸುಬ್ರಹ್ಮಣ್ಯ ಸೇವೆಗಳು', 'Daily sevas', 'ನಿತ್ಯ ಸೇವೆಗಳು', 'Sarpa Samskara', 'ಸರ್ಪ ಸಂಸ್ಕಾರ', '/images/temples/temple-5.webp', array['/images/temples/temple-5.webp']::text[], 4.8, 105, false, true, 5),
  ('kollur-mookambika', 'Kollur Mookambika Temple', 'ಕೊಲ್ಲೂರು ಮೂಕಾಂಬಿಕಾ ದೇವಸ್ಥಾನ', 'A renowned Devi shrine set amid the peaceful landscape of the Kodachadri hills.', 'ಕೊಡಚಾದ್ರಿ ಬೆಟ್ಟಗಳ ಶಾಂತ ಪರಿಸರದಲ್ಲಿರುವ ಪ್ರಸಿದ್ಧ ದೇವಿ ಕ್ಷೇತ್ರ.', 'Kollur', 'ಕೊಲ್ಲೂರು', 'Devi Sevas', 'ದೇವಿ ಸೇವೆಗಳು', 'Daily sevas', 'ನಿತ್ಯ ಸೇವೆಗಳು', 'Chandika Homa', 'ಚಂಡಿಕಾ ಹೋಮ', '/images/temples/temple-6.webp', array['/images/temples/temple-6.webp']::text[], 4.9, 130, false, true, 6)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Poojas (shared across temples, linked through temple_poojas)
-- ---------------------------------------------------------------------------
insert into public.poojas (slug, name_en, name_kn, description_en, description_kn, price, is_active, sort_order)
values
  ('kumkum-archane', 'Kumkum Archane', 'ಕುಂಕುಮ ಅರ್ಚನೆ', '', '', 10, true, 1),
  ('mangal-aarti', 'Mangal Aarti', 'ಮಂಗಳ ಆರತಿ', '', '', 10, true, 2),
  ('sri-krishna-pooja', 'Sri Krishna Pooja', 'ಶ್ರೀ ಕೃಷ್ಣ ಪೂಜೆ', '', '', 10, true, 3),
  ('pooja-a', 'Pooja A', 'ಪೂಜೆ ಎ', '', '', 10, true, 4),
  ('pooja-b', 'Pooja B', 'ಪೂಜೆ ಬಿ', '', '', 10, true, 5),
  ('pooja-c', 'Pooja C', 'ಪೂಜೆ ಸಿ', '', '', 10, true, 6),
  ('pooja-d', 'Pooja D', 'ಪೂಜೆ ಡಿ', '', '', 10, true, 7),
  ('rudrabhisheka', 'Rudrabhisheka', 'ರುದ್ರಾಭಿಷೇಕ', '', '', 10, true, 8),
  ('manjunatha-pooja', 'Manjunatha Pooja', 'ಮಂಜುನಾಥ ಪೂಜೆ', '', '', 10, true, 9),
  ('sharada-archana', 'Sharada Archana', 'ಶಾರದಾ ಅರ್ಚನೆ', '', '', 10, true, 10),
  ('sarpa-samskara', 'Sarpa Samskara', 'ಸರ್ಪ ಸಂಸ್ಕಾರ', '', '', 10, true, 11),
  ('chandika-homa', 'Chandika Homa', 'ಚಂಡಿಕಾ ಹೋಮ', '', '', 10, true, 12)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Temple <-> Pooja links
-- ---------------------------------------------------------------------------
insert into public.temple_poojas (temple_id, pooja_id, sort_order)
select t.id, p.id, v.sort_order
from (values
  ('udupi-sri-krishna-matha', 'kumkum-archane', 0),
  ('udupi-sri-krishna-matha', 'mangal-aarti', 1),
  ('udupi-sri-krishna-matha', 'sri-krishna-pooja', 2),
  ('udupi-sri-krishna-matha', 'pooja-a', 3),
  ('udupi-sri-krishna-matha', 'pooja-b', 4),
  ('udupi-sri-krishna-matha', 'pooja-c', 5),
  ('udupi-sri-krishna-matha', 'pooja-d', 6),
  ('mangaluru-kadri-manjunatha', 'kumkum-archane', 0),
  ('mangaluru-kadri-manjunatha', 'mangal-aarti', 1),
  ('mangaluru-kadri-manjunatha', 'rudrabhisheka', 2),
  ('mangaluru-kadri-manjunatha', 'pooja-a', 3),
  ('mangaluru-kadri-manjunatha', 'pooja-b', 4),
  ('mangaluru-kadri-manjunatha', 'pooja-c', 5),
  ('mangaluru-kadri-manjunatha', 'pooja-d', 6),
  ('dharmasthala-manjunatha', 'kumkum-archane', 0),
  ('dharmasthala-manjunatha', 'mangal-aarti', 1),
  ('dharmasthala-manjunatha', 'manjunatha-pooja', 2),
  ('dharmasthala-manjunatha', 'pooja-a', 3),
  ('dharmasthala-manjunatha', 'pooja-b', 4),
  ('dharmasthala-manjunatha', 'pooja-c', 5),
  ('dharmasthala-manjunatha', 'pooja-d', 6),
  ('sringeri-sharadamba', 'kumkum-archane', 0),
  ('sringeri-sharadamba', 'mangal-aarti', 1),
  ('sringeri-sharadamba', 'sharada-archana', 2),
  ('sringeri-sharadamba', 'pooja-a', 3),
  ('sringeri-sharadamba', 'pooja-b', 4),
  ('sringeri-sharadamba', 'pooja-c', 5),
  ('sringeri-sharadamba', 'pooja-d', 6),
  ('kukke-subramanya', 'kumkum-archane', 0),
  ('kukke-subramanya', 'mangal-aarti', 1),
  ('kukke-subramanya', 'sarpa-samskara', 2),
  ('kukke-subramanya', 'pooja-a', 3),
  ('kukke-subramanya', 'pooja-b', 4),
  ('kukke-subramanya', 'pooja-c', 5),
  ('kukke-subramanya', 'pooja-d', 6),
  ('kollur-mookambika', 'kumkum-archane', 0),
  ('kollur-mookambika', 'mangal-aarti', 1),
  ('kollur-mookambika', 'chandika-homa', 2),
  ('kollur-mookambika', 'pooja-a', 3),
  ('kollur-mookambika', 'pooja-b', 4),
  ('kollur-mookambika', 'pooja-c', 5),
  ('kollur-mookambika', 'pooja-d', 6)
) as v(temple_slug, pooja_slug, sort_order)
join public.temples t on t.slug = v.temple_slug
join public.poojas p on p.slug = v.pooja_slug
on conflict (temple_id, pooja_id) do nothing;

-- ---------------------------------------------------------------------------
-- Online Pujas
-- ---------------------------------------------------------------------------
insert into public.online_pujas
  (slug, category, name_en, name_kn, price, description_en, description_kn, benefits_en, benefits_kn, process_en, process_kn,
   duration_en, duration_kn, digital_en, digital_kn, schedule_weekday, schedule_hour, schedule_minute, is_featured, is_active, sort_order)
values
  ('satyanarayana', 'online_puja', 'Satyanarayana Puja', 'ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ', 500, 'Invoke blessings for peace, harmony, and family prosperity.', 'ಶಾಂತಿ, ಸಾಮರಸ್ಯ ಮತ್ತು ಕುಟುಂಬದ ಸಮೃದ್ಧಿಗಾಗಿ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ.', 'Traditionally offered for gratitude, family harmony and prosperity.', 'ಕೃತಜ್ಞತೆ, ಕುಟುಂಬದ ಸಾಮರಸ್ಯ ಮತ್ತು ಸಮೃದ್ಧಿಗಾಗಿ ಮಾಡುವ ಪೂಜೆ.', array['The priest performs Sankalpa in your name and gotra.', 'Kalasha Sthapana is followed by worship and the Satyanarayana Katha.', 'Join the closing Aarti live by video call.']::text[], array['ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಗೋತ್ರದಲ್ಲಿ ಸಂಕಲ್ಪ ಮಾಡಲಾಗುತ್ತದೆ.', 'ಕಲಶ ಸ್ಥಾಪನೆ, ಪೂಜೆ ಮತ್ತು ಸತ್ಯನಾರಾಯಣ ಕಥೆ ನಡೆಯುತ್ತದೆ.', 'ವೀಡಿಯೊ ಕರೆ ಮೂಲಕ ಮಂಗಳಾರತಿಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.']::text[], '60–90 mins', '60–90 ನಿಮಿಷಗಳು', 'Video call details, confirmation, updates and digital receipt on WhatsApp.', 'ವೀಡಿಯೊ ಕರೆ ವಿವರಗಳು, ದೃಢೀಕರಣ, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ WhatsApp ಮೂಲಕ.', 6, 10, 0, true, true, 1),
  ('ganapathi', 'online_puja', 'Ganapathi Homa', 'ಗಣಪತಿ ಹೋಮ', 750, 'Remove obstacles and invite auspicious beginnings for new ventures.', 'ವಿಘ್ನ ನಿವಾರಣೆ ಮತ್ತು ಹೊಸ ಕಾರ್ಯಗಳ ಶುಭಾರಂಭಕ್ಕಾಗಿ ಹೋಮ.', 'Traditionally performed before new ventures and important occasions.', 'ಹೊಸ ಕಾರ್ಯಗಳು ಮತ್ತು ಪ್ರಮುಖ ಸಂದರ್ಭಗಳಿಗೆ ಮುನ್ನ ಮಾಡುವ ಹೋಮ.', array['The priest begins with Sankalpa and Ganesha worship.', 'Agni is invoked and offerings are made with Ganapathi mantras.', 'Join the live closing Aarti and blessings.']::text[], array['ಸಂಕಲ್ಪ ಮತ್ತು ಗಣಪತಿ ಪೂಜೆಯಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.', 'ಅಗ್ನಿ ಆವಾಹನೆ ಮಾಡಿ ಗಣಪತಿ ಮಂತ್ರಗಳೊಂದಿಗೆ ಆಹುತಿ ನೀಡಲಾಗುತ್ತದೆ.', 'ಲೈವ್ ಮಂಗಳಾರತಿ ಮತ್ತು ಆಶೀರ್ವಾದದಲ್ಲಿ ಭಾಗವಹಿಸಿ.']::text[], '60 mins', '60 ನಿಮಿಷಗಳು', 'WhatsApp booking confirmation, live link, updates and digital receipt.', 'WhatsApp ಬುಕ್ಕಿಂಗ್ ದೃಢೀಕರಣ, ಲೈವ್ ಲಿಂಕ್, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ.', 0, 9, 0, true, true, 2),
  ('navagraha', 'online_puja', 'Navagraha Shanti Homa', 'ನವಗ್ರಹ ಶಾಂತಿ ಹೋಮ', 1200, 'Harmonize planetary influences for stability, health, and career growth.', 'ಸ್ಥಿರತೆ, ಆರೋಗ್ಯ ಮತ್ತು ವೃತ್ತಿ ಬೆಳವಣಿಗೆಗಾಗಿ ನವಗ್ರಹ ಶಾಂತಿ ಹೋಮ.', 'A traditional prayer for balance and well-being through worship of the nine grahas.', 'ನವಗ್ರಹ ಆರಾಧನೆಯ ಮೂಲಕ ಸಮತೋಲನ ಮತ್ತು ಕ್ಷೇಮಕ್ಕಾಗಿ ಪ್ರಾರ್ಥನೆ.', array['Sankalpa is performed with your details.', 'The nine grahas are invoked with their respective mantras and offerings.', 'Join the live Aarti at the end of the homa.']::text[], array['ನಿಮ್ಮ ವಿವರಗಳೊಂದಿಗೆ ಸಂಕಲ್ಪ ಮಾಡಲಾಗುತ್ತದೆ.', 'ನವಗ್ರಹಗಳನ್ನು ಸಂಬಂಧಿತ ಮಂತ್ರಗಳು ಮತ್ತು ಆಹುತಿಗಳೊಂದಿಗೆ ಆವಾಹಿಸಲಾಗುತ್ತದೆ.', 'ಕೊನೆಯಲ್ಲಿ ಲೈವ್ ಮಂಗಳಾರತಿಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.']::text[], '90 mins', '90 ನಿಮಿಷಗಳು', 'Live link, ritual updates and digital receipt shared on WhatsApp.', 'ಲೈವ್ ಲಿಂಕ್, ಹೋಮದ ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ WhatsApp ಮೂಲಕ.', 3, 8, 30, true, true, 3),
  ('mrityunjaya', 'online_puja', 'Mrityunjaya Homa', 'ಮೃತ್ಯುಂಜಯ ಹೋಮ', 1500, 'Seek protection, good health, longevity, and inner strength.', 'ರಕ್ಷಣೆ, ಆರೋಗ್ಯ, ದೀರ್ಘಾಯುಷ್ಯ ಮತ್ತು ಆತ್ಮಬಲಕ್ಕಾಗಿ ಪ್ರಾರ್ಥನೆ.', 'Traditionally offered in prayer for protection and well-being.', 'ರಕ್ಷಣೆ ಮತ್ತು ಕ್ಷೇಮಕ್ಕಾಗಿ ಸಾಂಪ್ರದಾಯಿಕ ಪ್ರಾರ್ಥನೆ.', array['The priest performs Sankalpa and invokes Shiva.', 'Mahamrityunjaya mantra chanting accompanies the fire offerings.', 'Participate in the live closing prayers and Aarti.']::text[], array['ಸಂಕಲ್ಪ ಮಾಡಿ ಶಿವನನ್ನು ಆವಾಹಿಸಲಾಗುತ್ತದೆ.', 'ಮಹಾಮೃತ್ಯುಂಜಯ ಮಂತ್ರಗಳೊಂದಿಗೆ ಅಗ್ನಿ ಆಹುತಿ ನೀಡಲಾಗುತ್ತದೆ.', 'ಲೈವ್ ಪ್ರಾರ್ಥನೆ ಮತ್ತು ಆರತಿಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.']::text[], '90 mins', '90 ನಿಮಿಷಗಳು', 'Confirmation, live participation link, updates and digital receipt on WhatsApp.', 'ದೃಢೀಕರಣ, ಲೈವ್ ಲಿಂಕ್, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ WhatsApp ಮೂಲಕ.', 1, 8, 0, false, true, 4),
  ('sudarshana', 'online_puja', 'Sudarshana Homa', 'ಸುದರ್ಶನ ಹೋಮ', 1800, 'Ward off negativity and bring clarity, courage, and peace of mind.', 'ನಕಾರಾತ್ಮಕತೆ ನಿವಾರಣೆ, ಸ್ಪಷ್ಟತೆ, ಧೈರ್ಯ ಮತ್ತು ಮನಶ್ಶಾಂತಿಗಾಗಿ ಹೋಮ.', 'A traditional invocation of Sudarshana for protection and peace of mind.', 'ರಕ್ಷಣೆ ಮತ್ತು ಮನಶ್ಶಾಂತಿಗಾಗಿ ಸುದರ್ಶನ ಆರಾಧನೆ.', array['The priest begins with Sankalpa and Sudarshana invocation.', 'Mantras are chanted as offerings are made to the sacred fire.', 'Join the concluding Aarti live.']::text[], array['ಸಂಕಲ್ಪ ಮತ್ತು ಸುದರ್ಶನ ಆವಾಹನೆಯಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.', 'ಮಂತ್ರಗಳೊಂದಿಗೆ ಪವಿತ್ರ ಅಗ್ನಿಗೆ ಆಹುತಿ ನೀಡಲಾಗುತ್ತದೆ.', 'ಕೊನೆಯ ಮಂಗಳಾರತಿಯಲ್ಲಿ ಲೈವ್ ಭಾಗವಹಿಸಿ.']::text[], '90–120 mins', '90–120 ನಿಮಿಷಗಳು', 'WhatsApp confirmation, live link, progress updates and digital receipt.', 'WhatsApp ದೃಢೀಕರಣ, ಲೈವ್ ಲಿಂಕ್, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ.', 4, 9, 30, false, true, 5),
  ('lakshmi-kubera', 'online_puja', 'Lakshmi Kubera Puja', 'ಲಕ್ಷ್ಮೀ ಕುಬೇರ ಪೂಜೆ', 900, 'Attract abundance, financial stability, and blessings for your home or business.', 'ಮನೆ ಅಥವಾ ವ್ಯಾಪಾರದ ಸಮೃದ್ಧಿ ಮತ್ತು ಆರ್ಥಿಕ ಸ್ಥಿರತೆಗಾಗಿ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ.', 'Traditionally performed to seek blessings of prosperity for home and business.', 'ಮನೆ ಮತ್ತು ವ್ಯಾಪಾರದ ಸಮೃದ್ಧಿಗಾಗಿ ಮಾಡುವ ಸಾಂಪ್ರದಾಯಿಕ ಪೂಜೆ.', array['Sankalpa is performed with your name and gotra.', 'Lakshmi and Kubera are worshipped with mantras and offerings.', 'Join the live Aarti and closing prayers.']::text[], array['ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಗೋತ್ರದೊಂದಿಗೆ ಸಂಕಲ್ಪ ಮಾಡಲಾಗುತ್ತದೆ.', 'ಲಕ್ಷ್ಮೀ ಮತ್ತು ಕುಬೇರರಿಗೆ ಮಂತ್ರಗಳು ಹಾಗೂ ಅರ್ಪಣೆಗಳೊಂದಿಗೆ ಪೂಜೆ ನಡೆಯುತ್ತದೆ.', 'ಲೈವ್ ಆರತಿ ಮತ್ತು ಕೊನೆಯ ಪ್ರಾರ್ಥನೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.']::text[], '60–75 mins', '60–75 ನಿಮಿಷಗಳು', 'Booking confirmation, video call link, updates and digital receipt on WhatsApp.', 'ಬುಕ್ಕಿಂಗ್ ದೃಢೀಕರಣ, ವೀಡಿಯೊ ಕರೆ ಲಿಂಕ್, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ WhatsApp ಮೂಲಕ.', 5, 10, 0, false, true, 6)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Banners (only when the table is empty)
-- ---------------------------------------------------------------------------
insert into public.banners
  (title_en, title_kn, subtitle_en, subtitle_kn, image_url, link_url, cta_label_en, cta_label_kn, placement, is_active, sort_order)
select v.title_en, v.title_kn, v.subtitle_en, v.subtitle_kn, v.image_url, v.link_url, v.cta_label_en, v.cta_label_kn, v.placement, v.is_active, v.sort_order
from (values
  ('Book Pujas Online', 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ', 'Experience divine blessings at home with verified pandits and authentic rituals.', 'ಪರಿಶೀಲಿತ ಪಂಡಿತರೊಂದಿಗೆ ಮತ್ತು ಅಧಿಕೃತ ಆಚರಣೆಗಳೊಂದಿಗೆ ಮನೆಯಲ್ಲೇ ದೈವಿಕ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ.', '/images/hero-banner.png', '/temple-sevas', 'Explore Pujas', 'ಪೂಜೆಗಳನ್ನು ನೋಡಿ', 'home_hero', true, 1)
) as v(title_en, title_kn, subtitle_en, subtitle_kn, image_url, link_url, cta_label_en, cta_label_kn, placement, is_active, sort_order)
where not exists (select 1 from public.banners);

-- ---------------------------------------------------------------------------
-- Navigation buttons (only when the table is empty)
-- ---------------------------------------------------------------------------
insert into public.nav_buttons (label_en, label_kn, href, location, style, icon, is_external, is_active, sort_order)
select v.label_en, v.label_kn, v.href, v.location, v.style, v.icon, v.is_external, v.is_active, v.sort_order
from (values
  ('Home', 'ಮುಖಪುಟ', '#home', 'home_header', 'primary', 'home', false, true, 1),
  ('Temple Sevas', 'ದೇವಾಲಯ ಸೇವೆಗಳು', '/temple-sevas', 'home_header', 'ghost', 'landmark', false, true, 2),
  ('Online Pujas', 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', '/online-pujas', 'home_header', 'ghost', 'flame', false, true, 3),
  ('Pandits', 'ಪಂಡಿತರು', '/pandit-booking', 'home_header', 'ghost', 'users', false, true, 4),
  ('About', 'ನಮ್ಮ ಬಗ್ಗೆ', '#about', 'home_header', 'ghost', 'info', false, true, 5),
  ('Home', 'ಮುಖಪುಟ', '/', 'home_mobile_menu', 'ghost', 'home', false, true, 1),
  ('Temple Sevas', 'ದೇವಾಲಯ ಸೇವೆಗಳು', '/temple-sevas', 'home_mobile_menu', 'ghost', 'landmark', false, true, 2),
  ('Pandits', 'ಪಂಡಿತರು', '/pandit-booking', 'home_mobile_menu', 'ghost', 'users', false, true, 3),
  ('Online Pujas', 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', '/online-pujas', 'home_mobile_menu', 'ghost', 'flame', false, true, 4),
  ('About', 'ನಮ್ಮ ಬಗ್ಗೆ', '#about', 'home_mobile_menu', 'ghost', 'info', false, true, 5),
  ('Home', 'ಮುಖಪುಟ', '/', 'header', 'ghost', 'home', false, true, 1),
  ('Temple Sevas', 'ದೇವಾಲಯ ಸೇವೆಗಳು', '/temple-sevas', 'header', 'ghost', 'landmark', false, true, 2),
  ('Online Pujas', 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', '/online-pujas', 'header', 'ghost', 'flame', false, true, 3),
  ('Pandits', 'ಪಂಡಿತರು', '/pandit-booking', 'header', 'ghost', 'users', false, true, 4),
  ('About', 'ನಮ್ಮ ಬಗ್ಗೆ', '/#about', 'header', 'ghost', 'info', false, true, 5),
  ('Home', 'ಮುಖಪುಟ', '/', 'footer', 'ghost', '', false, true, 1),
  ('Temple Sevas', 'ದೇವಾಲಯ ಸೇವೆಗಳು', '/temple-sevas', 'footer', 'ghost', '', false, true, 2),
  ('Online Pujas', 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', '/online-pujas', 'footer', 'ghost', '', false, true, 3),
  ('Pandits', 'ಪಂಡಿತರು', '/pandit-booking', 'footer', 'ghost', '', false, true, 4),
  ('About', 'ನಮ್ಮ ಬಗ್ಗೆ', '/#about', 'footer', 'ghost', '', false, true, 5),
  ('Contact', 'ಸಂಪರ್ಕ', '/#contact', 'footer', 'ghost', '', false, true, 6)
) as v(label_en, label_kn, href, location, style, icon, is_external, is_active, sort_order)
where not exists (select 1 from public.nav_buttons);

-- ---------------------------------------------------------------------------
-- Homepage sections
-- ---------------------------------------------------------------------------
insert into public.site_sections (page, section_key, heading_en, heading_kn, subheading_en, subheading_kn, is_visible, sort_order)
values
  ('home', 'online_poojas', 'Online Poojas', 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', 'Request sacred poojas from the comfort of your home. Connect with our team to arrange a ritual for your sankalpa.', 'ಮನೆಯಲ್ಲೇ ಕುಳಿತು ಪವಿತ್ರ ಪೂಜೆಗಳನ್ನು ವಿನಂತಿಸಿ. ನಿಮ್ಮ ಸಂಕಲ್ಪದಂತೆ ಪೂಜೆ ಆಯೋಜಿಸಲು ನಮ್ಮ ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಿ.', true, 1),
  ('home', 'temple_sevas', 'Temple Sevas', 'ದೇವಾಲಯ ಸೇವೆಗಳು', 'Discover sacred temples and book traditional rituals.', 'ಪವಿತ್ರ ದೇವಾಲಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಆಚರಣೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ.', true, 2),
  ('home', 'popular_pujas', 'Most Booked Pujas', 'ಹೆಚ್ಚು ಬುಕ್ ಆಗುವ ಪೂಜೆಗಳು', '', '', true, 3),
  ('home', 'steps', 'Book in 3 Easy Steps', '3 ಸುಲಭ ಹಂತಗಳಲ್ಲಿ ಬುಕಿಂಗ್', '', '', true, 4),
  ('home', 'auspicious_days', 'Upcoming Auspicious Days', 'ಮುಂಬರುವ ಶುಭ ದಿನಗಳು', '', '', true, 5),
  ('home', 'help_banner', 'Need help choosing a Puja?', 'ಪೂಜೆ ಆಯ್ಕೆಗೆ ಸಹಾಯ ಬೇಕೇ?', 'Talk to our puja experts for free guidance.', 'ಉಚಿತ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನಮ್ಮ ಪೂಜಾ ತಜ್ಞರೊಂದಿಗೆ ಮಾತನಾಡಿ.', true, 6)
on conflict (page, section_key) do nothing;

-- ---------------------------------------------------------------------------
-- Site settings
-- ---------------------------------------------------------------------------
insert into public.site_settings (key, value)
values
  ('logo_url', '"/images/sankalpseva-logo.png"'::jsonb),
  ('favicon_url', '""'::jsonb),
  ('announcement_en', '""'::jsonb),
  ('announcement_kn', '""'::jsonb),
  ('announcement_bar', 'true'::jsonb),
  ('announcement_link', '""'::jsonb),
  ('announcement_link_en', '""'::jsonb),
  ('announcement_link_kn', '""'::jsonb),
  ('instagram_url', '""'::jsonb),
  ('facebook_url', '""'::jsonb),
  ('youtube_url', '""'::jsonb),
  ('site_name_en', '"SankalpSeva"'::jsonb),
  ('site_name_kn', '"ಸಂಕಲ್ಪಸೇವಾ"'::jsonb),
  ('tagline_en', '"Book Pujas Online"'::jsonb),
  ('tagline_kn', '"ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ"'::jsonb),
  ('header_cta_label_en', '""'::jsonb),
  ('header_cta_label_kn', '""'::jsonb),
  ('header_cta_link', '""'::jsonb),
  ('login_label_en', '"Login"'::jsonb),
  ('login_label_kn', '"ಲಾಗಿನ್"'::jsonb),
  ('signup_label_en', '"Sign Up"'::jsonb),
  ('signup_label_kn', '"ನೋಂದಣಿ"'::jsonb),
  ('whatsapp_number', '"918970904325"'::jsonb),
  ('phone_display', '"+91 89709 04325"'::jsonb),
  ('phone_number', '"+918970904325"'::jsonb),
  ('email', '"hello@sankalpseva.in"'::jsonb),
  ('address_en', '"Mangaluru, Karnataka, India"'::jsonb),
  ('address_kn', '"ಮಂಗಳೂರು, ಕರ್ನಾಟಕ, ಭಾರತ"'::jsonb),
  ('footer_note_en', '"© 2026 SankalpSeva. All rights reserved."'::jsonb),
  ('footer_note_kn', '"© 2026 ಸಂಕಲ್ಪಸೇವಾ. ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ."'::jsonb),
  ('service_charge', '100'::jsonb),
  ('option_charge', '50'::jsonb),
  ('enable_cart', 'true'::jsonb),
  ('enable_razorpay', 'true'::jsonb),
  ('enable_whatsapp_booking', 'true'::jsonb),
  ('enable_language_switcher', 'true'::jsonb),
  ('whatsapp_message_en', '"Namaskara! I would like to know more about booking a puja on SankalpSeva."'::jsonb),
  ('whatsapp_message_kn', '"ನಮಸ್ಕಾರ! ಸಂಕಲ್ಪಸೇವಾ ಮೂಲಕ ಪೂಜೆ ಬುಕ್ ಮಾಡುವ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ತಿಳಿಯಲು ಬಯಸುತ್ತೇನೆ."'::jsonb),
  ('online_pay_message_en', '"Namaskara, I would like to pay and book an online puja."'::jsonb),
  ('online_pay_message_kn', '"ನಮಸ್ಕಾರ, ನಾನು ಆನ್‌ಲೈನ್ ಪೂಜೆಯನ್ನು ಪಾವತಿಸಿ ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ."'::jsonb),
  ('online_whatsapp_message_en', '"Namaskara, I would like to book an online puja via WhatsApp."'::jsonb),
  ('online_whatsapp_message_kn', '"ನಮಸ್ಕಾರ, WhatsApp ಮೂಲಕ ಆನ್‌ಲೈನ್ ಪೂಜೆಯನ್ನು ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ."'::jsonb),
  ('pandit_message_en', '"Namaskara, I would like to book a pandit for a puja."'::jsonb),
  ('pandit_message_kn', '"ನಮಸ್ಕಾರ, ಪೂಜೆಗಾಗಿ ಪಂಡಿತರನ್ನು ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ."'::jsonb),
  ('disclaimer_title_en', '"Disclaimer"'::jsonb),
  ('disclaimer_title_kn', '"ಮುಖ್ಯ ಸೂಚನೆ"'::jsonb),
  ('disclaimer_p1_en', '"We are an independent seva facilitation service and are not officially affiliated with, endorsed by, or part of any temple listed on this platform."'::jsonb),
  ('disclaimer_p1_kn', '"ನಾವು ಸ್ವತಂತ್ರ ಸೇವಾ ಸಹಾಯಕ ಸೇವೆಯಾಗಿದ್ದೇವೆ ಮತ್ತು ಈ ವೇದಿಕೆಯಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾದ ಯಾವುದೇ ದೇವಾಲಯದೊಂದಿಗೆ ಅಧಿಕೃತವಾಗಿ ಸಂಬಂಧ ಹೊಂದಿಲ್ಲ, ಅನುಮೋದಿಸಲಾಗಿಲ್ಲ ಅಥವಾ ಅವುಗಳ ಭಾಗವಲ್ಲ."'::jsonb),
  ('disclaimer_p2_en', '"We simply act as a convenient bridge—helping you arrange rituals, offerings, and related services on your behalf with care and transparency."'::jsonb),
  ('disclaimer_p2_kn', '"ನಾವು ಕೇವಲ ಅನುಕೂಲಕರ ಸೇತುವೆಯಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತೇವೆ—ಆಚರಣೆಗಳು, ಅರ್ಪಣೆಗಳು ಮತ್ತು ಸಂಬಂಧಿತ ಸೇವೆಗಳನ್ನು ಕಾಳಜಿ ಮತ್ತು ಪಾರದರ್ಶಕತೆಯೊಂದಿಗೆ ನಿಮ್ಮ ಪರವಾಗಿ ಆಯೋಜಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ."'::jsonb)
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Media library entries for the existing static images (only when empty)
-- ---------------------------------------------------------------------------
insert into public.media (file_name, url, storage_path, mime_type, size_bytes, alt_en, alt_kn, folder)
select v.file_name, v.url, null, v.mime_type, 0, v.alt_en, v.alt_kn, 'seed'
from (values
  ('hero-banner.png', '/images/hero-banner.png', 'image/png', 'Diya and marigold flowers for a sacred puja', 'ಪವಿತ್ರ ಪೂಜೆಗಾಗಿ ದೀಪ ಮತ್ತು ಚೆಂಡು ಹೂವುಗಳು'),
  ('sankalpseva-logo.png', '/images/sankalpseva-logo.png', 'image/png', 'SankalpSeva logo', 'ಸಂಕಲ್ಪಸೇವಾ ಲಾಂಛನ'),
  ('temple-sevas-banner.png', '/images/temple-sevas-banner.png', 'image/png', 'Ornate Indian temple beneath a clear sky', 'ಸ್ಪಷ್ಟ ಆಕಾಶದಡಿಯಲ್ಲಿ ಅಲಂಕೃತ ಭಾರತೀಯ ದೇವಾಲಯ'),
  ('temple-1.webp', '/images/temples/temple-1.webp', 'image/webp', 'Temple image 1', 'ದೇವಾಲಯದ ಚಿತ್ರ 1'),
  ('temple-2.webp', '/images/temples/temple-2.webp', 'image/webp', 'Temple image 2', 'ದೇವಾಲಯದ ಚಿತ್ರ 2'),
  ('temple-3.webp', '/images/temples/temple-3.webp', 'image/webp', 'Temple image 3', 'ದೇವಾಲಯದ ಚಿತ್ರ 3'),
  ('temple-4.webp', '/images/temples/temple-4.webp', 'image/webp', 'Temple image 4', 'ದೇವಾಲಯದ ಚಿತ್ರ 4'),
  ('temple-5.webp', '/images/temples/temple-5.webp', 'image/webp', 'Temple image 5', 'ದೇವಾಲಯದ ಚಿತ್ರ 5'),
  ('temple-6.webp', '/images/temples/temple-6.webp', 'image/webp', 'Temple image 6', 'ದೇವಾಲಯದ ಚಿತ್ರ 6')
) as v(file_name, url, mime_type, alt_en, alt_kn)
where not exists (select 1 from public.media);

commit;

-- Additional editable homepage and Pandit content. Existing values are preserved.
insert into public.site_settings (key, value) values ('home_content', $content${"steps": [{"titleEn": "Choose Puja", "titleKn": "ಪೂಜೆ ಆಯ್ಕೆ", "detailEn": "Choose from sacred sevas", "detailKn": "ಪವಿತ್ರ ಸೇವೆಗಳಿಂದ ಆಯ್ಕೆ ಮಾಡಿ"}, {"titleEn": "Date & Pandit", "titleKn": "ದಿನಾಂಕ ಮತ್ತು ಪಂಡಿತ", "detailEn": "Pick date and verified pandit", "detailKn": "ದಿನಾಂಕ ಮತ್ತು ಪರಿಶೀಲಿತ ಪಂಡಿತರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ"}, {"titleEn": "Live & Prasadam", "titleKn": "ಲೈವ್ ಮತ್ತು ಪ್ರಸಾದ", "detailEn": "Live darshan & home prasadam", "detailKn": "ಲೈವ್ ದರ್ಶನ ಮತ್ತು ಮನೆಗೆ ಪ್ರಸಾದ"}], "festivals": [{"day": "14", "monthEn": "Jan", "monthKn": "ಜನವರಿ", "nameEn": "Makar Sankranti", "nameKn": "ಮಕರ ಸಂಕ್ರಾಂತಿ", "noteEn": "Sankranti Special Puja", "noteKn": "ಸಂಕ್ರಾಂತಿ ವಿಶೇಷ ಪೂಜೆ"}, {"day": "06", "monthEn": "Mar", "monthKn": "ಮಾರ್ಚ್", "nameEn": "Maha Shivratri", "nameKn": "ಮಹಾ ಶಿವರಾತ್ರಿ", "noteEn": "Rudrabhishekam & Night Puja", "noteKn": "ರುದ್ರಾಭಿಷೇಕ ಮತ್ತು ರಾತ್ರಿ ಪೂಜೆ"}, {"day": "04", "monthEn": "Sep", "monthKn": "ಸೆಪ್ಟೆಂ", "nameEn": "Ganesh Chaturthi", "nameKn": "ಗಣೇಶ ಚತುರ್ಥಿ", "noteEn": "Ganesh Puja & Homa", "noteKn": "ಗಣೇಶ ಪೂಜೆ ಮತ್ತು ಹೋಮ"}]}$content$::jsonb) on conflict (key) do nothing;
insert into public.site_settings (key, value) values ('pandit_catalogue', $content$[{"id": "shankar", "name": {"en": "Pandit Shankar Bhat", "kn": "ಪಂಡಿತ ಶಂಕರ ಭಟ್"}, "village": {"en": "Kaup", "kn": "ಕಾಪು"}, "taluk": {"en": "Kaup", "kn": "ಕಾಪು"}, "experience": 18, "active": true, "sortOrder": 0}, {"id": "ramesh", "name": {"en": "Pandit Ramesh Acharya", "kn": "ಪಂಡಿತ ರಮೇಶ್ ಆಚಾರ್ಯ"}, "village": {"en": "Karkala", "kn": "ಕಾರ್ಕಳ"}, "taluk": {"en": "Karkala", "kn": "ಕಾರ್ಕಳ"}, "experience": 12, "active": true, "sortOrder": 1}, {"id": "venkatesh", "name": {"en": "Pandit Venkatesh Jois", "kn": "ಪಂಡಿತ ವೆಂಕಟೇಶ್ ಜೋಯಿಸ್"}, "village": {"en": "Brahmavara", "kn": "ಬ್ರಹ್ಮಾವರ"}, "taluk": {"en": "Brahmavara", "kn": "ಬ್ರಹ್ಮಾವರ"}, "experience": 22, "active": true, "sortOrder": 2}, {"id": "srinivas", "name": {"en": "Pandit Srinivas Upadhya", "kn": "ಪಂಡಿತ ಶ್ರೀನಿವಾಸ್ ಉಪಾಧ್ಯಾಯ"}, "village": {"en": "Moodbidri", "kn": "ಮೂಡುಬಿದಿರೆ"}, "taluk": {"en": "Moodbidri", "kn": "ಮೂಡುಬಿದಿರೆ"}, "experience": 15, "active": true, "sortOrder": 3}, {"id": "ganesh", "name": {"en": "Pandit Ganesh Bhat", "kn": "ಪಂಡಿತ ಗಣೇಶ್ ಭಟ್"}, "village": {"en": "Belthangady", "kn": "ಬೆಳ್ತಂಗಡಿ"}, "taluk": {"en": "Belthangady", "kn": "ಬೆಳ್ತಂಗಡಿ"}, "experience": 10, "active": true, "sortOrder": 4}, {"id": "madhav", "name": {"en": "Pandit Madhav Acharya", "kn": "ಪಂಡಿತ ಮಾಧವ ಆಚಾರ್ಯ"}, "village": {"en": "Puttur", "kn": "ಪುತ್ತೂರು"}, "taluk": {"en": "Puttur", "kn": "ಪುತ್ತೂರು"}, "experience": 16, "active": true, "sortOrder": 5}]$content$::jsonb) on conflict (key) do nothing;

insert into public.site_settings (key, value) values ('pandit_services', $content$[{"id":"naga-tambila","price":2100,"active":true,"sortOrder":1,"name":{"en":"Naga Tambila","kn":"ನಾಗ ತಂಬಿಲ"},"description":{"en":"Traditional serpent worship for family well-being, done on the auspicious days of the year.","kn":"ಕುಟುಂಬದ ಕ್ಷೇಮಕ್ಕಾಗಿ ಶುಭ ದಿನಗಳಂದು ಮಾಡುವ ಸಾಂಪ್ರದಾಯಿಕ ನಾಗ ತಂಬಿಲ ಸೇವೆ."}},{"id":"gruhapravesha","price":5100,"active":true,"sortOrder":2,"name":{"en":"Gruhapravesha (Housewarming)","kn":"ಗೃಹಪ್ರವೇಶ"},"description":{"en":"Vastu pooja, Ganapathi pooja and homa for entering a new home with blessings.","kn":"ಹೊಸ ಮನೆ ಪ್ರವೇಶಿಸುವಾಗ ವಾಸ್ತು ಪೂಜೆ, ಗಣಪತಿ ಪೂಜೆ ಮತ್ತು ಹೋಮದೊಂದಿಗೆ ಮಾಡುವ ಆಚರಣೆ."}},{"id":"satyanarayana-puja","price":2500,"active":true,"sortOrder":3,"name":{"en":"Satyanarayana Puja","kn":"ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ"},"description":{"en":"Auspicious pooja for peace, prosperity and gratitude at home or a temple.","kn":"ಶಾಂತಿ, ಸಮೃದ್ಧಿ ಮತ್ತು ಕೃತಜ್ಞತೆಗಾಗಿ ಮನೆಯಲ್ಲಿ ಅಥವಾ ದೇವಾಲಯದಲ್ಲಿ ಮಾಡುವ ಪೂಜೆ."}},{"id":"ganapathi-homa","price":3100,"active":true,"sortOrder":4,"name":{"en":"Ganapathi Homa","kn":"ಗಣಪತಿ ಹೋಮ"},"description":{"en":"Removes obstacles before new beginnings — weddings, travel, business or education.","kn":"ಮದುವೆ, ಪ್ರಯಾಣ, ವ್ಯಾಪಾರ ಅಥವಾ ವಿದ್ಯಾಭ್ಯಾಸದ ಹೊಸ ಆರಂಭಕ್ಕೆ ಮುನ್ನ ವಿಘ್ನನಿವಾರಣೆಗಾಗಿ ಮಾಡುವ ಹೋಮ."}},{"id":"rudrabhisheka","price":3500,"active":true,"sortOrder":5,"name":{"en":"Rudrabhisheka","kn":"ರುದ್ರಾಭಿಷೇಕ"},"description":{"en":"Abhisheka to Lord Shiva with Rudram chanting for health and harmony.","kn":"ಆರೋಗ್ಯ ಮತ್ತು ಸಾಮರಸ್ಯಕ್ಕಾಗಿ ರುದ್ರಂ ಪಾರಾಯಣದೊಂದಿಗೆ ಶಿವನಿಗೆ ಮಾಡುವ ಅಭಿಷೇಕ."}},{"id":"shraddha-paksha","price":4100,"active":true,"sortOrder":6,"name":{"en":"Shraddha / Pitru Karma","kn":"ಶ್ರಾದ್ಧ / ಪಿತೃ ಕರ್ಮ"},"description":{"en":"Respectful observance of ancestral rites with an experienced pandit.","kn":"ಅನುಭವಿ ಪಂಡಿತರೊಂದಿಗೆ ಪೂರ್ವಜರ ಉದ್ದೇಶದಿಂದ ಮಾಡುವ ಶ್ರಾದ್ಧ ಕರ್ಮ."}}]$content$::jsonb) on conflict (key) do nothing;
