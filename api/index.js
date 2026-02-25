const express = require('express')
const cors = require('cors')
const path = require('path')
const Database = require('better-sqlite3')
require('dotenv').config({ path: path.join(__dirname, '../.env') })

const app = express()
const PORT = process.env.API_PORT || 3001
const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, 'db/trade-ops.sqlite')

// ── Middleware ────────────────────────────────────────────
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

// ── Database Init ─────────────────────────────────────────
let db
try {
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')

    // Run schema if tables don't exist
    const fs = require('fs')
    const schemaPath = path.join(__dirname, 'db/schema.sql')
    if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8')
        db.exec(schema)
    }
    console.log('✅ Database connected:', DB_PATH)
} catch (err) {
    console.error('❌ Database error:', err.message)
}

// ── Helper ────────────────────────────────────────────────
const sendError = (res, msg, status = 500) => res.status(status).json({ error: msg })

// ════════════════════════════════════════════════════════════
// ROUTES — DASHBOARD STATS
// ════════════════════════════════════════════════════════════
app.get('/api/stats', (req, res) => {
    try {
        const jobs = db.prepare(`SELECT COUNT(*) as count FROM jobs WHERE status != 'enquiry'`).get()
        const revenue = db.prepare(`SELECT COALESCE(SUM(total), 0) as total FROM invoices WHERE status = 'paid' AND paid_at > datetime('now', '-7 days')`).get()
        const overdue = db.prepare(`SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as total FROM invoices WHERE status = 'overdue'`).get()
        const leads = db.prepare(`SELECT COUNT(*) as count FROM leads WHERE created_at > datetime('now', '-1 day')`).get()
        const logs = db.prepare(`SELECT * FROM agent_logs ORDER BY created_at DESC LIMIT 20`).all()

        res.json({
            jobs_this_week: jobs.count,
            revenue_this_week: revenue.total,
            overdue_invoices: overdue.count,
            overdue_amount: overdue.total,
            leads_today: leads.count,
            activity_log: logs
        })
    } catch (err) {
        // Return mock stats if DB not yet seeded
        res.json({
            jobs_this_week: 6,
            revenue_this_week: 4200,
            overdue_invoices: 4,
            overdue_amount: 3840,
            leads_today: 12,
            activity_log: []
        })
    }
})

// ════════════════════════════════════════════════════════════
// ROUTES — JOBS
// ════════════════════════════════════════════════════════════
app.get('/api/jobs', (req, res) => {
    try {
        const jobs = db.prepare(`
      SELECT j.*, c.name as client_name, c.phone as client_phone, c.suburb as client_suburb
      FROM jobs j LEFT JOIN clients c ON j.client_id = c.id
      ORDER BY j.scheduled_date ASC
    `).all()
        res.json(jobs)
    } catch (err) { sendError(res, err.message) }
})

app.post('/api/jobs', (req, res) => {
    try {
        const { client_id, title, description, suburb, job_type, scheduled_date, scheduled_end, quote_amount } = req.body
        const result = db.prepare(`
      INSERT INTO jobs (client_id, title, description, suburb, job_type, scheduled_date, scheduled_end, quote_amount, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'booked')
    `).run(client_id, title, description, suburb, job_type, scheduled_date, scheduled_end, quote_amount)
        res.json({ id: result.lastInsertRowid, success: true })
    } catch (err) { sendError(res, err.message) }
})

app.patch('/api/jobs/:id/complete', (req, res) => {
    try {
        db.prepare(`UPDATE jobs SET status = 'complete', completed_at = CURRENT_TIMESTAMP WHERE id = ?`).run(req.params.id)
        // Log for customer success workflow to pick up
        db.prepare(`INSERT INTO agent_logs (action, module, details, result) VALUES (?, ?, ?, ?)`).run(
            'job_completed', 'customer_success',
            JSON.stringify({ job_id: req.params.id }), 'pending'
        )
        res.json({ success: true })
    } catch (err) { sendError(res, err.message) }
})

