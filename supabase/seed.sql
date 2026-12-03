-- Starter price list (the same list the site shows before a backend is configured).
-- Durations are sensible defaults; adjust prices/durations in Admin → Services.
insert into public.services (category, name_et, name_en, name_ru, duration_minutes, price, sort_order)
select * from (values
  ('medical'::public.service_category, 'Meditsiiniline pediküür', 'Medical pedicure', 'Медицинский педикюр', 60, 40.00, 10),
  ('medical', 'Diabeetilise jala hooldus', 'Diabetic foot care', 'Уход за диабетической стопой', 60, 50.00, 20),
  ('medical', 'Sissekasvanud küüne ravi', 'Ingrown nail treatment', 'Лечение вросшего ногтя', 45, 45.00, 30),
  ('medical', 'Küüneseene hooldus', 'Fungal nail treatment', 'Лечение грибка ногтей', 45, 40.00, 40),
  ('aesthetic', 'Geellakk', 'Gel polish', 'Покрытие гель-лаком', 45, 25.00, 10),
  ('aesthetic', 'Küünte lõikamine ja vormimine', 'Nail trimming & shaping', 'Обрезка и придание формы', 30, 20.00, 20),
  ('aesthetic', 'Laki eemaldamine', 'Polish removal', 'Снятие покрытия', 15, 10.00, 30),
  ('aesthetic', 'Prantsuse maniküür', 'French finish', 'Френч', 20, 10.00, 40),
  ('therapy', 'Jalamassaaž (15 min)', 'Foot massage (15 min)', 'Массаж стоп (15 мин)', 15, 20.00, 10),
  ('therapy', 'Parafiinihooldus', 'Paraffin treatment', 'Парафинотерапия', 30, 30.00, 20),
  ('therapy', 'Kõva naha eemaldamine', 'Callus removal', 'Удаление мозолей', 30, 20.00, 30),
  ('therapy', 'Niisutav mask', 'Deep hydration mask', 'Глубоко увлажняющая маска', 30, 35.00, 40)
) as v (category, name_et, name_en, name_ru, duration_minutes, price, sort_order)
where not exists (select 1 from public.services);
