import { Routes } from '@angular/router';

import { authGuard, loginGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { Role } from './shared/models/role.enum';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
    canActivate: [loginGuard],
  },
  {
    path: 'recuperar',
    loadComponent: () =>
      import('./features/auth/recuperar-password/recuperar-password').then((m) => m.RecuperarPassword),
  },
  {
    path: 'reset',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password').then((m) => m.ResetPassword),
  },
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'perfil', loadComponent: () => import('./features/auth/perfil/perfil').then((m) => m.Perfil) },
      { path: 'cambiar-password', loadComponent: () => import('./features/auth/cambiar-password/cambiar-password').then((m) => m.CambiarPassword) },
      {
        path: 'configuracion/usuarios',
        loadComponent: () => import('./features/security/usuarios/usuarios-list/usuarios-list').then((m) => m.UsuariosList),
        canActivate: [roleGuard], data: { roles: [Role.Admin] },
      },
      {
        path: 'configuracion/roles',
        loadComponent: () => import('./features/security/roles/roles-list/roles-list').then((m) => m.RolesList),
        canActivate: [roleGuard], data: { roles: [Role.Admin] },
      },
      {
        path: 'configuracion/audit-log',
        loadComponent: () => import('./features/security/audit-log/audit-log-list/audit-log-list').then((m) => m.AuditLogList),
        canActivate: [roleGuard], data: { roles: [Role.Admin] },
      },
      { path: 'catalogos/razas', loadComponent: () => import('./features/catalogos/razas/razas-list/razas-list').then((m) => m.RazasList) },
      { path: 'catalogos/causas-baja', loadComponent: () => import('./features/catalogos/causas-baja/causas-baja-list/causas-baja-list').then((m) => m.CausasBajaList) },
      { path: 'ventas/clientes', loadComponent: () => import('./features/ventas/clientes/clientes-list/clientes-list').then((m) => m.ClientesList) },
      { path: 'alimentacion/tipos', loadComponent: () => import('./features/alimentacion/tipos-alimento/tipos-alimento-list/tipos-alimento-list').then((m) => m.TiposAlimentoList) },
      { path: 'alimentacion/inventario', loadComponent: () => import('./features/alimentacion/inventario/inventario-list/inventario-list').then((m) => m.InventarioList) },
      { path: 'alimentacion/compras', loadComponent: () => import('./features/alimentacion/entradas/entradas-list/entradas-list').then((m) => m.EntradasList) },
      { path: 'alimentacion/despachos', loadComponent: () => import('./features/alimentacion/despachos/despachos-list/despachos-list').then((m) => m.DespachosList) },
      { path: 'alimentacion/ajustes', loadComponent: () => import('./features/alimentacion/ajustes/ajustes-list/ajustes-list').then((m) => m.AjustesList) },
      { path: 'alimentacion/reportes', loadComponent: () => import('./features/alimentacion/reportes/reportes-alimentacion').then((m) => m.ReportesAlimentacion) },
      { path: 'reproduccion/sementales', loadComponent: () => import('./features/reproduccion/sementales/sementales-list/sementales-list').then((m) => m.SementalesList) },
      { path: 'reproduccion/cerdas', loadComponent: () => import('./features/reproduccion/cerdas/cerdas-list/cerdas-list').then((m) => m.CerdasList) },
      { path: 'reproduccion/ciclos', loadComponent: () => import('./features/reproduccion/ciclos/ciclos-list/ciclos-list').then((m) => m.CiclosList) },
      { path: 'reproduccion/confirmaciones', loadComponent: () => import('./features/reproduccion/confirmaciones/confirmaciones-list/confirmaciones-list').then((m) => m.ConfirmacionesList) },
      { path: 'reproduccion/condicion', loadComponent: () => import('./features/reproduccion/condicion-corporal/cc-list/cc-list').then((m) => m.CcList) },
      { path: 'reproduccion/fertilidad', loadComponent: () => import('./features/reproduccion/reportes/reporte-fertilidad').then((m) => m.ReporteFertilidad) },
      { path: 'sanidad/farmacos', loadComponent: () => import('./features/sanidad/farmacos/farmacos-list/farmacos-list').then((m) => m.FarmacosList) },
      { path: 'sanidad/stock-bajo', loadComponent: () => import('./features/sanidad/farmacos/stock-bajo-farmacos/stock-bajo-farmacos').then((m) => m.StockBajoFarmacos) },
      { path: 'sanidad/tratamientos', loadComponent: () => import('./features/sanidad/tratamientos/tratamientos-list/tratamientos-list').then((m) => m.TratamientosList) },
      { path: 'sanidad/bajas', loadComponent: () => import('./features/sanidad/bajas/bajas-list/bajas-list').then((m) => m.BajasList) },
      { path: 'sanidad/checklist', loadComponent: () => import('./features/sanidad/checklist/checklist-list/checklist-list').then((m) => m.ChecklistList) },
      { path: 'sanidad/candados', loadComponent: () => import('./features/sanidad/candados/candados-list/candados-list').then((m) => m.CandadosList) },
      { path: 'sanidad/incidencia', loadComponent: () => import('./features/sanidad/incidencia/incidencia').then((m) => m.Incidencia) },
      { path: 'sanidad/plantillas', loadComponent: () => import('./features/sanidad/calendario/plantillas-list/plantillas-list').then((m) => m.PlantillasList) },
      { path: 'sanidad/eventos', loadComponent: () => import('./features/sanidad/calendario/eventos-list/eventos-list').then((m) => m.EventosList) },
      { path: 'lotes/desarrollo', loadComponent: () => import('./features/lotes/lotes/lotes-desarrollo-page/lotes-desarrollo-page').then((m) => m.LotesDesarrolloPage) },
      { path: 'lotes/engorde', loadComponent: () => import('./features/lotes/lotes/lotes-engorde-page/lotes-engorde-page').then((m) => m.LotesEngordePage) },
      { path: 'lotes/pesajes', loadComponent: () => import('./features/lotes/pesajes/pesajes-list/pesajes-list').then((m) => m.PesajesList) },
      { path: 'lotes/movimientos', loadComponent: () => import('./features/lotes/movimientos/movimientos-list/movimientos-list').then((m) => m.MovimientosList) },
      { path: 'lotes/detail/:id', loadComponent: () => import('./features/lotes/detail/lote-detail/lote-detail').then((m) => m.LoteDetail) },
      { path: 'ventas/ventas', loadComponent: () => import('./features/ventas/ventas/ventas-list/ventas-list').then((m) => m.VentasList) },
      { path: 'ventas/liquidacion', loadComponent: () => import('./features/ventas/liquidacion/liquidacion').then((m) => m.Liquidacion) },
      { path: 'tareas', loadComponent: () => import('./features/tareas/tareas/tareas-list/tareas-list').then((m) => m.TareasList) },
      { path: 'tareas/workflows', loadComponent: () => import('./features/tareas/plantillas/workflows-list/workflows-list').then((m) => m.WorkflowsList) },
      { path: 'tareas/generar', loadComponent: () => import('./features/tareas/generar/generar-tareas').then((m) => m.GenerarTareas) },
      { path: 'maternidad/partos', loadComponent: () => import('./features/maternidad/partos/partos-list/partos-list').then((m) => m.PartosList) },
      { path: 'maternidad/camadas', loadComponent: () => import('./features/maternidad/camadas/camadas-list/camadas-list').then((m) => m.CamadasList) },
      { path: 'maternidad/dashboard', loadComponent: () => import('./features/maternidad/dashboard/dashboard-maternidad').then((m) => m.DashboardMaternidadPage) },
      { path: 'maternidad/destete', loadComponent: () => import('./features/maternidad/reportes/reporte-destete').then((m) => m.ReporteDestetePage) },
      { path: 'maternidad/pareto', loadComponent: () => import('./features/maternidad/reportes/reporte-pareto').then((m) => m.ReporteParetoPage) },
      { path: '403', loadComponent: () => import('./features/errors/forbidden/forbidden').then((m) => m.Forbidden) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', loadComponent: () => import('./features/errors/not-found/not-found').then((m) => m.NotFound) },
];
