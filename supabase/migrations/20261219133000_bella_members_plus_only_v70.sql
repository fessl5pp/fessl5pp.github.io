-- Already applied on the hosted project. Free accounts have no membership row.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'bella_v50.members'::regclass AND conname = 'members_plus_only') THEN
    ALTER TABLE bella_v50.members ADD CONSTRAINT members_plus_only CHECK (plan IS NOT NULL AND plan = 'Plus' AND expires IS NOT NULL);
  END IF;
END $$;
