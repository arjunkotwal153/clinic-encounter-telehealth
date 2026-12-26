import { Injectable, computed, signal } from '@angular/core';

export type UserRole = 'Admin' | 'Doctor' | 'Billing' | 'Patient';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly storageKey = 'clinic_demo_role';
  readonly activeRole = signal<UserRole>(this.readInitialRole());

  // Scoped identities for HIPAA minimum-necessary demo isolation
  readonly currentPatientName = 'Aarav Gill';
  readonly currentPatientMrn = 'MRN-1001';
  readonly currentDoctorName = 'Dr. Meera Sharma';

  readonly activeUserEmail = computed(() => {
    switch (this.activeRole()) {
      case 'Doctor': return 'dr.sharma@clinicencounter.local';
      case 'Billing': return 'billing@clinicencounter.local';
      case 'Patient': return 'aarav.gill@patient.local';
      default: return 'admin@clinicencounter.local';
    }
  });

  setRole(role: UserRole): void {
    this.activeRole.set(role);
    localStorage.setItem(this.storageKey, role);
  }

  private readInitialRole(): UserRole {
    const saved = localStorage.getItem(this.storageKey);
    if (saved === 'Admin' || saved === 'Doctor' || saved === 'Billing' || saved === 'Patient') {
      return saved;
    }
    return 'Admin';
  }
}