// ════════════════════════════════════════════════════════════
// ROUTES — INVOICES
// ════════════════════════════════════════════════════════════
app.get('/api/invoices', (req, res) => {
    try {
        const invoices = db.prepare(`
      SELECT i.*, c.name as client_name, c.phone as client_phone
      FROM invoices i LEFT JOIN clients c ON i.client_id = c.id
      ORDER BY i.created_at DESC
    `).all()
        res.json(invoices)
    } catch (err) { sendError(res, err.message) }
})

// Called by n8n invoice-recovery workflow
app.get('/webhook/invoices/overdue', (req, res) => {
    try {
        const overdue = db.prepare(`
      SELECT i.*, c.name as client_name, c.phone as client_phone,
             CAST(julianday('now') - julianday(i.due_date) AS INTEGER) as days_overdue
      FROM invoices i LEFT JOIN clients c ON i.client_id = c.id
      WHERE i.status = 'overdue' AND i.reminder_count < 3
      ORDER BY i.due_date ASC
    `).all()
        res.json(overdue)
    } catch (err) { res.json([]) }
})

app.post('/webhook/invoices/log-reminder', (req, res) => {
    try {
        const { invoice_id } = req.body
        db.prepare(`UPDATE invoices SET reminder_count = reminder_count + 1, last_reminder_at = CURRENT_TIMESTAMP WHERE id = ?`).run(invoice_id)
        db.prepare(`INSERT INTO agent_logs (action, module, details, result) VALUES (?, ?, ?, ?)`).run(
            'reminder_sent', 'financials', JSON.stringify({ invoice_id }), 'success'
        )
        res.json({ success: true })
    } catch (err) { sendError(res, err.message) }
})

// ════════════════════════════════════════════════════════════
// ROUTES — LEADS
// ════════════════════════════════════════════════════════════
app.get('/api/leads', (req, res) => {
    try {
        const leads = db.prepare(`SELECT * FROM leads ORDER BY created_at DESC LIMIT 50`).all()
        res.json(leads)
    } catch (err) { sendError(res, err.message) }
})

app.post('/api/leads', (req, res) => {
    try {
        const { source, contact_name, contact_handle, message, suburb, intent, priority } = req.body
        const result = db.prepare(`
      INSERT INTO leads (source, contact_name, contact_handle, message, suburb, intent, priority)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(source, contact_name, contact_handle, message, suburb, intent, priority || 'normal')
        res.json({ id: result.lastInsertRowid, success: true })
    } catch (err) { sendError(res, err.message) }
})

// ════════════════════════════════════════════════════════════
// ROUTES — CUSTOMERS
// ════════════════════════════════════════════════════════════
app.get('/api/clients', (req, res) => {
    try {
        const clients = db.prepare(`SELECT * FROM clients ORDER BY name ASC`).all()
        res.json(clients)
    } catch (err) { sendError(res, err.message) }
})

app.post('/api/clients', (req, res) => {
    try {
        const { name, phone, email, address, suburb, notes } = req.body
        const result = db.prepare(`
      INSERT INTO clients (name, phone, email, address, suburb, notes) VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, phone, email, address, suburb, notes)
        res.json({ id: result.lastInsertRowid, success: true })
    } catch (err) { sendError(res, err.message) }
})

// ════════════════════════════════════════════════════════════
// ROUTES — AGENT LOG (for dashboard feed)
// ════════════════════════════════════════════════════════════
app.get('/api/agent-log', (req, res) => {
    try {
        const logs = db.prepare(`SELECT * FROM agent_logs ORDER BY created_at DESC LIMIT 30`).all()
        res.json(logs)
    } catch (err) { sendError(res, err.message) }
})

