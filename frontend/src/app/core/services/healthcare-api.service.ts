import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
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

  // Synthetic fallback data (used automatically when backend API is offline)
  private mockPatients: Patient[] = [
    {
      id: 1,
      firstName: 'Aarav',
      lastName: 'Gill',
      mrn: 'MRN-1001',
      dateOfBirth: '1994-05-14',
      gender: 'Male',
      phone: '+1 (555) 201-4410',
      email: 'aarav.gill@patient.local'
    },
    {
      id: 2,
      firstName: 'Priya',
      lastName: 'Nair',
      mrn: 'MRN-1002',
      dateOfBirth: '1988-11-02',
      gender: 'Female',
      phone: '+1 (555) 201-8832',
      email: 'priya.nair@patient.local'
    },
    {
      id: 3,
      firstName: 'Daniel',
      lastName: 'Brooks',
      mrn: 'MRN-1003',
      dateOfBirth: '1979-03-22',
      gender: 'Male',
      phone: '+1 (555) 201-9941',
      email: 'daniel.brooks@patient.local'
    },
    {
      id: 4,
      firstName: 'Elena',
      lastName: 'Rostova',
      mrn: 'MRN-1004',
      dateOfBirth: '1991-08-19',
      gender: 'Female',
      phone: '+1 (555) 201-3305',
      email: 'elena.rostova@patient.local'
    }
  ] as unknown as Patient[];

  private mockAppointments: Appointment[] = [
    {
      id: 101,
      patientId: 1,
      patientName: 'Aarav Gill',
      providerId: 1,
      providerName: 'Dr. Meera Sharma',
      startTimeUtc: new Date(Date.now() + 3600_000).toISOString(),
      endTimeUtc: new Date(Date.now() + 5400_000).toISOString(),
      reasonForVisit: 'Telehealth Follow-Up',
      status: 'Scheduled'
    },
    {
      id: 102,
      patientId: 2,
      patientName: 'Priya Nair',
      providerId: 1,
      providerName: 'Dr. Meera Sharma',
      startTimeUtc: new Date(Date.now() + 7200_000).toISOString(),
      endTimeUtc: new Date(Date.now() + 9000_000).toISOString(),
      reasonForVisit: 'Annual Wellness Visit',
      status: 'CheckedIn'
    },
    {
      id: 103,
      patientId: 3,
      patientName: 'Daniel Brooks',
      providerId: 2,
      providerName: 'Dr. Rohan Mehta',
      startTimeUtc: new Date(Date.now() + 10800_000).toISOString(),
      endTimeUtc: new Date(Date.now() + 12600_000).toISOString(),
      reasonForVisit: 'Blood Pressure Review',
      status: 'Scheduled'
    }
  ] as unknown as Appointment[];

  private mockEncounters: Encounter[] = [
    {
      id: 201,
      patientId: 1,
      providerId: 1,
      appointmentId: 101,
      encounterDateUtc: new Date(Date.now() - 86400_000 * 3).toISOString(),
      chiefComplaint: 'Seasonal allergy & mild cough',
      clinicalNotes: 'Vitals stable. Advised antihistamine regimen and telehealth check-in in 7 days.'
    }
  ] as unknown as Encounter[];

  // Dashboard
  getDashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard`).pipe(
      catchError(() =>
        of({
          totalPatients: this.mockPatients.length,
          totalAppointments: this.mockAppointments.length,
          upcomingAppointments: this.mockAppointments.length,
          todayAppointments: this.mockAppointments.length,
          totalEncounters: this.mockEncounters.length,
          recentAppointments: this.mockAppointments
        } as unknown as DashboardSummary)
      )
    );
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

    return this.http.get<PagedResult<Patient>>(`${this.baseUrl}/patients`, { params }).pipe(
      catchError(() => {
        const term = search.trim().toLowerCase();
        const filtered = term
          ? this.mockPatients.filter((p: any) =>
              `${p.firstName} ${p.lastName} ${p.mrn} ${p.email}`.toLowerCase().includes(term)
            )
          : this.mockPatients;
        const start = (pageNumber - 1) * pageSize;
        const items = filtered.slice(start, start + pageSize);
        return of({
          items,
          totalCount: filtered.length,
          pageNumber,
          pageSize,
          totalPages: Math.max(1, Math.ceil(filtered.length / pageSize))
        } as unknown as PagedResult<Patient>);
      })
    );
  }

  getPatientById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/patients/${id}`).pipe(
      catchError(() =>
        of((this.mockPatients.find((p: any) => p.id === id) ?? this.mockPatients[0]) as Patient)
      )
    );
  }

  createPatient(payload: Partial<Patient>): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, payload).pipe(
      catchError(() => {
        const newPatient = {
          id: Math.max(0, ...this.mockPatients.map((p: any) => p.id ?? 0)) + 1,
          mrn: `MRN-${1000 + this.mockPatients.length + 1}`,
          ...payload
        } as unknown as Patient;
        this.mockPatients = [newPatient, ...this.mockPatients];
        return of(newPatient);
      })
    );
  }

  updatePatient(id: number, payload: Partial<Patient>): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/patients/${id}`, payload).pipe(
      catchError(() => {
        this.mockPatients = this.mockPatients.map((p: any) =>
          p.id === id ? { ...p, ...payload } : p
        );
        return of((this.mockPatients.find((p: any) => p.id === id) ?? payload) as Patient);
      })
    );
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
    const pageNumber = filters.pageNumber ?? 1;
    const pageSize = filters.pageSize ?? 10;

    let params = new HttpParams()
      .set('sortBy', filters.sortBy ?? 'StartTimeUtc')
      .set('sortDir', filters.sortDir ?? 'ASC')
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    if (filters.patientId) params = params.set('patientId', filters.patientId);
    if (filters.providerId) params = params.set('providerId', filters.providerId);
    if (filters.status) params = params.set('status', filters.status);

    return this.http.get<PagedResult<Appointment>>(`${this.baseUrl}/appointments`, { params }).pipe(
      catchError(() => {
        let filtered = [...this.mockAppointments];
        if (filters.patientId) {
          filtered = filtered.filter((a: any) => a.patientId === filters.patientId);
        }
        if (filters.providerId) {
          filtered = filtered.filter((a: any) => a.providerId === filters.providerId);
        }
        if (filters.status) {
          filtered = filtered.filter((a: any) => a.status === filters.status);
        }
        const start = (pageNumber - 1) * pageSize;
        const items = filtered.slice(start, start + pageSize);
        return of({
          items,
          totalCount: filtered.length,
          pageNumber,
          pageSize,
          totalPages: Math.max(1, Math.ceil(filtered.length / pageSize))
        } as unknown as PagedResult<Appointment>);
      })
    );
  }

  createAppointment(payload: {
    patientId: number;
    providerId: number;
    startTimeUtc: string;
    endTimeUtc: string;
    reasonForVisit: string;
  }): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.baseUrl}/appointments`, payload).pipe(
      catchError(() => {
        const id = Math.max(100, ...this.mockAppointments.map((a: any) => a.id ?? 0)) + 1;
        const patient: any = this.mockPatients.find((p: any) => p.id === payload.patientId);
        this.mockAppointments = [
          {
            id,
            patientName: patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${payload.patientId}`,
            providerName: payload.providerId === 1 ? 'Dr. Meera Sharma' : 'Dr. Rohan Mehta',
            status: 'Scheduled',
            ...payload
          } as unknown as Appointment,
          ...this.mockAppointments
        ];
        return of({ id });
      })
    );
  }

  cancelAppointment(id: number, cancellationReason?: string): Observable<void> {
    return this.http
      .post<void>(`${this.baseUrl}/appointments/${id}/cancel`, {
        id,
        cancellationReason: cancellationReason || null
      })
      .pipe(
        catchError(() => {
          this.mockAppointments = this.mockAppointments.map((a: any) =>
            a.id === id ? { ...a, status: 'Cancelled', cancellationReason: cancellationReason || null } : a
          );
          return of(void 0);
        })
      );
  }

  // Encounters
  getPatientEncounters(patientId: number): Observable<Encounter[]> {
    return this.http.get<Encounter[]>(`${this.baseUrl}/encounters/patient/${patientId}`).pipe(
      catchError(() => of(this.mockEncounters.filter((e: any) => e.patientId === patientId)))
    );
  }

  createEncounter(payload: {
    patientId: number;
    providerId: number;
    appointmentId?: number | null;
    encounterDateUtc: string;
    chiefComplaint: string;
    clinicalNotes: string;
  }): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.baseUrl}/encounters`, payload).pipe(
      catchError(() => {
        const id = Math.max(200, ...this.mockEncounters.map((e: any) => e.id ?? 0)) + 1;
        this.mockEncounters = [{ id, ...payload } as unknown as Encounter, ...this.mockEncounters];
        return of({ id });
      })
    );
  }
}