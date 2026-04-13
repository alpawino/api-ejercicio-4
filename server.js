const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = 3000;

app.use(express.json());

// Crear/Conectar a la base de datos SQLite
const db = new sqlite3.Database('./mi_base_de_datos.db', (err) => {
    if (err) {
        console.error("Error al conectar con la base de datos:", err.message);
    } else {
        console.log("Conectado a la base de datos SQLite.");
        db.run(`CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            rol TEXT NOT NULL
        )`);
    }
});

// Endpoint GET: Leer usuarios
app.get('/usuarios', (req, res) => {
    db.all("SELECT * FROM usuarios", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Endpoint POST: Crear usuario
app.post('/usuarios', (req, res) => {
    const { nombre, rol } = req.body;
    if (!nombre || !rol) return res.status(400).json({ error: "Falta nombre o rol" });

    const query = `INSERT INTO usuarios (nombre, rol) VALUES (?, ?)`;
    db.run(query, [nombre, rol], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, nombre, rol });
    });
});

app.listen(PORT, () => {
    console.log(`API corriendo en el puerto ${PORT}`);
});