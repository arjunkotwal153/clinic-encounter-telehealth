import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { PatientsComponent } from './features/patients/patients.component';
import { AppointmentsComponent } from './features/appointments/appointments.component';
import { EncountersComponent } from './features/encounters/encounters.component';
import { PatientReportsComponent } from './features/patient-portal/patient-reports.component';
import { LoginComponent } from './features/auth/login.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'patients', component: PatientsComponent },
  { path: 'appointments', component: AppointmentsComponent },
  { path: 'encounters', component: EncountersComponent },
  { path: 'my-reports', component: PatientReportsComponent },
  { path: 'login', component: LoginComponent },
  { path: '**', redirectTo: 'dashboard' }
];