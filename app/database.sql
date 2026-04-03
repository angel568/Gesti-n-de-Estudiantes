-- Ejecutar este script en MySQL Workbench o desde la terminal mysql

CREATE DATABASE IF NOT EXISTS gestion_estudiantes
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestion_estudiantes;

CREATE TABLE IF NOT EXISTS estudiantes (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(100) NOT NULL,
  email    VARCHAR(150) NOT NULL,
  carrera  VARCHAR(100) NOT NULL,
  nota     DECIMAL(4,2) NOT NULL CHECK (nota >= 0 AND nota <= 10),
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Datos de ejemplo (se reinsertan solo si la tabla está vacía)
INSERT INTO estudiantes (nombre, email, carrera, nota)
SELECT * FROM (
  SELECT 'Ana García',   'ana@test.com',   'Ingeniería',    8.50 UNION ALL
  SELECT 'Luis Pérez',   'luis@test.com',  'Sistemas',      7.00 UNION ALL
  SELECT 'María López',  'maria@test.com', 'Medicina',      9.20
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM estudiantes LIMIT 1);
