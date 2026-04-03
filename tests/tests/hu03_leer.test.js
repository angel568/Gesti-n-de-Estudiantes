const assert = require('assert');
const { crearDriver, captura, login, resetDB, By, until } = require('../helpers');

describe('HU-03 – Buscar y leer estudiantes', function () {
  let driver;

  before(async function () { await resetDB(); });

  beforeEach(async function () {
    driver = await crearDriver();
    await login(driver);
  });

  afterEach(async function () {
    const estado = this.currentTest.state === 'failed' ? 'FALLO' : 'OK';
    await captura(driver, `HU03_${this.currentTest.title.replace(/\s+/g, '_')}_${estado}`);
    await driver.quit();
  });

  // ✅ CAMINO FELIZ
  it('CP-03-01: La lista de estudiantes carga correctamente', async function () {
    await driver.wait(until.elementLocated(By.id('tabla-estudiantes')), 5000);
    const filas = await driver.findElements(By.css('#tabla-estudiantes tbody tr'));
    assert.ok(filas.length >= 1, 'Debe haber al menos un estudiante en la tabla');
  });

  // ✅ CAMINO FELIZ - búsqueda
  it('CP-03-02: Búsqueda por nombre retorna resultados correctos', async function () {
    await driver.findElement(By.id('input-busqueda')).sendKeys('Ana');
    await driver.findElement(By.id('btn-buscar')).click();
    await driver.wait(until.elementLocated(By.id('tabla-estudiantes')), 5000);
    const texto = await driver.findElement(By.id('tabla-estudiantes')).getText();
    assert.ok(texto.includes('Ana'), 'Debería mostrar estudiantes con "Ana"');
  });

  // ❌ PRUEBA NEGATIVA
  it('CP-03-03: Búsqueda sin coincidencias muestra mensaje de sin resultados', async function () {
    await driver.findElement(By.id('input-busqueda')).sendKeys('XxEstudianteInexistente999xX');
    await driver.findElement(By.id('btn-buscar')).click();
    await driver.wait(until.elementLocated(By.id('sin-resultados')), 5000);
    const msg = await driver.findElement(By.id('sin-resultados')).getText();
    assert.ok(msg.length > 0, 'Debería mostrar mensaje de sin resultados');
  });

  // ⚠️ PRUEBA DE LÍMITES
  it('CP-03-04: Búsqueda con cadena muy larga no rompe la aplicación', async function () {
    const cadenaLarga = 'a'.repeat(200);
    await driver.findElement(By.id('input-busqueda')).sendKeys(cadenaLarga);
    await driver.findElement(By.id('btn-buscar')).click();
    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('/estudiantes'), 'La app debe seguir funcionando');
  });
});
