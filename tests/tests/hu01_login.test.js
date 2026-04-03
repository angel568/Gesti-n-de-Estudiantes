const assert = require('assert');
const { crearDriver, captura, resetDB, BASE_URL, By, until } = require('../helpers');

describe('HU-01 – Inicio de sesión', function () {
  let driver;

  before(async function () { await resetDB(); });

  beforeEach(async function () { driver = await crearDriver(); });

  afterEach(async function () {
    const estado = this.currentTest.state === 'failed' ? 'FALLO' : 'OK';
    await captura(driver, `HU01_${this.currentTest.title.replace(/\s+/g, '_')}_${estado}`);
    await driver.quit();
  });

  // ✅ CAMINO FELIZ
  it('CP-01-01: Login exitoso con credenciales correctas', async function () {
    await driver.get(`${BASE_URL}/login`);
    await driver.findElement(By.id('username')).sendKeys('admin');
    await driver.findElement(By.id('password')).sendKeys('Admin1234!');
    await driver.findElement(By.id('btn-login')).click();
    await driver.wait(until.urlContains('/estudiantes'), 5000);
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('/estudiantes'), 'Debería redirigir al listado');
  });

  // ❌ PRUEBA NEGATIVA
  it('CP-01-02: Login fallido con contraseña incorrecta', async function () {
    await driver.get(`${BASE_URL}/login`);
    await driver.findElement(By.id('username')).sendKeys('admin');
    await driver.findElement(By.id('password')).sendKeys('wrongpass');
    await driver.findElement(By.id('btn-login')).click();
    await driver.wait(until.elementLocated(By.id('error-message')), 5000);
    const error = await driver.findElement(By.id('error-message')).getText();
    assert.ok(error.length > 0, 'Debería mostrar mensaje de error');
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('/login'), 'Debe permanecer en login');
  });

  // ⚠️ PRUEBA DE LÍMITES
  it('CP-01-03: Login con campos vacíos muestra error', async function () {
    await driver.get(`${BASE_URL}/login`);
    await driver.findElement(By.id('btn-login')).click();
    await driver.wait(until.elementLocated(By.id('error-message')), 5000);
    const error = await driver.findElement(By.id('error-message')).getText();
    assert.ok(error.length > 0, 'Debería mostrar error por campos vacíos');
  });
});
