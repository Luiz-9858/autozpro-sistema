-- Ativa RLS em todas as tabelas públicas.
-- O backend acessa com o usuário postgres (bypass RLS).
-- Não criar policies para anon/authenticated sem revisão.

alter table "Favorite" enable row level security;
alter table "Review" enable row level security;
alter table "_prisma_migrations" enable row level security;
alter table "categories" enable row level security;
alter table "order_items" enable row level security;
alter table "orders" enable row level security;
alter table "product_vehicles" enable row level security;
alter table "products" enable row level security;
alter table "users" enable row level security;
alter table "vehicles" enable row level security;