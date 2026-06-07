# 🐖 Granja Porcina Hermanos Araya S.A. — Frontend

Sistema web ERP para la gestión de una granja porcina de ciclo cerrado en Upala, Costa Rica.
Frontend Angular conectado a un backend Django REST con JWT.

> 📂 **Ver mapa completo del proyecto:** [`ESTRUCTURA.md`](./ESTRUCTURA.md)

---

## 🛠️ Stack

- **Angular 20** (standalone components, signals, zoneless)
- **Angular Material 20** (Material 3 + theme)
- **TailwindCSS 4** + **Flowbite 4**
- **lucide-angular** (íconos)
- **RxJS 7** (reactividad)

## 📋 Requisitos

- Node.js 20 LTS o superior
- Backend Django corriendo en `http://localhost:8000`

## ⚡ Puesta en marcha

```bash
# Instalar dependencias
npm install

# Levantar dev server en puerto 5173 (mismo que CORS del backend)
npx ng serve --port 5173
```

Abrir [http://localhost:5173/](http://localhost:5173/)

### Credenciales de demo

```
Correo:    admin@hermanosaraya.cr
Password:  admin12345
```

## 🏗️ Build de producción

```bash
npx ng build
# Output: dist/granjaporcina
```

## 📊 Cobertura

10 módulos funcionales al 100% — ~76 endpoints del backend cubiertos:

1. **Security** — Auth, usuarios, roles, permisos, audit log
2. **Catálogos** — Razas, causas de baja
3. **Tareas** — CRUD + workflows + generación automática
4. **Reproducción** — Cerdas, sementales, ciclos, confirmaciones, CC
5. **Maternidad** — Partos, camadas, lechones, pesajes
6. **Lotes** — CRUD + pesajes + movimientos + 5 reportes
7. **Alimentación** — Tipos, inventario, compras, despachos, ajustes
8. **Sanidad** — Fármacos, tratamientos, checklist, candados, calendario
9. **Ventas** — Clientes, ventas, liquidación financiera
10. **Reportes** — Distribuidos en cada módulo

## 🔐 Roles del sistema

| Código | Acceso |
|---|---|
| `ADMIN` | Total |
| `OPERARIO` | Registro diario, sin finanzas |
| `VETERINARIO` | Módulo sanitario completo |
