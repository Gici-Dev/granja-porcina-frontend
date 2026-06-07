# 📂 Estructura completa del frontend — Granja Porcina

> **Sistema:** ERP Hermanos Araya S.A. — Porcicultura de ciclo cerrado
> **Stack:** Angular 20 (standalone, signals, zoneless) · Tailwind 4 · Material 20 · Flowbite 4 · lucide-angular
> **Backend:** Django 5 + DRF + JWT en `http://localhost:8000`
> **Cobertura:** 100% del backend (~76 endpoints únicos)

---

## 🗂️ Estructura general

```
src/app/
├── core/         ← lo usan TODOS los módulos
├── shared/       ← piezas reusables (modelos, enums, componentes)
├── layout/       ← cáscara visual (sidebar, header, main-layout)
└── features/     ← los 10 módulos de negocio
```

---

## 🔧 CORE — Infraestructura transversal

```
core/
├── guards/
│   ├── auth.guard.ts          ← protege rutas (authGuard + loginGuard)
│   └── role.guard.ts          ← protege rutas por rol específico (roleGuard)
├── interceptors/
│   └── jwt.interceptor.ts     ← inyecta Bearer + auto-refresh en 401
└── services/
    └── auth.service.ts        ← login/logout/refresh/perfil con signals
```

---

## 🧩 SHARED — Modelos y componentes reutilizables

### Modelos (interfaces TypeScript)

```
shared/models/
├── usuario.model.ts                    ← Usuario, AuthResponse, LoginRequest
├── rol.model.ts                        ← Rol
├── audit-log.model.ts                  ← AuditLog
├── raza.model.ts                       ← Raza, RazaInput
├── causa-baja.model.ts                 ← CausaBaja
├── cliente.model.ts                    ← Cliente, ClienteInput
├── tipo-alimento.model.ts              ← TipoAlimento
├── inventario-alimento.model.ts        ← InventarioAlimento
├── entrada-alimento.model.ts           ← EntradaAlimento
├── ajuste-inventario.model.ts          ← AjusteInventario
├── despacho-alimento.model.ts          ← DespachoAlimento
├── semental.model.ts                   ← Semental
├── cerda.model.ts                      ← Cerda, BajaCerdaInput
├── ciclo.model.ts                      ← Ciclo
├── confirmacion.model.ts               ← Confirmacion
├── condicion-corporal.model.ts         ← CondicionCorporal, SimuladorRacion
├── historial-reproductivo.model.ts     ← HistorialReproductivo + Prolificidad
├── farmaco.model.ts                    ← Farmaco
├── sanidad.models.ts                   ← Tratamiento, BajaAnimal, Checklist,
│                                          PlantillaCalendario, Evento, Candado,
│                                          IncidenciaEnfermedades
├── parto.model.ts                      ← Parto
├── camada.model.ts                     ← Camada, BajaLechon
├── lechon.model.ts                     ← Lechon
├── pesaje-camada.model.ts              ← PesajeCamada
├── lote.model.ts                       ← Lote, LoteInput
├── pesaje-lote.model.ts                ← PesajeLote
├── movimiento-lote.model.ts            ← MovimientoLote
├── lote-acciones.model.ts              ← Apertura, Cerrar, Proyección,
│                                          MonitorConsumo, ICCritico, etc.
├── venta.model.ts                      ← Venta, DetalleVentaLote, Liquidacion
└── tarea.model.ts                      ← Tarea, Workflow, Plantilla, etc.
```

### Enums

