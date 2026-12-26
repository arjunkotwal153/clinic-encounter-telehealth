export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface Patient {
  id: number;
  medicalRecordNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  medicalRecordNumber: string;
  providerId: number;
  providerName: string;
  providerSpecialty: string;
  startTimeUtc: string;
  endTimeUtc: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  reasonForVisit: string;
  createdAtUtc: string;
}

export interface Encounter {
  id: number;
  patientId: number;
  patientName: string;
  providerId: number;
  providerName: string;
  appointmentId?: number | null;
  encounterDateUtc: string;
  chiefComplaint: string;
  clinicalNotes: string;
  createdAtUtc: string;
}

export interface DashboardSummary {
  totalPatients: number;
  todaysAppointments: number;
  scheduledCount: number;
  completedCount: number;
  cancelledCount: number;
}