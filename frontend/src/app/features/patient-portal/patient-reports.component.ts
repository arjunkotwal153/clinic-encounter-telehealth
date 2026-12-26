import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RoleService } from '../../core/services/role.service';

interface PatientReport {
  id: string;
  date: string;
  title: string;
  provider: string;
  category: 'Lab Result' | 'Visit Summary' | 'Prescription';
  status: 'Normal' | 'Reviewed' | 'Active';
  summary: string;
}

@Component({
  selector: 'app-patient-reports',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pr-head">
      <div>
        <h1>My Reports &amp; Visit Summaries</h1>
        <p class="subtitle">
          Private health records for <strong>{{ roleService.currentPatientName }}</strong>
          ({{ roleService.currentPatientMrn }}) — HIPAA protected view.
        </p>
      </div>
      <a routerLink="/dashboard" class="btn">← Back to Portal</a>
    </div>

    <div class="privacy-banner">
      <span class="badge badge-completed">Verified Identity</span>
      <span>Showing records belonging strictly to <strong>{{ roleService.currentPatientName }}</strong>. Other patients' records are hidden.</span>
    </div>

    <div class="reports-grid">
      @for (r of myReports(); track r.id) {
        <div class="panel report-card">
          <div class="rc-top">
            <span class="badge"
              [class.badge-scheduled]="r.category === 'Visit Summary'"
              [class.badge-completed]="r.category === 'Lab Result'"
              [class.badge-waiting]="r.category === 'Prescription'">
              {{ r.category }}
            </span>
            <span class="rc-date">{{ r.date }}</span>
          </div>
          <h3>{{ r.title }}</h3>
          <p class="rc-summary">{{ r.summary }}</p>
          <div class="rc-foot">
            <span class="rc-doc">{{ r.provider }}</span>
            <span class="badge badge-online">{{ r.status }}</span>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; color: var(--text-primary); }
    .pr-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 14px; }
    .pr-head h1 { margin: 0; font-size: 21px; font-weight: 700; letter-spacing: -0.02em; }
    .subtitle { margin: 3px 0 0; font-size: 13px; color: var(--text-muted); }
    .privacy-banner {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 14px; margin-bottom: 16px;
      background: var(--green-50); border: 1px solid #dcfce7; border-radius: var(--radius-md);
      font-size: 12.5px; color: #166534;
    }
    .reports-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; }
    .report-card { padding: 16px; display: flex; flex-direction: column; gap: 10px; }
    .rc-top { display: flex; justify-content: space-between; align-items: center; }
    .rc-date { font-size: 11.5px; color: var(--text-subtle); }
    .report-card h3 { margin: 0; font-size: 15px; font-weight: 600; color: var(--text-primary); }
    .rc-summary { margin: 0; font-size: 12.5px; color: var(--text-secondary); line-height: 1.5; flex: 1; }
    .rc-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid var(--border-light); }
    .rc-doc { font-size: 12px; color: var(--text-muted); }
  `]
})
export class PatientReportsComponent {
  readonly roleService = inject(RoleService);

  readonly myReports = signal<PatientReport[]>([
    {
      id: 'RPT-2041',
      date: 'Dec 24, 2026',
      title: 'Annual Wellness Consultation Summary',
      provider: 'Dr. Meera Sharma',
      category: 'Visit Summary',
      status: 'Reviewed',
      summary: 'Vitals within normal range (BP 118/76, HR 72 bpm). Continue regular exercise and hydration. Follow-up recommended in 6 months.'
    },
    {
      id: 'LAB-8832',
      date: 'Dec 18, 2026',
      title: 'Complete Blood Count (CBC) & Lipid Panel',
      provider: 'Dr. Meera Sharma',
      category: 'Lab Result',
      status: 'Normal',
      summary: 'Hemoglobin 14.2 g/dL, LDL 92 mg/dL, HDL 56 mg/dL, Fasting Glucose 88 mg/dL. All biomarkers within healthy reference intervals.'
    },
    {
      id: 'RX-1190',
      date: 'Dec 18, 2026',
      title: 'Vitamin D3 2000 IU (Daily Supplement)',
      provider: 'Dr. Meera Sharma',
      category: 'Prescription',
      status: 'Active',
      summary: 'Take 1 capsule orally once daily with food for 90 days. No known drug allergies recorded on file.'
    }
  ]);
}