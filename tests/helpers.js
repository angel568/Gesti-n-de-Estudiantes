const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const SCREENSHOT_DIR = path.join(__dirname, 'reports', 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function crearDriver() {
  const options = new chrome.Options();
  // Headless nuevo (más estable para capturas)
  options.addArguments('--headless=new');
  options.addArguments('--no-sandbox');
  options.addArguments('--disable-dev-shm-usage');
  options.addArguments('--disable-gpu');
  options.addArguments('--window-size=1366,768');
  options.addArguments('--force-device-scale-factor=1');

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();

  // Forzar tamaño de ventana explícito
  await driver.manage().window().setRect({ width: 1366, height: 768 });

  return driver;
}

async function captura(driver, nombre) {
  try {
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const nombreArchivo = `${nombre}_${ts}.png`;
    const rutaCompleta = path.join(SCREENSHOT_DIR, nombreArchivo);

    // takeScreenshot() devuelve base64 — escribir como Buffer binario
    const base64 = await driver.takeScreenshot();
    const buffer = Buffer.from(base64, 'base64');
    fs.writeFileSync(rutaCompleta, buffer);

    console.log(`  📸 Captura guardada: screenshots/${nombreArchivo}`);
    return rutaCompleta;
  } catch (err) {
    console.error(`  ⚠️  Error al tomar captura: ${err.message}`);
  }
}

async function login(driver, user = 'admin', pass = 'Admin1234!') {
  await driver.get(`${BASE_URL}/login`);
  await driver.findElement(By.id('username')).sendKeys(user);
  await driver.findElement(By.id('password')).sendKeys(pass);
  await driver.findElement(By.id('btn-login')).click();
  await driver.wait(until.urlContains('/estudiantes'), 5000);
}

async function resetDB() {
  const mysql = require('mysql2/promise');
  require('dotenv').config({ path: path.join(__dirname, '../app/.env') });

  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'gestion_estudiantes',
  });

  await conn.query('DELETE FROM estudiantes');
  await conn.query('ALTER TABLE estudiantes AUTO_INCREMENT = 1');
  await conn.query(`
    INSERT INTO estudiantes (nombre, email, carrera, nota) VALUES
    ('Ana García',  'ana@test.com',   'Ingeniería', 8.50),
    ('Luis Pérez',  'luis@test.com',  'Sistemas',   7.00),
    ('María López', 'maria@test.com', 'Medicina',   9.20)
  `);
  await conn.end();
}

module.exports = { crearDriver, captura, login, resetDB, BASE_URL, By, until };
