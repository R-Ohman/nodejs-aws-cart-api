INSERT INTO users (id, name, email, password) VALUES
  ('11111111-1111-1111-1111-111111111111', 'test-user', 'test-user@example.com', 'TEST_PASSWORD')
ON CONFLICT (id) DO NOTHING;

INSERT INTO carts (id, user_id, status) VALUES
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'OPEN')
ON CONFLICT (id) DO NOTHING;

INSERT INTO cart_items (cart_id, product_id, count) VALUES
  ('22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 2),
  ('22222222-2222-2222-2222-222222222222', '44444444-4444-4444-4444-444444444444', 1)
ON CONFLICT (cart_id, product_id) DO NOTHING;

INSERT INTO carts (id, user_id, status) VALUES
  ('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'ORDERED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO cart_items (cart_id, product_id, count) VALUES
  ('55555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', 3)
ON CONFLICT (cart_id, product_id) DO NOTHING;

INSERT INTO orders (id, user_id, cart_id, payment, delivery, comments, status, total) VALUES
  (
    '66666666-6666-6666-6666-666666666666',
    '11111111-1111-1111-1111-111111111111',
    '55555555-5555-5555-5555-555555555555',
    '{"type": "card", "creditCard": "**** **** **** 1234"}',
    '{"type": "post", "address": "221B Baker Street", "firstName": "John", "lastName": "Watson", "comment": "Leave at the door"}',
    'Test seed order',
    'ORDERED',
    300
  )
ON CONFLICT (id) DO NOTHING;
