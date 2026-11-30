const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: false }
});

// Otomatis membuat tabel mahasiswa jika belum ada
async function initDB() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS mahasiswa (
                nim VARCHAR(20) PRIMARY KEY,
                nama VARCHAR(100) NOT NULL,
                semester INT NOT NULL,
                program_studi VARCHAR(100) NOT NULL,
                gmail VARCHAR(100) NOT NULL
            )
        `);
        console.log('Tabel mahasiswa siap digunakan');
    } catch (err) {
        console.error('Gagal inisialisasi tabel:', err.message);
    }
}
initDB();

// READ
app.get('/api/mahasiswa', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM mahasiswa ORDER BY nim ASC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// CREATE
app.post('/api/mahasiswa', async (req, res) => {
    const { nim, nama, semester, program_studi, gmail } = req.body;
    try {
        await pool.query(
            'INSERT INTO mahasiswa (nim, nama, semester, program_studi, gmail) VALUES (?, ?, ?, ?, ?)',
            [nim, nama, semester, program_studi, gmail]
        );
        res.status(201).json({ message: 'Data berhasil ditambahkan' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE
app.put('/api/mahasiswa/:nim', async (req, res) => {
    const { nim } = req.params;
    const { nama, semester, program_studi, gmail } = req.body;
    try {
        await pool.query(
            'UPDATE mahasiswa SET nama = ?, semester = ?, program_studi = ?, gmail = ? WHERE nim = ?',
            [nama, semester, program_studi, gmail, nim]
        );
        res.json({ message: 'Data berhasil diperbarui' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE
app.delete('/api/mahasiswa/:nim', async (req, res) => {
    const { nim } = req.params;
    try {
        await pool.query('DELETE FROM mahasiswa WHERE nim = ?', [nim]);
        res.json({ message: 'Data berhasil dihapus' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));
