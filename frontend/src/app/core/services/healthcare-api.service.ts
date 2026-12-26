import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Appointment,
  DashboardSummary,
  Encounter,
  PagedResult,
  Patient
} from '../models/healthcare.models';

@Injectable({ providedIn: 'root' })
export class HealthcareApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5161/api';

  // Dashboard
  getDashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard`);
  }

  // Patients
  getPatients(
    search = '',
    sortBy = 'LastName',
    sortDir = 'ASC',
    pageNumber = 1,
    pageSize = 10
  ): Observable<PagedResult<Patient>> {
    let params = new HttpParams()
      .set('sortBy', sortBy)
      .set('sortDir', sortDir)
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    if (search.trim()) params = params.set('search', search.trim());
    return this.http.get<PagedResult<Patient>>(`${this.baseUrl}/patients`, { params });
  }

  getPatientById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/patients/${id}`);
  }

  createPatient(payload: Partial<Patient>): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, payload);
  }

  updatePatient(id: number, payload: Partial<Patient>): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/patients/${id}`, payload);
  }

  // Appointments
  getAppointments(filters: {
    patientId?: number | null;
    providerId?: number | null;
    status?: string;
    sortBy?: string;
    sortDir?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Observable<PagedResult<Appointment>> {
    let params = new HttpParams()
      .set('sortBy', filters.sortBy ?? 'StartTimeUtc')
      .set('sortDir', filters.sortDir ?? 'ASC')
      .set('pageNumber', filters.pageNumber ?? 1)
      .set('pageSize', filters.pageSize ?? 10);

    if (filters.patientId) params = params.set('patientId', filters.patientId);
    if (filters.providerId) params = params.set('providerId', filters.providerId);
    if (filters.status) params = params.set('status', filters.status);

    return this.http.get<PagedResult<Appointment>>(`${this.baseUrl}/appointments`, { params });
  }

  createAppointment(payload: {
    patientId: number;
    providerId: number;
    startTimeUtc: string;
    endTimeUtc: string;
    reasonForVisit: string;
  }): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.baseUrl}/appointments`, payload);
  }

  cancelAppointment(id: number, cancellationReason?: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/appointments/${id}/cancel`, {
      id,
      cancellationReason: cancellationReason || null
    });
  }

  // Encounters
  getPatientEncounters(patientId: number): Observable<Encounter[]> {
    return this.http.get<Encounter[]>(`${this.baseUrl}/encounters/patient/${patientId}`);
  }

  createEncounter(payload: {
    patientId: number;
    providerId: number;
    appointmentId?: number | null;
    encounterDateUtc: string;
    chiefComplaint: string;
    clinicalNotes: string;
  }): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.baseUrl}/encounters`, payload);
  }
}