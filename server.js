const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'super_secret_doctor_search_key_2026'; // In production, use env variables

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Initialize Database connection
const db = new sqlite3.Database('./docsearch.db', (err) => {
    if (err) {
        console.error('Error opening database: ', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeDatabase();
    }
});

// Initialize database schema and data
function initializeDatabase() {
    // Doctors Table
    db.run(`CREATE TABLE IF NOT EXISTS doctors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        specialty TEXT NOT NULL,
        experience_years INTEGER NOT NULL,
        hospital TEXT NOT NULL
    )`);

    // Users Table for Auth
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )`);

    // Appointments Table
    db.run(`CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        doctor_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(doctor_id) REFERENCES doctors(id)
    )`);

    // Check if doctor data already exists to avoid duplicate inserts on restarts
    db.get('SELECT COUNT(*) as count FROM doctors', (err, row) => {
        if (row && row.count === 0) {
            const dummyData = [
                ['Dr. Sarah Jenkins', 'Cardiologist', 12, 'City Heart Center'],
                ['Dr. Michael Chen', 'Neurologist', 8, 'Metro General Hospital'],
                ['Dr. Emily Davis', 'Pediatrician', 15, "Children's Healthcare"],
                ['Dr. Robert Wilson', 'Orthopedist', 20, 'Spine & Joint Institute'],
                ['Dr. Amanda Torres', 'Cardiologist', 5, 'Westside Clinic'],
                ['Dr. James Smith', 'Dermatologist', 10, 'Skin Care Center'],
                ['Dr. William Brown', 'Neurologist', 14, 'Downtown Medical Center'],
                ['Dr. Olivia Garcia', 'Pediatrician', 6, 'Sunrise Pediatrics']
            ];

            const stmt = db.prepare('INSERT INTO doctors (name, specialty, experience_years, hospital) VALUES (?, ?, ?, ?)');
            dummyData.forEach(doc => {
                stmt.run(doc, err => {
                    if (err) console.error('Error inserting test data', err);
                });
            });
            stmt.finalize();
            console.log('Database seeded with fallback dummy data.');
        }
    });
}

// Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token.' });
        req.user = user;
        next();
    });
};

/* =========================================
   ROUTES
========================================= */

// 1. Search API Endpoint
app.get('/api/doctors', (req, res) => {
    const search = req.query.search || '';
    
    if (search.trim() !== '') {
        const query = `SELECT * FROM doctors WHERE name LIKE ? OR specialty LIKE ?`;
        const param = `%${search}%`;

        db.all(query, [param, param], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    } else {
        db.all('SELECT * FROM doctors', [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    }
});

// 2. Auth: Register
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required.' });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword], function(err) {
            if (err) {
                if (err.message.includes('UNIQUE')) {
                    return res.status(400).json({ error: 'Email already exists.' });
                }
                return res.status(500).json({ error: err.message });
            }
            
            // Generate token for auto-login after register
            const token = jwt.sign({ id: this.lastID, name: name }, JWT_SECRET, { expiresIn: '2h' });
            res.status(201).json({ message: 'User registered successfully!', token, user: { id: this.lastID, name } });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

// 3. Auth: Login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid email or password.' });

        const token = jwt.sign({ id: user.id, name: user.name }, JWT_SECRET, { expiresIn: '2h' });
        res.json({ message: 'Login successful!', token, user: { id: user.id, name: user.name } });
    });
});

// 4. Appointments: Book
app.post('/api/appointments', authenticateToken, (req, res) => {
    const { doctor_id, date, time } = req.body;
    if (!doctor_id || !date || !time) return res.status(400).json({ error: 'Missing appointment details.' });

    db.run('INSERT INTO appointments (user_id, doctor_id, date, time) VALUES (?, ?, ?, ?)', 
        [req.user.id, doctor_id, date, time], 
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: 'Appointment booked successfully!', appointment_id: this.lastID });
    });
});

// 5. Appointments: Get My Appointments
app.get('/api/appointments', authenticateToken, (req, res) => {
    const query = `
        SELECT a.id, a.date, a.time, d.name as doctor_name, d.specialty
        FROM appointments a
        JOIN doctors d ON a.doctor_id = d.id
        WHERE a.user_id = ?
        ORDER BY a.date ASC, a.time ASC
    `;
    
    db.all(query, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});


// Start the server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log(`Frontend available at http://localhost:${PORT}/index.html`);
});
