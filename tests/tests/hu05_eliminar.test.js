const assert = require('assert');
const { crearDriver, captura, login, resetDB, By, until } = require('../helpers');

describe('HU-05 – Eliminar estudiante', function () {
  let driver;

  beforeEach(async function () {
    await resetDB(); // Reset antes de CADA test para garantizar que id=3 siempre exista
    driver = await crearDriver();
    await login(driver);
  });

  afterEach(async function () {
    const estado = this.currentTest.state === 'failed' ? 'FALLO' : 'OK';
    await captura(driver, `HU05_${this.currentTest.title.replace(/\s+/g, '_')}_${estado}`);
    await driver.quit();
  });

  // ✅ CAMINO FELIZ
  it('CP-05-01: Eliminar estudiante existente lo quita de la tabla', async function () {
    await driver.executeScript(`window.confirm = () => true;`);
    await driver.findElement(By.id('btn-eliminar-3')).click();
    await driver.wait(until.urlContains('/estudiantes'), 5000);
    await driver.wait(until.elementLocated(By.id('success-message')), 5000);
    const mensaje = await driver.findElement(By.id('success-message')).getText();
    assert.ok(mensaje.includes('eliminado'), 'Debería mostrar mensaje de eliminación exitosa');
    const cuerpo = await driver.findElement(By.css('body')).getText();
    assert.ok(!cuerpo.includes('María López'), 'El estudiante eliminado no debe aparecer');
  });

  // ❌ PRUEBA NEGATIVA (cancelar eliminación)
  it('CP-05-02: Cancelar el diálogo de confirmación no elimina el estudiante', async function () {
    const filas = await driver.findElements(By.css('#tabla-estudiantes tbody tr'));
    const cantidadInicial = filas.length;
    await driver.executeScript(`window.confirm = () => false;`);
    await driver.findElement(By.id('btn-eliminar-2')).click();
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('/estudiantes'), 'Debe seguir en la lista');
    const filasAhora = await driver.findElements(By.css('#tabla-estudiantes tbody tr'));
    assert.strictEqual(filasAhora.length, cantidadInicial, 'La cantidad de filas no debe cambiar');
  });

  // ⚠️ PRUEBA DE LÍMITES
  it('CP-05-03: Intentar eliminar ID inexistente no rompe la aplicación', async function () {
    await driver.executeScript(`
      const f = document.createElement('form');
      f.method = 'POST';
      f.action = '/estudiantes/eliminar/99999';
      document.body.appendChild(f);
      f.submit();
    `);
    await driver.wait(until.urlContains('/estudiantes'), 5000);
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('/estudiantes'), 'La app debe seguir funcionando');
  });
});