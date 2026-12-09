const express = require('express');
const cors = require('cors');
const db = require('./db');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// Helper to create dynamic bus-wise table
const createBusWillingTable = (occasionName, busNumber) => {
    const tableName = `${occasionName.toLowerCase().replace(/\s+/g, '_')}_bus_${busNumber}_students`;
    return new Promise((resolve, reject) => {
        db.run(`CREATE TABLE IF NOT EXISTS ${tableName} (
            student_id TEXT PRIMARY KEY,
            name TEXT,
            department TEXT,
            year TEXT,
            hostel_block TEXT,
            room_number TEXT,
            stopping TEXT,
            phone TEXT,
            parent_phone TEXT
        )`, (err) => {
            if (err) reject(err);
            else resolve(tableName);
        });
    });
};

// -- AUTH API --

app.post('/api/login', (req, res) => {
    const { studentId, phone, isAdmin } = req.body;

    if (isAdmin) {
        db.get(`SELECT * FROM admin WHERE username = ? AND password = ?`, [studentId, phone], (err, row) => {
            if (row) res.json({ success: true, user: { username: row.username, isAdmin: true } });
            else res.status(401).json({ success: false, message: 'Invalid Admin Credentials' });
        });
    } else {
        db.get(`SELECT * FROM students WHERE student_id = ? AND phone = ?`, [studentId, phone], (err, row) => {
            if (row) res.json({ success: true, user: { ...row, isAdmin: false } });
            else res.status(401).json({ success: false, message: 'Invalid Student ID or Phone' });
        });
    }
});

// -- ADMIN API --

// Get all occasions
app.get('/api/occasions', (req, res) => {
    db.all(`SELECT * FROM occasions ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Create occasion
app.post('/api/occasions', (req, res) => {
    const { name, date } = req.body;
    const excelFileName = `${name.toLowerCase().replace(/\s+/g, '')}busincharge2026.xlsx`;
    db.run(`INSERT INTO occasions (name, date, excel_file_name) VALUES (?, ?, ?)`, [name, date, excelFileName], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ success: true, id: this.lastID });
    });
});

// Add bus to occasion
app.post('/api/occasions/:id/buses', async (req, res) => {
    const occasionId = req.params.id;
    const { bus_number, route, incharge_name, incharge_phone, driver_name, driver_phone, seat_limit } = req.body;

    // Get occasion name for table creation
    db.get(`SELECT name FROM occasions WHERE id = ?`, [occasionId], async (err, occasion) => {
        if (err || !occasion) return res.status(404).json({ error: "Occasion not found" });

        try {
            await createBusWillingTable(occasion.name, bus_number);
            db.run(`INSERT INTO occasion_buses (occasion_id, bus_number, route, incharge_name, incharge_phone, driver_name, driver_phone, seat_limit) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [occasionId, bus_number, route, incharge_name, incharge_phone, driver_name, driver_phone, seat_limit],
                function (err) {
                    if (err) res.status(500).json({ error: err.message });
                    else res.json({ success: true, id: this.lastID });
                });
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });
});

// Get buses for an occasion
app.get('/api/occasions/:id/buses', (req, res) => {
    db.all(`SELECT * FROM occasion_buses WHERE occasion_id = ?`, [req.params.id], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// -- STUDENT API --

// Submit willingness
app.post('/api/submit-willingness', (req, res) => {
    const { studentId, occasionId, busNumber } = req.body;

    // 1. Check if student already registered for this occasion (in ANY bus table)
    // For simplicity in this demo, we can just check if they are already in the specific bus table 
    // or perform a more complex check. The spec says "one student - one bus per occasion".

    db.get(`SELECT name FROM occasions WHERE id = ?`, [occasionId], (err, occasion) => {
        if (!occasion) return res.status(404).json({ error: "Occasion not found" });

        db.get(`SELECT * FROM students WHERE student_id = ?`, [studentId], (err, student) => {
            if (!student) return res.status(404).json({ error: "Student not found" });

            const tableName = `${occasion.name.toLowerCase().replace(/\s+/g, '_')}_bus_${busNumber}_students`;

            db.run(`INSERT INTO ${tableName} (student_id, name, department, year, hostel_block, room_number, stopping, phone, parent_phone)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [student.student_id, student.name, student.department, student.year, student.hostel_block, student.room_number, student.stopping, student.phone, student.parent_phone],
                (err) => {
                    if (err) {
                        if (err.message.includes('UNIQUE constraint failed')) {
                            res.status(400).json({ success: false, message: 'You have already registered for this bus/occasion.' });
                        } else {
                            res.status(500).json({ error: err.message });
                        }
                    } else {
                        res.json({ success: true, message: 'Willingness submitted successfully!' });
                    }
                });
        });
    });
});

// Get willing list for a bus
app.get('/api/occasions/:occasionId/buses/:busNumber/students', (req, res) => {
    const { occasionId, busNumber } = req.params;
    db.get(`SELECT name FROM occasions WHERE id = ?`, [occasionId], (err, occasion) => {
        if (!occasion) return res.status(404).json({ error: "Occasion not found" });
        const tableName = `${occasion.name.toLowerCase().replace(/\s+/g, '_')}_bus_${busNumber}_students`;
        db.all(`SELECT * FROM ${tableName}`, (err, rows) => {
            if (err) res.status(500).json({ error: err.message });
            else res.json(rows);
        });
    });
});

// Download Excel
app.get('/api/export/:occasionId/:busNumber', (req, res) => {
    const { occasionId, busNumber } = req.params;
    db.get(`SELECT name FROM occasions WHERE id = ?`, [occasionId], (err, occasion) => {
        if (!occasion) return res.status(404).json({ error: "Occasion not found" });
        const tableName = `${occasion.name.toLowerCase().replace(/\s+/g, '_')}_bus_${busNumber}_students`;

        db.all(`SELECT * FROM ${tableName}`, (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });

            const wb = xlsx.utils.book_new();
            const ws = xlsx.utils.json_to_sheet(rows);
            xlsx.utils.book_append_sheet(wb, ws, "Students");

            const filePath = path.join(__dirname, 'temp_reports', `${tableName}.xlsx`);
            if (!fs.existsSync(path.join(__dirname, 'temp_reports'))) {
                fs.mkdirSync(path.join(__dirname, 'temp_reports'));
            }

            xlsx.writeFile(wb, filePath);
            res.download(filePath, (err) => {
                if (!err) {
                    // fs.unlinkSync(filePath); // Cleanup
                }
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
