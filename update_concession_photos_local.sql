-- TOMOBIL DZ — Mise à jour des visuels des concessions avec des photos hébergées localement
-- (les liens lh3.googleusercontent.com de Google Maps sont des liens de partage temporaires
--  et sont bloqués par les navigateurs : ERR_BLOCKED_BY_ORB / 429)
-- À coller dans Supabase → SQL Editor → Run

UPDATE concessions SET image_url = '/dealers/val-auto.jpg', photos = ARRAY['/dealers/val-auto.jpg'] WHERE name = 'VAL Auto';
UPDATE concessions SET image_url = '/dealers/dialco-auto.jpg', photos = ARRAY['/dealers/dialco-auto.jpg'] WHERE name = 'DIALCO AUTO';
UPDATE concessions SET image_url = '/dealers/madjid-sioux-auto.jpg', photos = ARRAY['/dealers/madjid-sioux-auto.jpg'] WHERE name = 'Madjid Sioux Auto';
UPDATE concessions SET image_url = '/dealers/hr-automobiles.jpg', photos = ARRAY['/dealers/hr-automobiles.jpg'] WHERE name = 'HR Automobiles';
UPDATE concessions SET image_url = '/dealers/tir-motors.jpg', photos = ARRAY['/dealers/tir-motors.jpg'] WHERE name = 'Tir Motors';
UPDATE concessions SET image_url = '/dealers/diamond-auto-dz.jpg', photos = ARRAY['/dealers/diamond-auto-dz.jpg'] WHERE name = 'Diamond Auto Dz';
UPDATE concessions SET image_url = '/dealers/dahra-auto.jpg', photos = ARRAY['/dealers/dahra-auto.jpg'] WHERE name = 'DAHRA AUTO';
UPDATE concessions SET image_url = '/dealers/auto-plus-chevalley.jpg', photos = ARRAY['/dealers/auto-plus-chevalley.jpg'] WHERE name = 'Auto Plus Chevalley';
UPDATE concessions SET image_url = '/dealers/great-wall-motors.jpg', photos = ARRAY['/dealers/great-wall-motors.jpg'] WHERE name = 'Great Wall Motors';
UPDATE concessions SET image_url = '/dealers/boumaza-auto.jpg', photos = ARRAY['/dealers/boumaza-auto.jpg'] WHERE name = 'BOUMAZA AUTO';
UPDATE concessions SET image_url = '/dealers/yousfi-auto.jpg', photos = ARRAY['/dealers/yousfi-auto.jpg'] WHERE name = 'Yousfi Auto';
UPDATE concessions SET image_url = '/dealers/walid-auto.jpg', photos = ARRAY['/dealers/walid-auto.jpg'] WHERE name = 'WALID AUTO';
UPDATE concessions SET image_url = '/dealers/k2m-concessionnaire-auto.jpg', photos = ARRAY['/dealers/k2m-concessionnaire-auto.jpg'] WHERE name = 'K2M Concessionnaire Auto';
UPDATE concessions SET image_url = '/dealers/y-automobiles.jpg', photos = ARRAY['/dealers/y-automobiles.jpg'] WHERE name = 'Y Automobiles';
