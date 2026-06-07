import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  CategoriaTarea, CierreTareaInput, EstadoTarea, GenerarTareasInput,
  PlantillaTarea, PlantillaTareaInput, PlantillaWorkflow, PlantillaWorkflowInput,
  Prioridad, Tarea, TareaInput,
} from '../../../shared/models/tarea.model';

@Injectable({ providedIn: 'root' })
export class TareaService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  list(filters?: { estado?: EstadoTarea; prioridad?: Prioridad; categoria?: CategoriaTarea; solo_mias?: boolean }): Observable<Tarea[]> {
    let params = new HttpParams().set('ordering', 'fecha_vencimiento');
    if (filters?.estado) params = params.set('estado', filters.estado);
    if (filters?.prioridad) params = params.set('prioridad', filters.prioridad);
    if (filters?.categoria) params = params.set('categoria', filters.categoria);
    if (filters?.solo_mias) params = params.set('solo_mias', 'true');
    return this.http.get<Tarea[]>(`${this.base}/tareas/`, { params });
  }

  create(data: TareaInput): Observable<Tarea> {
    return this.http.post<Tarea>(`${this.base}/tareas/`, data);
  }

  update(id: number, data: Partial<TareaInput>): Observable<Tarea> {
    return this.http.patch<Tarea>(`${this.base}/tareas/${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/tareas/${id}/`);
  }

  cerrar(id: number, data: CierreTareaInput): Observable<Tarea> {
    return this.http.post<Tarea>(`${this.base}/tareas/${id}/cerrar/`, data);
  }

  generar(data: GenerarTareasInput): Observable<{ generadas: number; tareas: Tarea[] }> {
    return this.http.post<{ generadas: number; tareas: Tarea[] }>(`${this.base}/tareas/generar/`, data);
  }

  // Plantillas Workflow
  listWorkflows(): Observable<PlantillaWorkflow[]> {
    return this.http.get<PlantillaWorkflow[]>(`${this.base}/plantillas-workflow/`);
  }
  createWorkflow(data: PlantillaWorkflowInput): Observable<PlantillaWorkflow> {
    return this.http.post<PlantillaWorkflow>(`${this.base}/plantillas-workflow/`, data);
  }
  updateWorkflow(id: number, data: PlantillaWorkflowInput): Observable<PlantillaWorkflow> {
    return this.http.put<PlantillaWorkflow>(`${this.base}/plantillas-workflow/${id}/`, data);
  }
  deleteWorkflow(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/plantillas-workflow/${id}/`);
  }

  // Plantillas Tarea (pasos)
  listPlantillasTarea(workflowId?: number): Observable<PlantillaTarea[]> {
    let params = new HttpParams();
    if (workflowId) params = params.set('plantilla', String(workflowId));
    return this.http.get<PlantillaTarea[]>(`${this.base}/plantillas-tarea/`, { params });
  }
  createPlantillaTarea(data: PlantillaTareaInput): Observable<PlantillaTarea> {
    return this.http.post<PlantillaTarea>(`${this.base}/plantillas-tarea/`, data);
  }
  deletePlantillaTarea(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/plantillas-tarea/${id}/`);
  }
}
