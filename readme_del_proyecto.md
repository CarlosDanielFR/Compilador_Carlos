# Compilador de Expresiones Aritméticas — Lenguajes y Autómatas II

Aplicación web full-stack para el análisis y compilación paso a paso de expresiones aritméticas de asignación (por ejemplo, `x = (m + n) * 2`). El sistema ejecuta el análisis léxico, análisis sintáctico con visualización gráfica del árbol (AST), generación de código intermedio mediante cuádruplos, traducción a código ensamblador y generación de código de máquina utilizando un diccionario de datos configurable.

---

## Estructura del Proyecto

```text
proyecto_automatas_ii/
├── backend/                  # Servidor API REST en Node.js y Express
│   ├── compiler/
│   │   ├── dictionary.js     # Diccionario de tipos, nemónicos, opcodes, registros y símbolos
│   │   ├── lexerAndParser.js # Analizador léxico y sintáctico (generación de tokens y AST)
│   │   ├── quadruples.js     # Generador de código intermedio (cuádruplos)
│   │   └── codegen.js        # Generador de código ensamblador y código de máquina
│   ├── package.json
│   └── server.js             # Punto de entrada del servidor Express (puerto 3000)
├── frontend/                 # Interfaz web en Angular
│   ├── src/
│   │   └── app/
│   │       ├── components/   # Componente gráfico SVG para el Árbol Sintáctico (AST)
│   │       ├── services/     # Servicio HTTP para comunicación con Express
│   │       └── app.*         # Componente principal, vista y estilos
│   └── package.json
├── .gitignore
└── README.md
```

---

## Requisitos Previos

* **Node.js** (versión 18 o superior) y **npm**.
* Navegador web moderno (Chrome, Edge, Firefox).

---

## Guía de Instalación y Arranque

El proyecto requiere tener **dos terminales abiertas** ejecutándose de manera simultánea: una para el servidor **Backend (Express)** y otra para la interfaz **Frontend (Angular)**.

### 1. Arrancar el Backend (Express)

En la primera terminal, ubícate en la raíz del proyecto y ejecuta:

```bash
cd backend
npm install
node server.js
```

> El servidor quedará escuchando en `http://localhost:3000`. Mantén esta terminal abierta.

### 2. Arrancar el Frontend (Angular)

En una segunda terminal, ubícate en la raíz del proyecto y ejecuta:

```bash
cd frontend
npm install
npm start
```

> Una vez finalizada la compilación, abre tu navegador en `http://localhost:4200`.

---

## Endpoints Disponibles en el Backend

* **`GET /api/dictionary`**: Devuelve la configuración base del diccionario (tipos, nemónicos, *opcodes*, registros, temporales y símbolos con sus direcciones en memoria).
* **`POST /api/compile`**: Recibe un objeto JSON con la expresión y, opcionalmente, un diccionario personalizado:

```json
{
  "code": "x = (m + n) * 2"
}
```

---

## Uso Básico en la Interfaz Web

1. Verifica que ambos servidores (`localhost:3000` y `localhost:4200`) estén activos.
2. En el panel **Diccionario de Símbolos**, puedes agregar nuevas variables o letras indicando su nombre, tipo de dato (`int`, `float`, `hex`, `bool`) y dirección hexadecimal (ej. `0x18`).
3. Escribe una expresión de asignación en el campo superior y presiona **Compilar** (o la tecla `Enter`) para visualizar los **Tokens**, el **Árbol Sintáctico (AST)**, los **Cuádruplos**, el **Código Ensamblador** y el **Código de Máquina**.