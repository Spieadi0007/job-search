-- Add 'not applied' status to the application_status enum
-- Note: In PostgreSQL, new enum values must be committed before they can be used
-- So we only add the enum value in this migration
alter type application_status add value 'not applied';
