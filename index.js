const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// koneksi ke PostgreSQL
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'task_manager',
    password: 'projectgod',
    port: 5432,
});

// test route
app.get('/', (req, res) => {
    res.send('API berhasil dijalankan');
});

// ambil semua task
app.get('/tasks', async (req, res) => {
    const result = await pool.query('SELECT * FROM tasks ORDER BY id DESC');
    res.json(result.rows);


});

// tambah task
app.post('/tasks', async (req, res) => {
    const { title, description, due_date, due_time } = req.body;

    const result = await pool.query(
        'INSERT INTO tasks (title, description, due_date, due_time) VALUES ($1, $2, $3, $4) RETURNING *',
        [title, description, due_date, due_time]
    );

    // VALIDASI
    if (!title || !due_date || !due_time) {
        return res.status(400).json({
            error: 'title, due_date, dan due_time wajib diisi'
        });
    }

    try {
        const result = await pool.query(
            'INSERT INTO tasks (title, description, due_date, due_time) VALUES ($1, $2, $3, $4) RETURNING *',
            [title, description, due_date, due_time]
        );

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }

    res.json(result.rows[0]);
});

//edit task
app.put('/tasks/:id', async (req, res) => {
    const { id } = req.params;
    const { title, description, due_date, due_time } = req.body;

    const result = await pool.query(
        `UPDATE tasks 
     SET title = $1, description = $2, due_date = $3, due_time = $4
     WHERE id = $5 RETURNING *`,
        [title, description, due_date, due_time, id]
    );

    res.json(result.rows[0]);
});

//hapus task
app.delete('/tasks/:id', async (req, res) => {
    const { id } = req.params;

    await pool.query('DELETE FROM tasks WHERE id = $1', [id]);

    res.json({ message: 'Task deleted' });
});

app.patch('/tasks/:id/done', async (req, res) => {
    const { id } = req.params;

    const result = await pool.query(
        'UPDATE tasks SET is_done = TRUE WHERE id = $1 RETURNING *',
        [id]
    );

    res.json(result.rows[0]);
});

// jalankan server
app.listen(3000, () => {
    console.log('Server jalan di http://localhost:3000');
});