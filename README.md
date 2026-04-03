# Gestión de Estudiantes — Pruebas Automatizadas con Selenium

Proyecto individual para la Tarea 4. Aplicación web Node.js con CRUD de estudiantes + login, automatizada con Selenium WebDriver + Mocha.

---

## Tecnologías

| Capa | Tecnología |
|---|---|
| App base | Node.js + Express + EJS |
| Base de datos | JSON (archivo local) |
| Pruebas | Selenium WebDriver 4 + Mocha |
| Reportes | Mochawesome (HTML) |
| Capturas | selenium-webdriver `takeScreenshot()` |

---

## Estructura del proyecto

```
proyecto-selenium/
├── app/                        # Aplicación base
│   ├── data/db.json            # "Base de datos" JSON
│   ├── public/css/style.css    # Estilos
│   ├── routes/
│   │   ├── auth.js             # Login / logout
│   │   └── estudiantes.js      # CRUD estudiantes
│   ├── views/
│   │   ├── login.ejs
│   │   └── estudiantes/
│   │       ├── index.ejs       # Lista
│   │       └── form.ejs        # Crear / Editar
│   ├── server.js
│   └── package.json
│
├── tests/                      # Pruebas Selenium
│   ├── helpers.js              # Driver, captura, login helper
│   ├── tests/
│   │   ├── hu01_login.test.js
│   │   ├── hu02_crear.test.js
│   │   ├── hu03_leer.test.js
│   │   ├── hu04_actualizar.test.js
│   │   └── hu05_eliminar.test.js
│   ├── reports/
│   │   ├── report.html         # Reporte generado
│   │   └── screenshots/        # Capturas automáticas
│   └── package.json
│
└── README.md
```

---

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/angel568/Gesti-n-de-Estudiantes.git
cd proyecto-selenium
```

### 2. Instalar y levantar la app

```bash
cd app
npm install
node server.js
# Servidor en http://localhost:3000
```

### 3. Instalar dependencias de pruebas

```bash
cd ../tests
npm install
```

> **Requisito:** Tener Google Chrome instalado. Selenium WebDriver 4 descarga ChromeDriver automáticamente.

### 4. Ejecutar las pruebas

```bash
# Con reporte HTML (mochawesome)
npm test

# Sin reporte (salida en consola)
npm run test:simple
```

El reporte se genera en `tests/reports/report.html`.  
Las capturas se guardan en `tests/reports/screenshots/`.

---

## Historias de usuario

Documentadas en Jira: **https://itla-team-nd8hjnp5.atlassian.net/jira/software/projects/GDE/boards/68/timeline?selectedIssue=GDE-3**

| ID | Historia | Tipos de prueba |
|---|---|---|
| HU-01 | Inicio de sesión | Camino feliz · Negativa · Límites |
| HU-02 | Crear estudiante | Camino feliz · Negativa · Límites |
| HU-03 | Buscar / leer estudiantes | Camino feliz · Negativa · Límites |
| HU-04 | Actualizar estudiante | Camino feliz · Negativa · Límites |
| HU-05 | Eliminar estudiante | Camino feliz · Negativa · Límites |

---

## Credenciales de prueba

| Campo | Valor |
|---|---|
| Usuario | `admin` |
| Contraseña | `Admin1234!` |

---

## Video demostrativo

https://youtu.be/QJ7hgJMQ92M
