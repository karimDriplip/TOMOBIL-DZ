-- TOMOBIL DZ — Import des 14 premières concessions (Alger)
-- À coller dans Supabase → SQL Editor → Run (après schema.sql)

INSERT INTO concessions (name, category, address, phone, whatsapp_number, image_url, photos, description, tier, is_listed, rating, review_count) VALUES
('VAL Auto', 'Prestige', 'Bd du 11 Décembre 1960, El Biar 16035, Alger', '213560900200', '213560900200', '/cars/g-class.jpg', ARRAY['/cars/g-class.jpg'], 'Showroom multimarque haut de gamme à El Biar.', 'GOLD', true, 4.8, 62),
('DIALCO AUTO', 'SUV', 'P2PM+P4 Bir Mourad Raïs, Alger', '213770375422', '213770375422', '/cars/bentayga.jpg', ARRAY['/cars/bentayga.jpg'], 'Concession SUV et véhicules premium à Bir Mourad Raïs.', 'GOLD', true, 5.0, 41),
('Madjid Sioux Auto', 'SUV', 'P3G2+8JH Coopérative El-Mahdia, Rue Frères Djilali, Birkhadem, Alger', '213557502111', '213557502111', '/cars/gt3-rs.jpg', ARRAY['/cars/gt3-rs.jpg'], 'Nouveau showroom multimarque à Birkhadem.', 'GOLD', true, 5.0, 38),
('HR Automobiles', 'Prestige', 'Niveau 99 Office Riad El Feth, El Madania, Alger', '213770118053', '213770118053', '/cars/urus.jpg', ARRAY['/cars/urus.jpg'], 'Concession prestige au Riad El Feth, El Madania.', 'GOLD', true, 5.0, 35),
('Tir Motors', 'SUV', 'Q223+QFG, Ben Aknoun, Alger', '213557283105', '213557283105', '/cars/gle.jpg', ARRAY['/cars/gle.jpg'], 'Showroom SUV et berlines à Ben Aknoun.', 'GOLD', true, 4.7, 54),
('Diamond Auto Dz', 'Prestige', 'N36, Dely Ibrahim, Alger', '213559472054', '213559472054', '/cars/rs5.jpg', ARRAY['/cars/rs5.jpg'], 'Showroom premium à Dely Ibrahim.', 'GOLD', true, 4.6, 47),

('DAHRA AUTO', 'SUV', 'P3CG+36H, 185 Ferme Pons, Jolie Vue 2, Kouba, Alger', '213772007010', '21320258810', '', ARRAY[]::text[], 'Concession SUV et véhicules familiaux à Kouba.', 'SILVER', true, 4.5, 33),
('Auto Plus Chevalley', 'Berline', 'Q2C7+8QV, Bouzaréah, Alger', '213550330045', '213550330045', '', ARRAY[]::text[], 'Showroom multimarque à Bouzaréah, vente automobiles.', 'SILVER', true, 4.3, 29),
('Great Wall Motors', 'SUV', '216 Rue Hassiba Ben Bouali, Belouizdad 16000, Alger', '213770797390', '213770797390', '', ARRAY[]::text[], 'Concession officielle Great Wall Motors à Belouizdad.', 'SILVER', true, 4.2, 26),
('BOUMAZA AUTO', 'Berline', 'QX6R+6J3, Dely Ibrahim, Alger', '213550555709', '213550555709', '', ARRAY[]::text[], 'Showroom multimarque à Dely Ibrahim.', 'SILVER', true, 4.2, 24),
('Yousfi Auto', 'Berline', 'QX32+QQR, Chéraga, Alger', '213550083443', '213550083443', '', ARRAY[]::text[], 'Showroom multimarque à Chéraga.', 'SILVER', true, 4.1, 22),

('WALID AUTO', 'Berline', 'Lot Soumam ex coopérative Enhada N.5, Birkhadem, Alger', '213775748192', '213775748192', '', ARRAY[]::text[], 'Concession multimarque à Birkhadem.', 'BRONZE', true, 4.0, 18),
('K2M Concessionnaire Auto', 'Citadine', '40 Chemin de la Madeleine, Hydra 16035, Alger', '213560927852', '213560927852', '', ARRAY[]::text[], 'Concession à Hydra, citadines et compactes.', 'BRONZE', true, 3.6, 15),
('Y Automobiles', 'Citadine', 'Q2C8+868, Route du Frais Vallon, El Biar, Alger', '213550597664', '213550597664', '', ARRAY[]::text[], 'Concession citadines à El Biar.', 'BRONZE', true, 3.5, 12);
