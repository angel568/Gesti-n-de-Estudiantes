const assert = require('assert');
const { crearDriver, captura, login, resetDB, By, until } = require('../helpers');

describe('HU-04 – Actualizar estudiante', function () {
  let driver;

  before(async function () { await resetDB(); });

  beforeEach(async function () {
    driver = await crearDriver();
    await login(driver);
  });

  afterEach(async function () {
    const estado = this.currentTest.state === 'failed' ? 'FALLO' : 'OK';
    await captura(driver, `HU04_${this.currentTest.title.replace(/\s+/g, '_')}_${estado}`);
    await driver.quit();
  });

  // ✅ CAMINO FELIZ
  it('CP-04-01: Editar estudiante con datos válidos guarda correctamente', async function () {
    await driver.findElement(By.id('btn-editar-1')).click();
    await driver.wait(until.urlContains('/editar/1'), 5000);

    const campoNombre = await driver.findElement(By.id('nombre'));
    await campoNombre.clear();
    await campoNombre.sendKeys('Ana García Actualizada');

    const campoNota = await driver.findElement(By.id('nota'));
    await campoNota.clear();
    await campoNota.sendKeys('9.0');

    await driver.findElement(By.id('btn-guardar')).click();

    // Esperar redirección y luego el mensaje
    await driver.wait(until.urlContains('/estudiantes'), 5000);
    await driver.wait(until.elementLocated(By.id('success-message')), 5000);
    await driver.wait(until.elementIsVisible(driver.findElement(By.id('success-message'))), 5000);

    const mensaje = await driver.findElement(By.id('success-message')).getText();
    assert.ok(mensaje.includes('actualizado'), 'Debería mostrar confirmación de actualización');

    const tabla = await driver.findElement(By.id('tabla-estudiantes')).getText();
    assert.ok(tabla.includes('Ana García Actualizada'), 'El nombre actualizado debe aparecer');
  });

  // ❌ PRUEBA NEGATIVA
  it('CP-04-02: Editar estudiante dejando nombre vacío muestra error', async function () {
    await driver.findElement(By.id('btn-editar-1')).click();
    await driver.wait(until.urlContains('/editar/'), 5000);

    const campoNombre = await driver.findElement(By.id('nombre'));
    await campoNombre.clear();

    await driver.findElement(By.id('btn-guardar')).click();

    await driver.wait(until.elementLocated(By.id('form-error')), 5000);
    const error = await driver.findElement(By.id('form-error')).getText();
    assert.ok(error.length > 0, 'Debería mostrar mensaje de error por campo vacío');
  });

  // ⚠️ PRUEBA DE LÍMITES
  it('CP-04-03: Editar con nota en valor límite exacto (10) lo acepta', async function () {
    await driver.findElement(By.id('btn-editar-2')).click();
    await driver.wait(until.urlContains('/editar/2'), 5000);

    const campoNota = await driver.findElement(By.id('nota'));
    await campoNota.clear();
    await campoNota.sendKeys('10');

    await driver.findElement(By.id('btn-guardar')).click();

    // Esperar redirección y luego el mensaje
    await driver.wait(until.urlContains('/estudiantes'), 5000);
    await driver.wait(until.elementLocated(By.id('success-message')), 5000);
    await driver.wait(until.elementIsVisible(driver.findElement(By.id('success-message'))), 5000);

    const mensaje = await driver.findElement(By.id('success-message')).getText();
    assert.ok(mensaje.includes('actualizado'), 'La nota 10 debe ser aceptada');
  });
});