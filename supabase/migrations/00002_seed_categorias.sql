-- LabelBook: seed categorias de serviço (marketplace)
INSERT INTO categorias_servico (slug, nome, "ordem") VALUES
  ('barbearia', 'Barbearia', 1),
  ('salao-beleza', 'Salão de beleza', 2),
  ('manicure', 'Manicure', 3),
  ('estetica', 'Estética', 4),
  ('massagem', 'Massagem', 5),
  ('podologia', 'Podologia', 6),
  ('maquiagem', 'Maquiagem', 7),
  ('outros', 'Outros', 8)
ON CONFLICT (slug) DO NOTHING;
