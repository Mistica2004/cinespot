# CineSpot Backend (Unidad 4 )

API REST construida con **Node.js (ES Modules)**, **Express** y **MySQL/MariaDB** (`mysql2/promise`) para la plataforma **CineSpot**.

## Requisitos previos

* **XAMPP** (con el servicio de MySQL/MariaDB iniciado).
* **Node.js** instalado (con soporte para ES Modules).
* Archivo SQL `cinespot.sql` importado en MySQL/MariaDB.

## Pasos de ejecución

1. **Importar la base de datos:**
   Ejecuta o importa `cinespot.sql` en MySQL/MariaDB para crear la base `cinespot`, tablas, vistas (`vista_catalogo`, `vista_historial`), datos iniciales y el usuario `cinespot_app'@'localhost'.

2. **Configurar variables de entorno:**
   
   ```env
   PORT=3000
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=cinespot_app
   DB_PASSWORD=CineSpot2026!
   DB_NAME=cinespot