CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cart_status') THEN
    CREATE TYPE cart_status AS ENUM ('OPEN', 'ORDERED');
  END IF;
END$$;

CREATE TABLE IF NOT EXISTS users (
  id       uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name     varchar NOT NULL,
  email    varchar,
  password varchar NOT NULL
);

CREATE TABLE IF NOT EXISTS carts (
  id         uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    uuid NOT NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  status     cart_status NOT NULL DEFAULT 'OPEN'
);

CREATE TABLE IF NOT EXISTS cart_items (
  cart_id    uuid NOT NULL REFERENCES carts (id) ON DELETE CASCADE,
  product_id uuid NOT NULL,
  count      integer NOT NULL,
  PRIMARY KEY (cart_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id       uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id  uuid NOT NULL,
  cart_id  uuid NOT NULL REFERENCES carts (id),
  payment  jsonb,
  delivery jsonb,
  comments text,
  status   text NOT NULL DEFAULT 'ORDERED',
  total    numeric NOT NULL DEFAULT 0
);
