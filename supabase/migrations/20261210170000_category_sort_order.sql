ALTER TABLE public.categories
ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

WITH ordered_categories AS (
  SELECT id, row_number() OVER (ORDER BY name, id) AS position
  FROM public.categories
  WHERE sort_order = 0
),
starting_order AS (
  SELECT coalesce(max(sort_order), 0) AS value
  FROM public.categories
)
UPDATE public.categories AS category
SET sort_order = starting_order.value + ordered_categories.position
FROM ordered_categories
CROSS JOIN starting_order
WHERE category.id = ordered_categories.id
  AND category.sort_order = 0;
