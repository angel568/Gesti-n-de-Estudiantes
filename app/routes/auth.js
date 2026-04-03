const express = require('express');
const router = express.Router();

// Credenciales hardcodeadas para la demo
const USERS = [
  { username: 'admin', password: 'Admin1234!', nombre: 'Administrador' }
];

router.get('/login', (req, res) => {
  if (req.session && req.session.user) return res.redirect('/estudiantes');
  res.render('login', { error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Validación de campos vacíos
  if (!username || !password) {
    return res.render('login', { error: 'Usuario y contraseña son requeridos.' });
  }

  const user = USERS.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.render('login', { error: 'Usuario o contraseña incorrectos.' });
  }

  req.session.user = user;
  res.redirect('/estudiantes');
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

module.exports = router;
