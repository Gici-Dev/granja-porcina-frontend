import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule, LucideIconData,
  Home, CheckSquare, Heart, Baby, Package, Wheat,
  Stethoscope, DollarSign, BarChart3, Settings, ChevronDown,
} from 'lucide-angular';

import { AuthService } from '../../core/services/auth.service';
import { Role } from '../../shared/models/role.enum';

interface NavItem {
  name: string;
  path: string;
  icon: LucideIconData;
  adminOnly?: boolean;
  children?: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {
  private readonly auth = inject(AuthService);

  @Input() open = true;

  readonly chevronIcon = ChevronDown;
  private readonly expanded = signal<Set<string>>(new Set());

  private readonly navItemsBase: NavItem[] = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    {
      name: 'Tareas', path: '/tareas', icon: CheckSquare,
      children: [
        { name: 'Lista de tareas', path: '/tareas', icon: CheckSquare },
        { name: 'Workflows', path: '/tareas/workflows', icon: CheckSquare, adminOnly: true },
        { name: 'Generar tareas', path: '/tareas/generar', icon: CheckSquare, adminOnly: true },
      ],
    },
    {
      name: 'Reproducción', path: '/reproduccion', icon: Heart,
      children: [
        { name: 'Cerdas', path: '/reproduccion/cerdas', icon: Heart },
        { name: 'Sementales', path: '/reproduccion/sementales', icon: Heart },
        { name: 'Ciclos', path: '/reproduccion/ciclos', icon: Heart },
        { name: 'Confirmaciones', path: '/reproduccion/confirmaciones', icon: Heart },
        { name: 'Condición Corporal', path: '/reproduccion/condicion', icon: Heart },
        { name: 'Reporte Fertilidad', path: '/reproduccion/fertilidad', icon: Heart },
      ],
    },
    {
      name: 'Maternidad', path: '/maternidad', icon: Baby,
      children: [
        { name: 'Partos', path: '/maternidad/partos', icon: Baby },
        { name: 'Camadas', path: '/maternidad/camadas', icon: Baby },
        { name: 'Dashboard', path: '/maternidad/dashboard', icon: Baby },
        { name: 'Reporte Destete', path: '/maternidad/destete', icon: Baby },
        { name: 'Pareto Mortalidad', path: '/maternidad/pareto', icon: Baby },
      ],
    },
    {
      name: 'Lotes', path: '/lotes', icon: Package,
      children: [
        { name: 'Desarrollo', path: '/lotes/desarrollo', icon: Package },
        { name: 'Engorde', path: '/lotes/engorde', icon: Package },
        { name: 'Pesajes', path: '/lotes/pesajes', icon: Package },
        { name: 'Movimientos', path: '/lotes/movimientos', icon: Package },
      ],
    },
    {
      name: 'Alimentación', path: '/alimentacion', icon: Wheat,
      children: [
        { name: 'Inventario', path: '/alimentacion/inventario', icon: Wheat },
        { name: 'Compras', path: '/alimentacion/compras', icon: Wheat },
        { name: 'Despachos', path: '/alimentacion/despachos', icon: Wheat },
        { name: 'Ajustes', path: '/alimentacion/ajustes', icon: Wheat },
        { name: 'Reportes', path: '/alimentacion/reportes', icon: Wheat },
        { name: 'Tipos de Alimento', path: '/alimentacion/tipos', icon: Wheat, adminOnly: true },
      ],
    },
    {
      name: 'Sanidad', path: '/sanidad', icon: Stethoscope,
      children: [
        { name: 'Checklist Diario', path: '/sanidad/checklist', icon: Stethoscope },
        { name: 'Fármacos', path: '/sanidad/farmacos', icon: Stethoscope },
        { name: 'Stock bajo', path: '/sanidad/stock-bajo', icon: Stethoscope },
        { name: 'Tratamientos', path: '/sanidad/tratamientos', icon: Stethoscope },
        { name: 'Bajas', path: '/sanidad/bajas', icon: Stethoscope },
        { name: 'Candados', path: '/sanidad/candados', icon: Stethoscope },
        { name: 'Incidencia', path: '/sanidad/incidencia', icon: Stethoscope },
        { name: 'Calendario sanitario', path: '/sanidad/eventos', icon: Stethoscope },
        { name: 'Plantillas calendario', path: '/sanidad/plantillas', icon: Stethoscope, adminOnly: true },
      ],
    },
    {
      name: 'Ventas', path: '/ventas', icon: DollarSign, adminOnly: true,
      children: [
        { name: 'Clientes', path: '/ventas/clientes', icon: DollarSign, adminOnly: true },
        { name: 'Ventas', path: '/ventas/ventas', icon: DollarSign, adminOnly: true },
        { name: 'Liquidación', path: '/ventas/liquidacion', icon: DollarSign, adminOnly: true },
      ],
    },
    {
      name: 'Reportes', path: '/reportes', icon: BarChart3, adminOnly: true,
      children: [
        { name: 'Fertilidad', path: '/reportes/fertilidad', icon: BarChart3, adminOnly: true },
        { name: 'Maternidad', path: '/reportes/maternidad', icon: BarChart3, adminOnly: true },
        { name: 'Conversión', path: '/reportes/conversion', icon: BarChart3, adminOnly: true },
      ],
    },
    {
      name: 'Catálogos', path: '/catalogos', icon: Settings, adminOnly: true,
      children: [
        { name: 'Razas', path: '/catalogos/razas', icon: Settings, adminOnly: true },
        { name: 'Causas de Baja', path: '/catalogos/causas-baja', icon: Settings, adminOnly: true },
      ],
    },
    {
      name: 'Configuración', path: '/configuracion', icon: Settings, adminOnly: true,
      children: [
        { name: 'Usuarios', path: '/configuracion/usuarios', icon: Settings, adminOnly: true },
        { name: 'Roles', path: '/configuracion/roles', icon: Settings, adminOnly: true },
        { name: 'Audit Log', path: '/configuracion/audit-log', icon: Settings, adminOnly: true },
      ],
    },
  ];

  readonly navItems = computed<NavItem[]>(() => {
    const usuario = this.auth.usuario();
    const esAdmin = usuario?.rol.codigo === Role.Admin;
    return this.navItemsBase
      .filter((i) => !i.adminOnly || esAdmin)
      .map((i) => ({
        ...i,
        children: i.children?.filter((c) => !c.adminOnly || esAdmin),
      }));
  });

  isExpanded(name: string): boolean {
    return this.expanded().has(name.toLowerCase());
  }

  toggle(name: string): void {
    const key = name.toLowerCase();
    this.expanded.update((set) => {
      const next = new Set(set);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }
}
