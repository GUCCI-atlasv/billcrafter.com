-- Optional for existing installations. Old rows stay NULL.
-- New installations using schema.sql already include this column.
ALTER TABLE analytics_log ADD COLUMN details TEXT;
