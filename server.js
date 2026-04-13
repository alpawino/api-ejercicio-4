const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = 3000;

app.use(express.json());

// Conexión a la DB
const db = new sqlite3.Database('./mi_base_de_datos.db', (err) => {
    if (err) console.error(err.message);
    else {
        db.run(`CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            rol TEXT NOT NULL
        )`);
    }
});

// 1. GET - Leer todos
app.get('/usuarios', (req, res) => {
    db.all("SELECT * FROM usuarios", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// 2. POST - Crear uno nuevo
app.post('/usuarios', (req, res) => {
    const { nombre, rol } = req.body;
    db.run(`INSERT INTO usuarios (nombre, rol) VALUES (?, ?)`, [nombre, rol], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, nombre, rol });
    });
});

// 3. PUT - Actualizar un usuario existente
// Se usa :id para recibir el número de usuario en la URL (ej: /usuarios/1)
app.put('/usuarios/:id', (req, res) => {
    const { nombre, rol } = req.body;
    const { id } = req.params;

    db.run(`UPDATE usuarios SET nombre = ?, rol = ? WHERE id = ?`, [nombre, rol, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ message: "Usuario no encontrado" });
        res.json({ message: "Usuario actualizado correctamente", id, nombre, rol });
    });
});

// 4. DELETE - Borrar un usuario
app.delete('/usuarios/:id', (req, res) => {
    const { id } = req.params;

    db.run(`DELETE FROM usuarios WHERE id = ?`, id, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ message: "Usuario no encontrado" });
        res.json({ message: "Usuario eliminado correctamente" });
    });
});

app.listen(PORT, () => {
    console.log(`API completa corriendo en el puerto ${PORT}`);
});