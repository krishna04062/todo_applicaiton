-- Migration to add completed_at column for better tracking
-- This is optional but provides more accurate tracking

ALTER TABLE todos 
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP;

-- Create index on completed_at for faster queries
CREATE INDEX IF NOT EXISTS idx_todos_completed_at ON todos(completed_at);

-- Update existing completed todos to set completed_at = updated_at
UPDATE todos 
SET completed_at = updated_at 
WHERE completed = true AND completed_at IS NULL;

-- Create function to set completed_at when todo is completed
CREATE OR REPLACE FUNCTION set_completed_at()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.completed = true AND OLD.completed = false THEN
        NEW.completed_at = CURRENT_TIMESTAMP;
    ELSIF NEW.completed = false AND OLD.completed = true THEN
        NEW.completed_at = NULL;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS set_todos_completed_at ON todos;

-- Create trigger to automatically set completed_at
CREATE TRIGGER set_todos_completed_at
    BEFORE UPDATE ON todos 
    FOR EACH ROW 
    EXECUTE FUNCTION set_completed_at();
