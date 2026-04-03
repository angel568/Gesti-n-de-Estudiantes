const assert = require('assert');
const { crearDriver, captura, login, resetDB, By, until } = require('../helpers');

describe('HU-02 – Crear estudiante', function () {
  let driver;

  before(async function () { await resetDB(); });

  beforeEach(async function () {
    driver = await crearDriver();
    await login(driver);
  });

  afterEach(async function () {
    const estado = this.currentTest.state === 'failed' ? 'FALLO' : 'OK';
    await captura(driver, `HU02_${this.currentTest.title.replace(/\s+/g, '_')}_${estado}`);
    await driver.quit();
  });

  // ✅ CAMINO FELIZ
  it('CP-02-01: Crear estudiante con datos válidos', async function () {
    await driver.findElement(By.id('btn-nuevo')).click();
    await driver.wait(until.urlContains('/nuevo'), 5000);
    await driver.findElement(By.id('nombre')).sendKeys('Carlos Prueba');
    await driver.findElement(By.id('email')).sendKeys('carlos@test.com');
    await driver.findElement(By.css('#carrera option[value="Ingeniería"]')).click();
    await driver.findElement(By.id('nota')).sendKeys('8.5');
    await driver.findElement(By.id('btn-guardar')).click();
    await driver.wait(until.urlContains('/estudiantes'), 5000);
    await driver.wait(until.elementLocated(By.id('success-message')), 5000);
    const mensaje = await driver.findElement(By.id('success-message')).getText();
    assert.ok(mensaje.includes('creado'), 'Debería mostrar mensaje de éxito');
    const tabla = await driver.findElement(By.id('tabla-estudiantes')).getText();
    assert.ok(tabla.includes('Carlos Prueba'), 'El estudiante debe aparecer en la tabla');
  });

  // ❌ PRUEBA NEGATIVA
  it('CP-02-02: No crear estudiante con campo nombre vacío', async function () {
    await driver.findElement(By.id('btn-nuevo')).click();
    await driver.wait(until.urlContains('/nuevo'), 5000);
    await driver.findElement(By.id('email')).sendKeys('sin@nombre.com');
    await driver.findElement(By.css('#carrera option[value="Sistemas"]')).click();
    await driver.findElement(By.id('nota')).sendKeys('7.0');
    await driver.findElement(By.id('btn-guardar')).click();
    await driver.wait(until.elementLocated(By.id('form-error')), 5000);
    const error = await driver.findElement(By.id('form-error')).getText();
    assert.ok(error.length > 0, 'Debería mostrar error por campo vacío');
  });

  // ⚠️ PRUEBA DE LÍMITES
  it('CP-02-03: No crear estudiante con nota fuera del rango (> 10)', async function () {
    await driver.findElement(By.id('btn-nuevo')).click();
    await driver.wait(until.urlContains('/nuevo'), 5000);
    await driver.findElement(By.id('nombre')).sendKeys('Límite Test');
    await driver.findElement(By.id('email')).sendKeys('limite@test.com');
    await driver.findElement(By.css('#carrera option[value="Medicina"]')).click();

    // Forzar valor 11 saltando la validación HTML5 del input type="number" max="10"
    await driver.executeScript(`
      const input = document.getElementById('nota');
      input.removeAttribute('max');
      input.value = '11';
    `);

    await driver.findElement(By.id('btn-guardar')).click();
    await driver.wait(until.elementLocated(By.id('form-error')), 5000);
    const error = await driver.findElement(By.id('form-error')).getText();
    assert.ok(error.toLowerCase().includes('nota'), 'Debería mostrar error de rango de nota');
  });
});