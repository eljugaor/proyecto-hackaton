# Cómo ejecutar el proyecto (frontend + backend)

Requisitos: Node.js y npm instalados.

1. Instalar dependencias (raíz del proyecto):

```powershell
npm install
cd server
npm install
cd ..
```

2. Levantar en modo desarrollo (frontend y backend):

```powershell
npm run dev
```

Esto ejecutará `vite` para el frontend y `ts-node-dev` para el backend. Vite tiene configurado un proxy para `/api` hacia `http://localhost:5174`.

Rutas principales:

- `/` Inicio público
- `/login` Formulario de login (estático y dinámico)
- `/dashboard` Vista privada que requiere token (muestra manejo de concurrencia y excepciones)

¿Qué incluye?

- Plantilla con Bootstrap
- Login estático y dinámico (el dinámico usa bcrypt y JWT en el servidor)
- Servidor Express en TypeScript con endpoints `/api/login`, `/api/secure`, `/api/hello`
- Manejo de excepciones y demostración de concurrencia (delay simulado en el endpoint seguro)

Notas de seguridad:

- Este proyecto es un ejemplo educativo. No usar `JWT_SECRET` ni almacenamiento en memoria en producción.
