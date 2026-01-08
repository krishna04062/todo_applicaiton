-- Migration to add due_date column for todos

ALTER TABLE todos 
ADD COLUMN IF NOT EXISTS due_date TIMESTAMP NULL;

-- Index to speed up calendar queries
CREATE INDEX IF NOT EXISTS idx_todos_due_date ON todos(due_date);

-- Migration to add due_date column to todos

ALTER TABLE todos 
ADD COLUMN IF NOT EXISTS due_date TIMESTAMP NULL;

-- Index to help queries filtering/sorting by due_date
CREATE INDEX IF NOT EXISTS idx_todos_due_date ON todos(due_date);
