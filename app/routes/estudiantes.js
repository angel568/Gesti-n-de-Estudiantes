const express = require('express');
const router = express.Router();
const pool = require('../db');

// READ - listar todos
router.get('/', async (req, res) => {
  try {
    const busqueda = req.query.busqueda || '';
    let rows;
    if (busqueda) {
      [rows] = await pool.query(
        'SELECT * FROM estudiantes WHERE nombre LIKE ? OR email LIKE ? ORDER BY id',
        [`%${busqueda}%`, `%${busqueda}%`]
      );
    } else {
      [rows] = await pool.query('SELECT * FROM estudiantes ORDER BY id');
    }
    res.render('estudiantes/index', {
      estudiantes: rows,
      busqueda,
      user: req.session.user,
      mensaje: req.query.mensaje || null
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al obtener estudiantes.');
  }
});

// CREATE - form
router.get('/nuevo', (req, res) => {
  res.render('estudiantes/form', {
    estudiante: null,
    error: null,
    user: req.session.user
  });
});

// CREATE - guardar
router.post('/nuevo', async (req, res) => {
  const { nombre, email, carrera, nota } = req.body;

  if (!nombre || !email || !carrera || nota === '') {
    return res.render('estudiantes/form', {
      estudiante: null,
      error: 'Todos los campos son obligatorios.',
      user: req.session.user
    });
  }

  const notaNum = parseFloat(nota);
  if (isNaN(notaNum) || notaNum < 0 || notaNum > 10) {
    return res.render('estudiantes/form', {
      estudiante: null,
      error: 'La nota debe ser un número entre 0 y 10.',
      user: req.session.user
    });
  }

  if (nombre.length > 100) {
    return res.render('estudiantes/form', {
      estudiante: null,
      error: 'El nombre no puede superar los 100 caracteres.',
      user: req.session.user
    });
  }

  try {
    await pool.query(
      'INSERT INTO estudiantes (nombre, email, carrera, nota) VALUES (?, ?, ?, ?)',
      [nombre, email, carrera, notaNum]
    );
    res.redirect('/estudiantes?mensaje=Estudiante+creado+correctamente');
  } catch (err) {
    console.error(err);
    res.render('estudiantes/form', {
      estudiante: null,
      error: 'Error al guardar en la base de datos.',
      user: req.session.user
    });
  }
});

// UPDATE - form
router.get('/editar/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM estudiantes WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.redirect('/estudiantes');
    res.render('estudiantes/form', {
      estudiante: rows[0],
      error: null,
      user: req.session.user
    });
  } catch (err) {
    res.redirect('/estudiantes');
  }
});

// UPDATE - guardar
router.post('/editar/:id', async (req, res) => {
  const { nombre, email, carrera, nota } = req.body;
  const id = req.params.id;

  if (!nombre || !email || !carrera || nota === '') {
    const [rows] = await pool.query('SELECT * FROM estudiantes WHERE id = ?', [id]);
    return res.render('estudiantes/form', {
      estudiante: rows[0] || null,
      error: 'Todos los campos son obligatorios.',
      user: req.session.user
    });
  }

  const notaNum = parseFloat(nota);
  if (isNaN(notaNum) || notaNum < 0 || notaNum > 10) {
    const [rows] = await pool.query('SELECT * FROM estudiantes WHERE id = ?', [id]);
    return res.render('estudiantes/form', {
      estudiante: rows[0] || null,
      error: 'La nota debe ser un número entre 0 y 10.',
      user: req.session.user
    });
  }

  try {
    await pool.query(
      'UPDATE estudiantes SET nombre=?, email=?, carrera=?, nota=? WHERE id=?',
      [nombre, email, carrera, notaNum, id]
    );
    res.redirect('/estudiantes?mensaje=Estudiante+actualizado+correctamente');
  } catch (err) {
    console.error(err);
    res.redirect('/estudiantes');
  }
});

// DELETE
router.post('/eliminar/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM estudiantes WHERE id = ?', [req.params.id]);
    res.redirect('/estudiantes?mensaje=Estudiante+eliminado+correctamente');
  } catch (err) {
    console.error(err);
    res.redirect('/estudiantes');
  }
});

module.exports = router;
