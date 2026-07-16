-- TOMOBIL DZ — Schéma initial (à coller dans Supabase → SQL Editor → Run)
-- Concessions automobiles de luxe à Alger

CREATE TABLE concessions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                  text NOT NULL,
  category              text NOT NULL DEFAULT 'Généraliste',
  address               text,
  phone                 text,
  whatsapp_number       text,
  instagram             text,
  image_url             text,
  photos                text[] DEFAULT '{}',
  description           text,
  tier                  text NOT NULL DEFAULT 'FREE', -- FREE | BRONZE | SILVER | GOLD
  is_listed             boolean NOT NULL DEFAULT false,
  subscription_status   text DEFAULT 'active',
  rating                numeric(2,1) DEFAULT 0,        -- Note Google (saisie manuelle)
  review_count          integer DEFAULT 0,             -- Nb avis Google (saisie manuelle)
  created_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reviews (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concession_id   uuid NOT NULL REFERENCES concessions(id) ON DELETE CASCADE,
  author_name     text NOT NULL,
  rating          smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment         text NOT NULL,
  status          text NOT NULL DEFAULT 'pending', -- pending | approved | rejected
  created_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reviews_unique_entry UNIQUE (concession_id, author_name, rating, comment)
);

CREATE TABLE clicks_and_conversations (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concession_id   uuid NOT NULL REFERENCES concessions(id) ON DELETE CASCADE,
  date            date NOT NULL DEFAULT current_date,
  clicks          integer DEFAULT 0,
  conversations   integer DEFAULT 0
);

-- Index utiles
CREATE INDEX idx_concessions_listed ON concessions (is_listed);
CREATE INDEX idx_concessions_tier ON concessions (tier);
CREATE INDEX idx_reviews_concession ON reviews (concession_id);
CREATE INDEX idx_reviews_status ON reviews (status);

-- Active la lecture publique (RLS) — adapter selon besoins de sécurité
ALTER TABLE concessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE clicks_and_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read concessions" ON concessions FOR SELECT USING (true);
CREATE POLICY "Public read approved reviews" ON reviews FOR SELECT USING (status = 'approved');
CREATE POLICY "Public insert reviews" ON reviews FOR INSERT WITH CHECK (status = 'pending');

-- ⚠️ Pour l'admin (lecture/écriture complète), on utilise pour l'instant la clé anon
-- avec des policies permissives le temps du MVP (mêmes pratiques que ZWINA DZ / KOUL DZ) :
CREATE POLICY "Anon manage concessions" ON concessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Anon manage reviews" ON reviews FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Anon manage clicks" ON clicks_and_conversations FOR ALL USING (true) WITH CHECK (true);
