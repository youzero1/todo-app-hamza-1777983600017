-- Create todos table
CREATE TABLE IF NOT EXISTS todos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    text TEXT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- Allow public access for demo purposes (anon key)
CREATE POLICY "Allow all operations for anon" ON todos
    FOR ALL
    TO anon
    USING (true)
    WITH CHECK (true);