```
shared/models/
├── role.enum.ts                        ← Admin, Operario, Veterinario
├── tipo-cliente.enum.ts                ← Matadero, Intermediario, etc.
├── fase-objetivo.enum.ts               ← 8 fases nutricionales (PI1, INI, DES…)
├── motivo-ajuste.enum.ts               ← Merma, Daño, Conteo, Corrección, Otro
├── turno.enum.ts                       ← Mañana, Tarde, Noche
├── sistema-patologico.enum.ts          ← 9 sistemas (Reproductivo, Digestivo…)
├── estado-reproductivo.enum.ts         ← 8 estados Cerda (Vacía → Baja)
├── estado-ciclo.enum.ts                ← 8 estados Ciclo (Servida → Cancelado)
├── metodo-deteccion.enum.ts            ← Recelo macho, Observación, Otro
├── metodo-servicio.enum.ts             ← Inseminación, Monta natural
├── metodo-confirmacion.enum.ts         ← Ecografía, Visual, Recelo
├── resultado-confirmacion.enum.ts      ← Positivo, Negativo, Dudoso
├── categoria-farmaco.enum.ts           ← 7 categorías (Antibiótico, Vacuna…)
├── via-administracion.enum.ts          ← 6 vías (IM, SC, Oral…)
├── sanidad-enums.ts                    ← TipoTratamiento, MotivoTratamiento,
│                                          Clasificación, EstadoChecklist,
│                                          EtapaCalendario, EstadoEvento, etc.
├── estado-camada.enum.ts               ← Lactancia, Destetada, Trasladada, Cerrada
├── tipo-pesaje-camada.enum.ts          ← Nacimiento, Intermedio, Destete
├── calificacion-cerda.enum.ts          ← Top, Productiva, Baja, Sin dato
├── sexo.enum.ts                        ← Macho (M), Hembra (H)
├── tipo-lote.enum.ts                   ← Desarrollo, Engorde
├── estado-lote.enum.ts                 ← 6 estados con colores
├── fase-nutricional.enum.ts            ← 6 fases (PI1-INI-DES-FIN)
└── tipo-pesaje-lote.enum.ts            ← Entrada, Muestreo, Salida, Venta
```

### Componentes compartidos

```
shared/components/
└── confirm-dialog/                     ← Dialog reutilizable de confirmación
    └── confirm-dialog.ts               (inline — válido por ser sin lógica de negocio)
```

---

## 🏗️ LAYOUT — Cáscara visual

```
layout/
├── main-layout/         ← Cáscara principal con router-outlet (3 archivos)
├── sidebar/             ← Navegación colapsable con 10 grupos (3 archivos)
└── header/              ← Logo, info usuario, dropdown perfil (3 archivos)
```

---

## 🎯 FEATURES — Los 10 módulos de negocio

### 1️⃣ SECURITY (autenticación + admin)

```
features/auth/
├── login/                          ← Login con botón demo Admin (3 archivos)
├── perfil/                         ← Mi perfil con avatar (3 archivos)
├── cambiar-password/               ← Cambio contraseña con validación (3 archivos)
├── recuperar-password/             ← "Olvidé mi contraseña" (3 archivos)
└── reset-password/                 ← Reset con token (3 archivos)

features/security/
├── services/
│   ├── usuario-admin.service.ts
│   ├── rol-admin.service.ts
│   └── audit-log.service.ts
├── usuarios/
│   ├── usuarios-list/              (3 archivos)
│   └── usuario-form-dialog/        (3 archivos)
├── roles/
│   ├── roles-list/                 (3 archivos)
│   ├── rol-form-dialog/            (3 archivos)
│   └── permisos-dialog/            ← asignar permisos por módulo (3 archivos)
└── audit-log/
    └── audit-log-list/             ← bitácora filtrable (3 archivos)

features/errors/
├── not-found/                      ← Página 404 (3 archivos)
└── forbidden/                      ← Página 403 (3 archivos)
```

### 2️⃣ CATÁLOGOS

```
features/catalogos/
├── services/
│   ├── raza.service.ts
│   └── causa-baja.service.ts
├── razas/
│   ├── razas-list/                 (3 archivos)
│   └── raza-form-dialog/           (3 archivos)
└── causas-baja/
    ├── causas-baja-list/           (3 archivos)
    └── causa-baja-form-dialog/     (3 archivos)
```

### 3️⃣ TAREAS

```
features/tareas/
├── services/
│   └── tarea.service.ts            ← CRUD + cerrar + workflows + generar
├── tareas/
│   ├── tareas-list/                ← Lista con 4 filtros (3 archivos)
│   ├── tarea-form-dialog/          ← Crear/editar (3 archivos)
│   └── cerrar-tarea-dialog/        ← Cierre con evidencia (3 archivos)
├── plantillas/
│   └── workflows-list/             ← CRUD Workflows admin (3 archivos)
└── generar/
    └── generar-tareas              ← Dispara generación automática (3 archivos)
```

