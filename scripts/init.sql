-- Create permissions table
CREATE TABLE IF NOT EXISTS permissions (
    id SERIAL PRIMARY KEY,
    api_key VARCHAR(255) NOT NULL,
    module VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(api_key, module, action)
);
-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_permissions_api_key ON permissions(api_key);
CREATE INDEX IF NOT EXISTS idx_permissions_module_action ON permissions(module, action);
-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = CURRENT_TIMESTAMP;
RETURN NEW;
END;
$$ language 'plpgsql';
-- Create trigger to automatically update updated_at
CREATE TRIGGER update_permissions_updated_at BEFORE
UPDATE ON permissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- Insert some sample data for testing
INSERT INTO permissions (api_key, module, action)
VALUES ('abcd-1234', 'trades', 'create'),
    ('abcd-1234', 'trades', 'create_manual'),
    ('test-key-1', 'users', 'read'),
    ('test-key-1', 'users', 'write') ON CONFLICT (api_key, module, action) DO NOTHING;