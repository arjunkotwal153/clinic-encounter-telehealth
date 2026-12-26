import { ChangeDetectorRef, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HealthcareApiService } from '../../core/services/healthcare-api.service';
import { RoleService } from '../../core/services/role.service';
import { Appointment, DashboardSummary } from '../../core/models/healthcare.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div *ngIf="loading()" class="state-box">Loading workspace...</div>
    <div *ngIf="error()" class="state-box error">{{ error() }}</div>

    @if (!loading() && summary(); as s) {
      @switch (activeRole()) {

        <!-- ===================== 1. DOCTOR DASHBOARD ===================== -->
        @case ('Doctor') {
          <div class="sub-header">
            <div class="title-row">
              <div>
                <h1>Clinician Workspace — {{ roleService.currentDoctorName }}</h1>
                <p class="subtitle">Virtual waiting room, assigned visits &amp; SOAP documentation queue</p>
              </div>
              <a routerLink="/encounters" class="btn btn-primary">+ Write SOAP Note</a>
            </div>
          </div>

          <div class="kpi-grid kpi-3">
            <div class="kpi-card kpi-inner">
              <div class="kpi-head"><span>My Assigned Visits</span><span class="badge badge-scheduled">Doctor</span></div>
              <div class="kpi-value tabular-nums">{{ doctorAppointments().length }}</div>
              <div class="kpi-trend blue">● Filtered to {{ roleService.currentDoctorName }}</div>
            </div>
            <div class="kpi-card kpi-inner">
              <div class="kpi-head"><span>Waiting Room</span><span class="badge badge-waiting">Live</span></div>
              <div class="kpi-value tabular-nums">{{ waitingAdmitted() ? 0 : 1 }}</div>
              <div class="kpi-trend purple">● {{ waitingAdmitted() ? 'Patient in consultation' : '1 patient ready to admit' }}</div>
            </div>
            <div class="kpi-card kpi-inner">
              <div class="kpi-head"><span>Pending SOAP Notes</span><span class="badge badge-completed">EHR</span></div>
              <div class="kpi-value tabular-nums">{{ doctorScheduledCount() }}</div>
              <div class="kpi-trend green">● ICD-10 / CPT ready</div>
            </div>
          </div>

          <div class="two-col">
            <div class="panel panel-inner">
              <div class="panel-head">
                <div><h3>Virtual Waiting Room</h3><small>Encrypted WebRTC telehealth room</small></div>
                <span class="badge" [class.badge-completed]="waitingAdmitted()" [class.badge-waiting]="!waitingAdmitted()">
                  {{ waitingAdmitted() ? 'In Call' : 'Waiting' }}
                </span>
              </div>
              <div class="wait-box">
                <div class="avatar">{{ roleService.currentPatientName.charAt(0) }}</div>
                <div class="wait-info">
                  <strong>{{ roleService.currentPatientName }}</strong>
                  <small>Room #CE-4092 · Telehealth consent verified</small>
                </div>
                <button type="button" class="btn btn-primary btn-sm" (click)="waitingAdmitted.set(!waitingAdmitted())">
                  {{ waitingAdmitted() ? 'End Call' : 'Admit Patient' }}
                </button>
              </div>
            </div>

            <div class="panel panel-inner">
              <div class="panel-head">
                <div><h3>My Schedule</h3><small>Only visits assigned to you</small></div>
                <a routerLink="/appointments" class="view-all">View all →</a>
              </div>
              <div class="activity-row compact" *ngFor="let a of doctorAppointments()">
                <div class="activity-body">
                  <div class="activity-title"><strong>{{ a.patientName }}</strong></div>
                  <div class="activity-sub">{{ a.reasonForVisit }} · {{ a.startTimeUtc | date:'short' }}</div>
                </div>
                <span class="badge"
                  [class.badge-scheduled]="a.status === 'Scheduled'"
                  [class.badge-completed]="a.status === 'Completed'"
                  [class.badge-waiting]="a.status === 'Cancelled'">
                  {{ a.status }}
                </span>
              </div>
              <div *ngIf="doctorAppointments().length === 0" class="empty-mini">No appointments assigned to you.</div>
            </div>
          </div>
        }

        <!-- ===================== 2. BILLING DASHBOARD ===================== -->
        @case ('Billing') {
          <div class="sub-header">
            <div class="title-row">
              <div>
                <h1>Billing &amp; Coding Hub</h1>
                <p class="subtitle">Minimum-necessary access: CPT/ICD-10 codes &amp; claim statuses only (no clinical SOAP notes)</p>
              </div>
              <span class="badge badge-waiting">HIPAA Minimum Necessary</span>
            </div>
          </div>

          <div class="kpi-grid kpi-3">
            <div class="kpi-card kpi-inner">
              <div class="kpi-head"><span>Ready to Bill</span></div>
              <div class="kpi-value tabular-nums">{{ s.completedCount }}</div>
              <div class="kpi-trend green">● Completed encounters</div>
            </div>
            <div class="kpi-card kpi-inner">
              <div class="kpi-head"><span>Estimated Claims Value</span></div>
              <div class="kpi-value tabular-nums">$480</div>
              <div class="kpi-trend blue">● Based on CPT 99213/99214</div>
            </div>
            <div class="kpi-card kpi-inner">
              <div class="kpi-head"><span>Clinical Notes Access</span></div>
              <div class="kpi-value">Restricted</div>
              <div class="kpi-trend purple">● Protected by RBAC</div>
            </div>
          </div>

          <div class="panel table-wrap">
            <div class="panel-head pad-head">
              <div><h3>Claim &amp; Coding Queue</h3><small>Submit verified codes to clearinghouse</small></div>
              <span class="badge badge-completed">ICD-10 / CPT</span>
            </div>
            <table class="table">
              <thead>
                <tr>
                  <th>Patient MRN</th>
                  <th>CPT Code</th>
                  <th>ICD-10</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let c of billingClaims()">
                  <td><strong>{{ c.mrn }}</strong></td>
                  <td>{{ c.cpt }}</td>
                  <td>{{ c.icd10 }}</td>
                  <td class="tabular-nums">{{ c.amount }}</td>
                  <td>
                    <span class="badge"
                      [class.badge-completed]="c.status === 'Submitted'"
                      [class.badge-waiting]="c.status === 'Ready'">
                      {{ c.status }}
                    </span>
                  </td>
                  <td>
                    <button type="button" class="btn btn-sm" [disabled]="c.status === 'Submitted'" (click)="submitClaim(c.id)">
                      {{ c.status === 'Submitted' ? 'Done' : 'Submit Claim' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        }

        <!-- ===================== 3. PATIENT PORTAL ===================== -->
        @case ('Patient') {
          <div class="sub-header">
            <div class="title-row">
              <div>
                <h1>Welcome back, {{ roleService.currentPatientName }}</h1>
                <p class="subtitle">Your personal telehealth portal ({{ roleService.currentPatientMrn }}) — private records only</p>
              </div>
              <a routerLink="/my-reports" class="btn btn-primary">View My Reports</a>
            </div>
          </div>

          <div class="privacy-banner">
            <span class="badge badge-completed">Private View</span>
            <span>You can only view appointments, reports, and consent records belonging to <strong>{{ roleService.currentPatientName }}</strong>.</span>
          </div>

          <div class="two-col">
            <div class="panel panel-inner">
              <div class="panel-head">
                <div><h3>My Upcoming Appointments</h3><small>Strict patient isolation active</small></div>
                <a routerLink="/appointments" class="view-all">Manage →</a>
              </div>
              <div class="activity-row compact" *ngFor="let a of patientAppointments()">
                <div class="activity-body">
                  <div class="activity-title"><strong>{{ a.reasonForVisit }}</strong></div>
                  <div class="activity-sub">{{ a.providerName }} · {{ a.startTimeUtc | date:'medium' }}</div>
                </div>
                <span class="badge"
                  [class.badge-scheduled]="a.status === 'Scheduled'"
                  [class.badge-completed]="a.status === 'Completed'"
                  [class.badge-waiting]="a.status === 'Cancelled'">
                  {{ a.status }}
                </span>
              </div>
              <div *ngIf="patientAppointments().length === 0" class="empty-mini">
                No appointments scheduled for {{ roleService.currentPatientName }}.
              </div>
            </div>

            <div class="panel panel-inner">
              <div class="panel-head">
                <div><h3>Telehealth Consent &amp; Quick Access</h3><small>Required before joining video call</small></div>
              </div>
              <label class="consent-box">
                <input type="checkbox" [checked]="consentSigned()" (change)="consentSigned.set(!consentSigned())" />
                <span>I consent to receive care via encrypted telehealth (recording disabled by default).</span>
              </label>
              <div class="portal-actions">
                <a routerLink="/my-reports" class="btn btn-primary btn-sm">My Lab Results &amp; Summaries</a>
                <a routerLink="/appointments" class="btn btn-sm">Book New Visit</a>
              </div>
            </div>
          </div>
        }

        <!-- ===================== 4. ADMIN DASHBOARD ===================== -->
        @default {
          <div class="workspace">
            <section class="main-col">
              <div class="sub-header">
                <div class="title-row">
                  <div>
                    <h1>Admin Governance Overview</h1>
                    <p class="subtitle">Multi-facility operations, provider roster &amp; HIPAA compliance telemetry</p>
                  </div>
                  <div class="head-meta">
                    <span class="updated">Updated just now</span>
                    <span class="badge badge-live"><span class="live-dot"></span> Live</span>
                  </div>
                </div>
                <div class="page-tabs">
                  <span class="page-tab active">Summary</span>
                  <a routerLink="/patients" class="page-tab">Patients</a>
                  <a routerLink="/appointments" class="page-tab">Appointments</a>
                </div>
              </div>

              <div class="kpi-grid kpi-3">
                <div class="kpi-card kpi-inner">
                  <div class="kpi-head"><span>Registered patients</span></div>
                  <div class="kpi-value tabular-nums">{{ s.totalPatients }}</div>
                  <div class="kpi-trend green">● Active in directory</div>
                </div>
                <div class="kpi-card kpi-inner">
                  <div class="kpi-head"><span>Today's appointments</span></div>
                  <div class="kpi-value tabular-nums">{{ s.todaysAppointments }}</div>
                  <div class="kpi-trend blue">● Scheduled for today (UTC)</div>
                </div>
                <div class="kpi-card kpi-inner">
                  <div class="kpi-head"><span>Active facilities</span></div>
                  <div class="kpi-value tabular-nums">{{ facilities().length }}</div>
                  <div class="kpi-trend purple">● {{ providers().length }} credentialed providers</div>
                </div>
              </div>

              <div class="section-label">
                <span>Appointment Pipeline</span>
                <span class="chip tabular-nums">{{ totalAppointments() }} total</span>
              </div>
              <div class="pipeline-strip">
                <div class="pipe-item">
                  <span class="ring blue tabular-nums">{{ s.scheduledCount }}</span>
                  <div><strong>Scheduled</strong><small>Upcoming visits</small></div>
                </div>
                <div class="pipe-divider"></div>
                <div class="pipe-item">
                  <span class="ring green tabular-nums">{{ s.completedCount }}</span>
                  <div><strong>Completed</strong><small>Finished visits</small></div>
                </div>
                <div class="pipe-divider"></div>
                <div class="pipe-item">
                  <span class="ring red tabular-nums">{{ s.cancelledCount }}</span>
                  <div><strong>Cancelled</strong><small>Excluded from completed</small></div>
                </div>
              </div>

              <div class="section-label">
                <span>Facilities &amp; Providers</span>
                <span class="chip">{{ facilities().length }} active locations</span>
              </div>

              <div class="two-col">
                <div class="panel panel-inner">
                  <div class="panel-head">
                    <div><h3>Active Facilities</h3><small>Multi-clinic network overview</small></div>
                    <span class="badge badge-completed">Operational</span>
                  </div>
                  <div class="activity-row compact" *ngFor="let f of facilities()">
                    <div class="activity-body">
                      <div class="activity-title"><strong>{{ f.name }}</strong></div>
                      <div class="activity-sub">{{ f.id }} · {{ f.location }} · {{ f.providers }} provider(s)</div>
                    </div>
                    <span class="badge badge-online">{{ f.status }}</span>
                  </div>
                </div>

                <div class="panel panel-inner">
                  <div class="panel-head">
                    <div><h3>Provider Roster</h3><small>Active clinicians &amp; credentials</small></div>
                    <span class="badge badge-scheduled">RBAC Scoped</span>
                  </div>
                  <div class="activity-row compact" *ngFor="let p of providers()">
                    <div class="avatar">{{ p.name.charAt(4) }}</div>
                    <div class="activity-body">
                      <div class="activity-title"><strong>{{ p.name }}</strong></div>
                      <div class="activity-sub">{{ p.specialty }} · {{ p.facility }}</div>
                    </div>
                    <span class="badge badge-completed">{{ p.status }}</span>
                  </div>
                </div>
              </div>

              <div class="section-label">
                <span>Recent clinic activity</span>
                <a routerLink="/appointments" class="view-all">View all →</a>
              </div>
              <div class="activity-card">
                <div class="activity-row" *ngFor="let a of allAppointments().slice(0, 5)">
                  <div class="avatar">{{ a.patientName.charAt(0) }}</div>
                  <div class="activity-body">
                    <div class="activity-title">
                      <strong>{{ a.patientName }}</strong>
                      <span class="muted">with {{ a.providerName }}</span>
                    </div>
                    <div class="activity-sub">{{ a.reasonForVisit }} · {{ a.startTimeUtc | date:'medium' }}</div>
                  </div>
                  <span class="badge"
                    [class.badge-scheduled]="a.status === 'Scheduled'"
                    [class.badge-completed]="a.status === 'Completed'"
                    [class.badge-waiting]="a.status === 'Cancelled'">
                    {{ a.status }}
                  </span>
                </div>
              </div>
            </section>

            <aside class="side-col">
              <div class="profile-card">
                <div class="profile-banner"></div>
                <div class="profile-body">
                  <div class="profile-avatar">A</div>
                  <div class="profile-name-row">
                    <div>
                      <h2>ClinicEncounter</h2>
                      <p class="handle">{{ roleService.activeUserEmail() }}</p>
                    </div>
                    <span class="badge badge-online">Admin</span>
                  </div>
                  <div class="meta-grid">
                    <div><small>Database</small><strong>SQL Server</strong></div>
                    <div><small>Compliance</small><strong>HIPAA / FHIR</strong></div>
                  </div>
                  <div class="progress-block">
                    <div class="progress-head">
                      <span>Completion rate</span>
                      <strong class="tabular-nums">{{ completionRate() }}%</strong>
                    </div>
                    <div class="track">
                      <div class="fill" [style.width.%]="completionRate()"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="panel side-inner">
                <div class="panel-head">
                  <div><h3>BAA &amp; Vendor Tracker</h3><small>HIPAA third-party governance</small></div>
                </div>
                <div class="activity-row compact" *ngFor="let v of baaVendors()">
                  <div class="activity-body">
                    <div class="activity-title"><strong>{{ v.vendor }}</strong></div>
                    <div class="activity-sub">{{ v.scope }}</div>
                  </div>
                  <span
                    class="badge"
                    [class.badge-completed]="v.baa === 'Signed'"
                    [class.badge-waiting]="v.baa !== 'Signed'">
                    {{ v.baa }}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        }
      }
    }
  `,
  styles: [`
    :host { display: block; color: var(--text-primary); }
    .workspace { display: grid; grid-template-columns: minmax(0, 1fr) 312px; gap: 20px; align-items: start; }
    @media (max-width: 1120px) { .workspace { grid-template-columns: 1fr; } }
    .title-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 14px; }
    .title-row h1 { margin: 0; font-size: 21px; font-weight: 700; letter-spacing: -0.02em; }
    .subtitle { margin: 3px 0 0; font-size: 13px; color: var(--text-muted); }
    .head-meta { display: flex; align-items: center; gap: 10px; }
    .updated { font-size: 12px; color: var(--text-subtle); }
    .live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--red-600); }

    .kpi-grid { display: grid; gap: 14px; margin-bottom: 16px; }
    .kpi-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    @media (max-width: 780px) { .kpi-3 { grid-template-columns: 1fr; } }
    .kpi-inner { padding: 16px; }
    .kpi-head { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; font-weight: 500; color: var(--text-muted); }
    .kpi-value { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; margin: 10px 0 4px; }
    .kpi-trend { font-size: 11.5px; font-weight: 500; }
    .kpi-trend.green { color: var(--green-600); }
    .kpi-trend.blue { color: var(--blue-600); }
    .kpi-trend.purple { color: var(--purple-600); }

    .two-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    @media (max-width: 900px) { .two-col { grid-template-columns: 1fr; } }
    .panel-inner { padding: 16px; }
    .side-inner { padding: 16px; }
    .panel-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 12px; }
    .panel-head h3 { margin: 0; font-size: 14px; font-weight: 600; }
    .panel-head small { color: var(--text-muted); font-size: 11.5px; }
    .pad-head { padding: 14px 16px 0; }
    .table-wrap { overflow-x: auto; }

    .wait-box { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid var(--border-light); border-radius: var(--radius-md); background: var(--bg-subtle); }
    .wait-info { flex: 1; }
    .wait-info strong { display: block; font-size: 13px; }
    .wait-info small { color: var(--text-muted); font-size: 11.5px; }

    .privacy-banner {
      display: flex; align-items: center; gap: 10px; padding: 10px 14px; margin-bottom: 14px;
      background: var(--green-50); border: 1px solid #dcfce7; border-radius: var(--radius-md);
      font-size: 12.5px; color: #166534;
    }
    .consent-box { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; color: var(--text-secondary); padding: 12px; background: var(--bg-subtle); border-radius: var(--radius-sm); cursor: pointer; }
    .portal-actions { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }

    .section-label { display: flex; justify-content: space-between; align-items: center; margin: 18px 0 10px; font-size: 13px; font-weight: 600; }
    .chip { font-size: 11px; color: var(--text-muted); background: var(--bg-surface); border: 1px solid var(--border-default); padding: 2px 9px; border-radius: var(--radius-pill); }
    .view-all { text-decoration: none; font-size: 12px; font-weight: 500; color: var(--blue-600); }

    .pipeline-strip { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; }
    .pipe-item { display: flex; align-items: center; gap: 12px; flex: 1; }
    .pipe-item strong { display: block; font-size: 13px; font-weight: 600; }
    .pipe-item small { color: var(--text-muted); font-size: 11.5px; }
    .pipe-divider { width: 1px; height: 32px; background: var(--border-light); }
    .ring { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-size: 13px; font-weight: 700; border: 2px solid; }
    .ring.blue { border-color: var(--blue-600); color: var(--blue-600); background: var(--blue-50); }
    .ring.green { border-color: var(--green-600); color: var(--green-600); background: var(--green-50); }
    .ring.red { border-color: var(--red-600); color: var(--red-600); background: var(--red-50); }

    .activity-card { overflow: hidden; }
    .activity-row { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--border-light); }
    .activity-row.compact { padding: 10px 0; }
    .activity-row:last-child { border-bottom: none; }
    .avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--blue-50); color: var(--blue-600); display: grid; place-items: center; font-weight: 700; font-size: 12px; flex-shrink: 0; }
    .activity-body { flex: 1; min-width: 0; }
    .activity-title { font-size: 13px; }
    .muted { color: var(--text-muted); margin-left: 4px; font-weight: 400; }
    .activity-sub { font-size: 11.5px; color: var(--text-muted); margin-top: 2px; }
    .empty-mini { font-size: 12.5px; color: var(--text-muted); padding: 10px 0; }

    .side-col { display: flex; flex-direction: column; gap: 14px; }
    .profile-body { padding: 0 16px 16px; }
    .profile-name-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-top: 10px; }
    .profile-card h2 { margin: 0; font-size: 15px; font-weight: 700; }
    .handle { margin: 2px 0 0; font-size: 12px; color: var(--text-muted); }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
    .meta-grid > div { background: var(--bg-subtle); border: 1px solid var(--border-light); border-radius: var(--radius-sm); padding: 8px 10px; }
    .meta-grid small { display: block; font-size: 10.5px; color: var(--text-muted); }
    .meta-grid strong { font-size: 12.5px; font-weight: 600; }
    .progress-block { margin-top: 14px; }
    .progress-head { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-bottom: 6px; }
    .track { height: 7px; background: var(--bg-subtle); border-radius: var(--radius-pill); overflow: hidden; }
    .fill { height: 100%; background: linear-gradient(90deg, var(--blue-600), var(--purple-600)); }

    .state-box { padding: 32px; text-align: center; color: var(--text-muted); }
    .state-box.error { color: var(--red-600); background: var(--red-50); border: 1px solid #fee2e2; border-radius: var(--radius-md); }
    .btn-sm { padding: 5px 10px; font-size: 12px; text-decoration: none; }
  `]
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(HealthcareApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly roleService = inject(RoleService);

  readonly activeRole = this.roleService.activeRole;
  readonly waitingAdmitted = signal(false);
  readonly consentSigned = signal(true);

  readonly facilities = signal([
    { id: 'FAC-01', name: 'ClinicEncounter Main Center', location: 'Telehealth + Outpatient', providers: 2, status: 'Active' },
    { id: 'FAC-02', name: 'Northside Care Clinic', location: 'Specialty Consults', providers: 1, status: 'Active' }
  ]);

  readonly providers = signal([
    { name: 'Dr. Meera Sharma', specialty: 'Internal Medicine', facility: 'Main Center', status: 'Online' },
    { name: 'Dr. Rohan Verma', specialty: 'Neurology', facility: 'Northside Care', status: 'Active' }
  ]);

  readonly baaVendors = signal([
    { vendor: 'Cloud Hosting (SQL Server)', scope: 'ePHI Storage', baa: 'Signed' },
    { vendor: 'WebRTC Video Gateway', scope: 'Telehealth Stream', baa: 'Signed' },
    { vendor: 'AI Visit Summarizer', scope: 'Optional Drafts', baa: 'Pending Review' }
  ]);

  readonly billingClaims = signal([
    { id: 1, mrn: 'MRN-1001', cpt: '99213', icd10: 'Z00.00', amount: '$145.00', status: 'Ready' as 'Ready' | 'Submitted' },
    { id: 2, mrn: 'MRN-1002', cpt: '99214', icd10: 'I10', amount: '$210.00', status: 'Submitted' as 'Ready' | 'Submitted' },
    { id: 3, mrn: 'MRN-1003', cpt: '99212', icd10: 'G43.909', amount: '$125.00', status: 'Ready' as 'Ready' | 'Submitted' }
  ]);

  summary = signal<DashboardSummary | null>(null);
  allAppointments = signal<Appointment[]>([]);
  loading = signal(true);
  error = signal('');

  readonly doctorAppointments = computed(() =>
    this.allAppointments().filter(a => a.providerName === this.roleService.currentDoctorName)
  );

  readonly doctorScheduledCount = computed(() =>
    this.doctorAppointments().filter(a => a.status === 'Scheduled').length
  );

  readonly patientAppointments = computed(() =>
    this.allAppointments().filter(a => a.patientName === this.roleService.currentPatientName)
  );

  totalAppointments = computed(() => {
    const s = this.summary();
    return s ? s.scheduledCount + s.completedCount + s.cancelledCount : 0;
  });

  completionRate = computed(() => {
    const total = this.totalAppointments();
    const s = this.summary();
    return !s || total === 0 ? 0 : Math.round((s.completedCount / total) * 100);
  });

  submitClaim(id: number): void {
    this.billingClaims.update(list =>
      list.map(c => (c.id === id ? { ...c, status: 'Submitted' } : c))
    );
  }

  ngOnInit(): void {
    this.api.getDashboard().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: () => {
        this.error.set('Failed to load dashboard data. Make sure the backend API is running on port 5161.');
        this.loading.set(false);
        this.cdr.detectChanges();
      }
    });

    this.api.getAppointments({ pageNumber: 1, pageSize: 50, sortBy: 'StartTimeUtc', sortDir: 'DESC' }).subscribe({
      next: (res) => {
        this.allAppointments.set(res.items);
        this.cdr.detectChanges();
      }
    });
  }
}