### 4️⃣ REPRODUCCIÓN

```
features/reproduccion/
├── services/
│   ├── cerda.service.ts            ← CRUD + baja + filtros
│   ├── semental.service.ts
│   ├── ciclo.service.ts
│   ├── confirmacion.service.ts
│   ├── condicion-corporal.service.ts
│   └── historial-cerda.service.ts
├── cerdas/
│   ├── cerdas-list/                ← Filtros: estado, raza, activa (3)
│   ├── cerda-form-dialog/          ← Crear/editar (3)
│   ├── baja-cerda-dialog/          ← Dar de baja con causa (3)
│   └── cerda-historial-dialog/     ← Timeline + Prolificidad (3)
├── sementales/
│   ├── sementales-list/            (3)
│   └── semental-form-dialog/       (3)
├── ciclos/
│   ├── ciclos-list/                ← FPP calculada automática (3)
│   └── ciclo-form-dialog/          (3)
├── confirmaciones/
│   ├── confirmaciones-list/        (3)
│   └── confirmacion-form-dialog/   (3)
├── condicion-corporal/
│   ├── cc-list/                    (3)
│   └── cc-form-dialog/             ← Incluye simulador de ración (3)
└── reportes/
    └── reporte-fertilidad          ← KPIs + proyección partos (3)
```

### 5️⃣ MATERNIDAD

```
features/maternidad/
├── services/
│   ├── parto.service.ts
│   ├── camada.service.ts
│   ├── lechon.service.ts
│   ├── pesaje-camada.service.ts
│   └── reportes-maternidad.service.ts
├── partos/
│   ├── partos-list/                ← Con badges Distocia/MMA/Asistencia (3)
│   └── parto-form-dialog/          ← Registro completo (3)
├── camadas/
│   ├── camadas-list/               (3)
│   ├── camada-detail-dialog/       ← Tabs: Lechones + Pesajes (3)
│   ├── pesaje-camada-dialog/       (3)
│   └── baja-lechones-dialog/       ← Individual/grupal (3)
├── dashboard/
│   └── dashboard-maternidad        ← KPIs generales (3)
└── reportes/
    ├── reporte-destete             ← Eficiencia + mortalidad (3)
    └── reporte-pareto              ← Pareto 80/20 de bajas (3)
```

### 6️⃣ LOTES

```
features/lotes/
├── services/
│   ├── lote.service.ts             ← CRUD básico
│   ├── pesaje-lote.service.ts
│   ├── movimiento-lote.service.ts
│   └── lote-acciones.service.ts    ← 8 endpoints especiales/reportes
├── lotes/
│   ├── lotes-list/                 ← Reutilizable con tipoForzado (3)
│   ├── lote-form-dialog/           (3)
│   ├── lotes-desarrollo-page/      ← Wrapper /lotes/desarrollo
│   └── lotes-engorde-page/         ← Wrapper /lotes/engorde
├── pesajes/
│   ├── pesajes-list/               ← Calcula GMD y CV (3)
│   └── pesaje-form-dialog/         (3)
├── movimientos/
│   ├── movimientos-list/           (3)
│   └── movimiento-form-dialog/     (3)
├── acciones/
│   ├── apertura-engorde-dialog/    ← Crea ENGORDE desde DESARROLLO (3)
│   ├── cerrar-desarrollo-dialog/   ← Calcula GMD + IC final (3)
│   └── proyectar-salida-dialog/    ← Estima fecha venta (3)
└── detail/
    └── lote-detail/                ← Detail page con 5 tabs:
                                         Consumo · IC Crítico · Conversión ·
                                         Curva real vs teórica · Costo por kg (3)
```

### 7️⃣ ALIMENTACIÓN

