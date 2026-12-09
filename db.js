const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // 7.1 Student Table
    db.run(`CREATE TABLE IF NOT EXISTS students (
        student_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        department TEXT,
        year TEXT,
        hostel_block TEXT,
        room_number TEXT,
        place TEXT,
        stopping TEXT,
        phone TEXT,
        parent_phone TEXT
    )`);

    // 7.2 Bus Master Table (General bus info)
    db.run(`CREATE TABLE IF NOT EXISTS bus_master (
        bus_number TEXT PRIMARY KEY,
        route TEXT NOT NULL
    )`);

    // 7.3 Occasion Table
    db.run(`CREATE TABLE IF NOT EXISTS occasions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        date TEXT NOT NULL,
        excel_file_name TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 7.4 Occasion Bus Details Table (Specific buses for an occasion)
    db.run(`CREATE TABLE IF NOT EXISTS occasion_buses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        occasion_id INTEGER,
        bus_number TEXT,
        route TEXT,
        incharge_name TEXT,
        incharge_phone TEXT,
        driver_name TEXT,
        driver_phone TEXT,
        seat_limit INTEGER,
        FOREIGN KEY(occasion_id) REFERENCES occasions(id)
    )`);

    // Admin Table (Simple)
    db.run(`CREATE TABLE IF NOT EXISTS admin (
        username TEXT PRIMARY KEY,
        password TEXT NOT NULL
    )`);

    // Seed Admin
    db.run(`INSERT OR IGNORE INTO admin (username, password) VALUES ('admin', 'admin123')`);

    // Seed Sample Students
    const sampleStudents = [
        ['2024CS01', 'Rahul Kumar', 'CSE', 'III', 'Block A', '101', 'Chennai', 'Guindy', '9876543210', '9876543211'],
        ['2024CS02', 'Priya Dharshini', 'IT', 'II', 'Block B', '202', 'Madurai', 'Mattuthavani', '9876543212', '9876543213'],
        ['2024EC01', 'Santhosh S', 'ECE', 'IV', 'Block A', '305', 'Trichy', 'Chatram', '9876543214', '9876543215'],
        ['2024ME01', 'Anitha R', 'MECH', 'I', 'Block C', '110', 'Salem', 'New Bus Stand', '9876543216', '9876543217'],
        ['2024CS05', 'Karthik Raja', 'CSE', 'III', 'Block A', '102', 'Chennai', 'Tambaram', '9876543218', '9876543219']
    ];

    const stmt = db.prepare(`INSERT OR IGNORE INTO students VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    sampleStudents.forEach(s => stmt.run(s));
    stmt.finalize();

    console.log('Database initialized and seeded.');
});

module.exports = db;
