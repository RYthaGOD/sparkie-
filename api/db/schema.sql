-- Trade-Ops Agent Database Schema
-- SQLite (local dev) / Supabase-compatible (production)
-- ===========================
-- CLIENTS
-- ===========================
CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    suburb TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- ===========================
-- JOBS / BOOKINGS
-- ===========================
CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER REFERENCES clients(id),
    title TEXT NOT NULL,
    description TEXT,
    suburb TEXT,
    status TEXT DEFAULT 'enquiry',
    -- enquiry | quoted | booked | in_progress | complete | invoiced | paid
    job_type TEXT,
    -- residential | commercial | emergency
    scheduled_date DATETIME,
    scheduled_end DATETIME,
    completed_at DATETIME,
    quote_amount DECIMAL(10, 2),
    invoice_amount DECIMAL(10, 2),
    on_my_way_sent INTEGER DEFAULT 0,
    review_sent INTEGER DEFAULT 0,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- ===========================
-- QUOTES
-- ===========================
CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER REFERENCES jobs(id),
    client_id INTEGER REFERENCES clients(id),
    quote_number TEXT UNIQUE,
    line_items TEXT,
    -- JSON array of {description, qty, unit_price}
    subtotal DECIMAL(10, 2),
    gst DECIMAL(10, 2),
    total DECIMAL(10, 2),
    status TEXT DEFAULT 'draft',
    -- draft | pending_approval | sent | accepted | declined | expired
    requires_owner_approval BOOLEAN DEFAULT FALSE,
    sent_at DATETIME,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- ===========================
-- INVOICES
-- ===========================
CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER REFERENCES jobs(id),
    client_id INTEGER REFERENCES clients(id),
    invoice_number TEXT UNIQUE,
    amount DECIMAL(10, 2),
    gst DECIMAL(10, 2),
    total DECIMAL(10, 2),
    status TEXT DEFAULT 'sent',
    -- sent | overdue | paid | written_off
    due_date DATE,
    paid_at DATETIME,
    reminder_count INTEGER DEFAULT 0,
    last_reminder_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- ===========================
-- LEADS (from social media DMs / enquiries)
-- ===========================
CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT,
    -- instagram | facebook | email | phone | referral
    contact_name TEXT,
    contact_handle TEXT,
    message TEXT,
    suburb TEXT,
    intent TEXT,
    -- quote | emergency | general_enquiry | complaint
    priority TEXT DEFAULT 'normal',
    -- hot | normal | low
    status TEXT DEFAULT 'new',
    -- new | contacted | converted | lost
    assigned_to TEXT DEFAULT 'agent',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- ===========================
-- SOCIAL POSTS
-- ===========================
CREATE TABLE IF NOT EXISTS social_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    image_path TEXT,
    caption TEXT,
    platform TEXT,
    -- instagram | facebook | both
    status TEXT DEFAULT 'draft',
    -- draft | scheduled | posted | failed
    scheduled_for DATETIME,
    posted_at DATETIME,
    post_id TEXT,
    -- returned by Meta API after posting
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- ===========================
-- AGENT ACTIVITY LOG
-- ===========================
CREATE TABLE IF NOT EXISTS agent_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    module TEXT,
    -- dispatcher | marketing | financials | customer_success
    details TEXT,
    -- JSON of what happened
    result TEXT,
    -- success | failed | pending_approval
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- ===========================
-- SETTINGS
-- ===========================
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- Default settings
INSERT
    OR IGNORE INTO settings
VALUES ('owner_name', 'Owner', CURRENT_TIMESTAMP);
INSERT
    OR IGNORE INTO settings
VALUES (
        'business_name',
        'Trade Business',
        CURRENT_TIMESTAMP
    );
INSERT
    OR IGNORE INTO settings
VALUES ('business_phone', '', CURRENT_TIMESTAMP);
INSERT
    OR IGNORE INTO settings
VALUES (
        'service_area',
        'Rockingham, Kwinana, Baldivis, Mandurah',
        CURRENT_TIMESTAMP
    );
INSERT
    OR IGNORE INTO settings
VALUES (
        'quote_approval_threshold',
        '5000',
        CURRENT_TIMESTAMP
    );
INSERT
    OR IGNORE INTO settings
VALUES ('invoice_payment_days', '7', CURRENT_TIMESTAMP);
INSERT
    OR IGNORE INTO settings
VALUES ('social_post_time_1', '06:30', CURRENT_TIMESTAMP);
INSERT
    OR IGNORE INTO settings
VALUES ('social_post_time_2', '19:00', CURRENT_TIMESTAMP);