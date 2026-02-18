-- Add new fields to invoices table
ALTER TABLE invoices 
ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'PHP',
ADD COLUMN IF NOT EXISTS discount NUMERIC(10, 2) NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS discount_type TEXT DEFAULT 'fixed' CHECK (discount_type IN ('fixed', 'percentage')),
ADD COLUMN IF NOT EXISTS tax_rate NUMERIC(5, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS service_date_from DATE,
ADD COLUMN IF NOT EXISTS service_date_to DATE,
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Create index for currency filtering
CREATE INDEX IF NOT EXISTS idx_invoices_currency ON invoices(currency);