```
features/alimentacion/
├── services/
│   ├── tipo-alimento.service.ts    ← CRUD
│   ├── inventario.service.ts       ← list + stock-bajo
│   ├── entrada-alimento.service.ts ← compras
│   ├── despacho-alimento.service.ts ← descuenta inventario
│   ├── ajuste-inventario.service.ts ← mermas/correcciones
│   └── reportes-alimentacion.service.ts
├── tipos-alimento/
│   ├── tipos-alimento-list/        (3)
│   └── tipo-alimento-form-dialog/  (3)
├── inventario/
│   └── inventario-list/            ← Stock con alertas bajo mínimo (3)
├── entradas/
│   ├── entradas-list/              ← Compras (3)
│   └── entrada-form-dialog/        ← Con cálculo de costo total (3)
├── despachos/
│   ├── despachos-list/             ← Salidas a lotes (3)
│   └── despacho-form-dialog/       (3)
├── ajustes/
│   ├── ajustes-list/               ← Con delta + signo (3)
│   └── ajuste-form-dialog/         (3)
└── reportes/
    └── reportes-alimentacion       ← Stock bajo + Gastos + Proyección (3)
```

### 8️⃣ SANIDAD

```
features/sanidad/
├── services/
│   ├── farmaco.service.ts          ← CRUD + entrada + stock-bajo
│   ├── tratamiento.service.ts
│   ├── baja-animal.service.ts
│   ├── checklist.service.ts
│   └── calendario-sanitario.service.ts ← 7 endpoints
├── farmacos/
│   ├── farmacos-list/              ← Con botón "Registrar entrada" (3)
│   ├── farmaco-form-dialog/        (3)
│   ├── entrada-farmaco-dialog/     ← Suma al inventario (3)
│   └── stock-bajo-farmacos/        ← Alertas botiquín (3)
├── tratamientos/
│   ├── tratamientos-list/          ← Con período retiro SENASA (3)
│   └── tratamiento-form-dialog/    ← Lote o Cerda individual (3)
├── bajas/
│   ├── bajas-list/                 ← Con clasificación patológica (3)
│   └── baja-form-dialog/           (3)
├── checklist/
│   ├── checklist-list/             ← 1 por lote/fecha/turno (3)
│   └── checklist-form-dialog/      ← Heces, bebederos, tos, temp (3)
├── candados/
│   └── candados-list/              ← Bloqueos sanitarios + refrescar (3)
├── incidencia/
│   └── incidencia                  ← Vigilancia epidemiológica (3)
└── calendario/
    ├── plantillas-list/            (3)
    ├── plantilla-form-dialog/      (3)
    └── eventos-list/               ← Eventos programados (3)
```

### 9️⃣ VENTAS

```
features/ventas/
├── services/
│   ├── cliente.service.ts
│   └── venta.service.ts            ← CRUD + liquidación
├── clientes/
│   ├── clientes-list/              (3)
│   └── cliente-form-dialog/        (3)
├── ventas/
│   ├── ventas-list/                ← Con badge estado (3)
│   └── venta-form-dialog/          ← FormArray con varios lotes (3)
└── liquidacion/
    └── liquidacion                 ← Costos vs Ingresos = Utilidad (3)
```

### 🔟 REPORTES (transversales — ya incluidos en cada módulo)

- Reproducción → Fertilidad
- Maternidad → Dashboard, Destete, Pareto
- Alimentación → Stock bajo, Gastos, Proyección compras
- Sanidad → Stock bajo fármacos, Incidencia enfermedades
- Lotes → Tab Consumo/IC/Conversión/Curva/Costo
- Ventas → Liquidación financiera
- Security → Audit Log

---

## 📊 Resumen numérico

| Concepto | Cantidad |
|---|---|
| Módulos de negocio | 10 |
| Servicios HTTP | ~30 |
| Componentes (list + dialog) | ~70 |
| Modelos TypeScript | ~35 |
| Enums tipados | ~28 |
| Rutas configuradas | ~50 |
| Endpoints backend cubiertos | ~76 (100%) |

---

## 🎨 Decisiones de arquitectura

| Decisión | Razón |
|---|---|
| Standalone components | Angular 20 lo recomienda — sin NgModules |
| Signals + computed | Reactividad sin RxJS para estado local |
| OnPush change detection | Performance — todos los componentes |
| `inject()` en vez de constructor | Más limpio y modular |
| 3 archivos por componente de negocio | Separación de responsabilidades |
| `appearance="outline"` Material | Look consistente |
| Tailwind 4 + Material 20 | Estilos + componentes de calidad |
| Auto-refresh JWT | Sesión nunca expira inesperadamente |
| Form arrays para detalles | Venta con varios lotes dinámicos |