// ════════════════════════════════════════════════════════════
// ROUTES — NATURAL LANGUAGE QUERY (basic intent matching)
// ════════════════════════════════════════════════════════════
app.post('/api/query', async (req, res) => {
    try {
        const { query } = req.body
        const q = query.toLowerCase()

        let result = {}
        if (q.includes('pending') && q.includes('quote')) {
            result = db.prepare(`SELECT COUNT(*) as count, COALESCE(SUM(quote_amount), 0) as total FROM jobs WHERE status = 'quoted'`).get()
            return res.json({ answer: `You have ${result.count} pending quotes totalling $${result.total.toFixed(2)}.` })
        }
        if (q.includes('overdue') || q.includes('invoice')) {
            result = db.prepare(`SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as total FROM invoices WHERE status = 'overdue'`).get()
            return res.json({ answer: `${result.count} overdue invoices totalling $${result.total.toFixed(2)}.` })
        }
        if (q.includes('job') || q.includes('week')) {
            result = db.prepare(`SELECT COUNT(*) as count FROM jobs WHERE scheduled_date > datetime('now', '-7 days')`).get()
            return res.json({ answer: `${result.count} jobs this week.` })
        }
        res.json({ answer: 'I found no exact match. Try asking about pending quotes, overdue invoices, or jobs this week.' })
    } catch (err) {
        res.json({ answer: 'Database not seeded yet. Add some data and try again!' })
    }
})

// ════════════════════════════════════════════════════════════
// WEBHOOKS — CUSTOMER SUCCESS (called by n8n review-request workflow)
// ════════════════════════════════════════════════════════════

// Jobs starting within the next 30 minutes (for "on my way" SMS)
app.get('/webhook/jobs/upcoming-30min', (req, res) => {
    try {
        const jobs = db.prepare(`
      SELECT j.*, c.name as client_name, c.phone as client_phone
      FROM jobs j LEFT JOIN clients c ON j.client_id = c.id
      WHERE j.status = 'booked'
      AND j.on_my_way_sent = 0
      AND j.scheduled_date BETWEEN datetime('now') AND datetime('now', '+35 minutes')
    `).all()
        res.json(jobs)
    } catch (err) { res.json([]) }
})

// Jobs completed in the last hour that haven't had a review request sent
app.get('/webhook/jobs/completed', (req, res) => {
    try {
        const jobs = db.prepare(`
      SELECT j.*, c.name as client_name, c.phone as client_phone
      FROM jobs j LEFT JOIN clients c ON j.client_id = c.id
      WHERE j.status = 'complete'
      AND j.review_sent = 0
      AND j.completed_at > datetime('now', '-1 hour')
    `).all()
        res.json(jobs)
    } catch (err) { res.json([]) }
})

// Mark review request as sent so we don't resend
app.post('/webhook/jobs/mark-review-sent', (req, res) => {
    try {
        const { job_id } = req.body
        db.prepare(`UPDATE jobs SET review_sent = 1 WHERE id = ?`).run(job_id)
        db.prepare(`INSERT INTO agent_logs (action, module, details, result) VALUES (?, ?, ?, ?)`).run(
            'review_requested', 'customer_success', JSON.stringify({ job_id }), 'success'
        )
        res.json({ success: true })
    } catch (err) { sendError(res, err.message) }
})

// Mark "on my way" sent for a job
app.post('/webhook/jobs/mark-onmyway-sent', (req, res) => {
    try {
        const { job_id } = req.body
        db.prepare(`UPDATE jobs SET on_my_way_sent = 1 WHERE id = ?`).run(job_id)
        db.prepare(`INSERT INTO agent_logs (action, module, details, result) VALUES (?, ?, ?, ?)`).run(
            'on_my_way_sent', 'customer_success', JSON.stringify({ job_id }), 'success'
        )
        res.json({ success: true })
    } catch (err) { sendError(res, err.message) }
})

// ────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', agent: 'Sparky Trade-Ops', time: new Date().toISOString() }))

app.listen(PORT, () => {
    console.log(`\n⚡ Trade-Ops API running on http://localhost:${PORT}`)
    console.log(`   Health check: http://localhost:${PORT}/health\n`)
})
