INSERT INTO "Location" ("slug", "name", "team", "image", "active")
SELECT 'karnataka', 'Karnataka', "team", "image", "active"
FROM "Location" WHERE "slug" = 'bangalore'
ON CONFLICT ("slug") DO NOTHING;

UPDATE "Location" SET "parent" = 'karnataka'
WHERE "slug" = 'bangalore' AND "parent" IS NULL;