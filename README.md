# 🍕 Food Store - Sistema de Gestión de Pedidos

## 📄 Descripción
Food Store es una aplicación web full stack diseñada para la gestión integral de un negocio de comidas. Permite a los clientes navegar el catálogo, gestionar su carrito y realizar pedidos, mientras que el perfil de administrador gestiona el inventario (productos y categorías) y el flujo completo de los pedidos.

## 🎥 Video Demostrativo
> 🔗 https://youtu.be/xNOLLIk1KHM

## 📚 Documentación
> 🔗 Ver archivo Trabajo Práctico Integral - Programación 3 - Lautaro Cejas - Comisión 2.pdf adjunto en la raíz de este repositorio

---

## 🚀 Instrucciones de Instalación y Configuración

### Prerrequisitos
Asegúrate de tener instalados los siguientes entornos y herramientas en tu equipo:
* **Java 21**
* **Node.js** (v18 o superior) y gestor de paquetes **pnpm**

### 1. Configuración de la Base de Datos (H2)
El proyecto utiliza una base de datos **H2 embebida en archivo local**. No es necesario instalar ningún gestor de bases de datos externo como MySQL.

Al ejecutar el proyecto por primera vez, el sistema creará automáticamente la base de datos y las tablas en el directorio `./data/foodstore_db`.

**Acceso a la consola de H2:**
Una vez que el backend esté corriendo, puedes visualizar la base de datos desde el navegador:
* **URL:** `http://localhost:8080/h2-console`
* **JDBC URL:** `jdbc:h2:file:./data/foodstore_db`
* **Usuario:** `sa`
* **Contraseña:** *(dejar en blanco)*

### 2. Ejecutar el Backend (API)
Abre una terminal en la raíz del repositorio, ingresa a la carpeta del backend y ejecuta el proyecto mediante Gradle:

~~~bash
cd food-store-api
./gradlew bootRun
~~~

### 3. Ejecutar el Frontend
Abre una nueva terminal, ingresa a la carpeta del frontend, instala las dependencias necesarias y levanta el entorno de desarrollo:

~~~bash
cd food-store
pnpm install
pnpm run dev
~~~

### 4. Ejecutar las Pruebas (Tests)

El proyecto cuenta con pruebas automatizadas para garantizar el correcto funcionamiento de la API. Puedes ejecutarlas de dos maneras:

**Opción A: Por Terminal (Estándar)**
En la raíz de la carpeta del backend, ejecuta el siguiente comando:
~~~bash
cd food-store-api
./gradlew test
~~~

**Opción B: Desde IntelliJ IDEA**
Si utilizas IntelliJ IDEA como entorno de desarrollo:
1. Ve a la configuración del IDE: `Settings` > `Build, Execution, Deployment` > `Build Tools` > `Gradle`.
2. Asegúrate de que la opción **"Run tests using"** esté configurada en **"IntelliJ IDEA"**.
3. En el panel de proyecto (Project), haz clic derecho sobre la carpeta `src/test/java` y selecciona **"Run 'All Tests'"** (o "Run 'All Tests' with Coverage" para ver el reporte de cobertura).

---

## 🛠 Tecnologías Utilizadas

* **Backend:** Java 21, Spring Boot, Base de Datos H2, Gradle.
* **Frontend:** TypeScript, Vite, Tailwind CSS.