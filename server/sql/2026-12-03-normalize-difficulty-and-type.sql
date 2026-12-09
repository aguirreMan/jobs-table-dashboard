-- Normalize legacy difficulty / application_type values so every row passes the API's
-- validation, then align the DB constraints with the API.
--
-- Mapping:
--   difficulty:        'stretch' -> 'reach', NULL -> 'fair-game'
--   application_type:  'tailored' -> 'tailored-fully', 'not-available' -> 'quick-apply'
--
-- Original values are kept in applications_legacy_backup_20261203 (id, difficulty, application_type).
-- Rollback for the data:
--   UPDATE applications a SET difficulty = b.difficulty, application_type = b.application_type
--   FROM applications_legacy_backup_20261203 b WHERE a.id = b.id;
-- (drop the new constraints first, since the old values violate them)

BEGIN;

CREATE TABLE applications_legacy_backup_20261203 AS
SELECT id, difficulty, application_type
FROM applications
WHERE difficulty IS NULL
   OR difficulty NOT IN ('fair-game', 'reach', 'moonshot')
   OR application_type NOT IN ('tailored-fully', 'quick-apply', 'tailored-resume');

UPDATE applications SET difficulty = 'reach'          WHERE difficulty = 'stretch';
UPDATE applications SET difficulty = 'fair-game'      WHERE difficulty IS NULL;
UPDATE applications SET application_type = 'tailored-fully' WHERE application_type = 'tailored';
UPDATE applications SET application_type = 'quick-apply'    WHERE application_type = 'not-available';

ALTER TABLE applications DROP CONSTRAINT applications_difficulty_check;
ALTER TABLE applications
  ADD CONSTRAINT applications_difficulty_check
  CHECK (difficulty IN ('fair-game', 'reach', 'moonshot'));

ALTER TABLE applications
  ADD CONSTRAINT applications_application_type_check
  CHECK (application_type IN ('tailored-fully', 'quick-apply', 'tailored-resume'));

-- The API requires these; no existing rows are NULL.
ALTER TABLE applications ALTER COLUMN difficulty SET NOT NULL;
ALTER TABLE applications ALTER COLUMN location   SET NOT NULL;
ALTER TABLE applications ALTER COLUMN source     SET NOT NULL;

COMMIT;
