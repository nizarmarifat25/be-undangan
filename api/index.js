const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    require: true,
  },
});

app.get('/api/ucapan', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM ucapan ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal mengambil data ucapan' });
  }
});

app.post('/api/ucapan', async (req, res) => {
  const { nama, kehadiran, pesan } = req.body;

  if (!nama || !kehadiran || !pesan) {
    return res.status(400).json({ error: 'Semua field harus diisi' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO ucapan (nama, kehadiran, pesan) VALUES ($1, $2, $3) RETURNING *',
      [nama, kehadiran, pesan]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal menyimpan ucapan' });
  }
});

// Wajib untuk Vercel Serverless
module.exports = app;