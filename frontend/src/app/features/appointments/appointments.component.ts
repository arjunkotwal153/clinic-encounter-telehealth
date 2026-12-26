import { ChangeDetectorRef, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HealthcareApiService } from '../../core/services/healthcare-api.service';
import { RoleService } from '../../core/services/role.service';
import { Appointment } from '../../core/models/healthcare.models';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-head">
      <div>
        <h1>{{ activeRole() === 'Patient' ? 'My Appointments' : 'Appointment Schedule' }}</h1>
        <p class="subtitle">
          @if (activeRole() === 'Patient') {
            Private schedule for <strong>{{ roleService.currentPatientName }}</strong> ({{ roleService.currentPatientMrn }})
          } @else if (activeRole() === 'Doctor') {
            Visits assigned to <strong>{{ roleService.currentDoctorName }}</strong>
          } @else if (activeRole() === 'Billing') {
            Read-only visit status view for coding &amp; claims reconciliation
          } @else {
            Schedule visits, check provider availability, and manage cancellations
          }
        </p>
      </div>
      <div class="head-actions">
        <span class="badge badge-completed tabular-nums">{{ visibleAppointments().length }} shown</span>
        <a routerLink="/dashboard" class="btn">← Dashboard</a>
        @if (activeRole() === 'Admin' || activeRole() === 'Doctor') {
          <a routerLink="/encounters" class="btn btn-primary">+ Encounter</a>
        }
      </div>
    </div>

    @if (activeRole() === 'Patient') {
      <div class="privacy-banner">
        <span class="badge badge-completed">HIPAA Private View</span>
        <span>Showing only appointments belonging to <strong>{{ roleService.currentPatientName }}</strong>. Other patients' visits are hidden.</span>
      </div>
    }

    @if (successMsg()) {
      <div class="toast success">{{ successMsg() }}</div>
    }
    @if (errorMsg()) {
      <div class="toast error">{{ errorMsg() }}</div>
    }

    <!-- Schedule Form (Hidden for Billing role) -->
    @if (activeRole() !== 'Billing') {
      <section class="panel form-panel">
        <div class="panel-head">
          <div>
            <h3>{{ activeRole() === 'Patient' ? 'Request / Book a Visit' : 'Schedule New Appointment' }}</h3>
            <small>Overlapping slots for the same provider are automatically prevented</small>
          </div>
          <span class="chip">Live conflict check</span>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form-grid">
          <div class="field">
            <label>Patient ID *</label>
            <input type="number" formControlName="patientId" placeholder="1" />
          </div>
          <div class="field">
            <label>Provider ID *</label>
            <input type="number" formControlName="providerId" placeholder="1" />
          </div>
          <div class="field">
            <label>Start Time (UTC) *</label>
            <input type="datetime-local" formControlName="startTimeUtc" />
          </div>
          <div class="field">
            <label>End Time (UTC) *</label>
            <input type="datetime-local" formControlName="endTimeUtc" />
          </div>
          <div class="field field-wide">
            <label>Reason for Visit *</label>
            <input formControlName="reasonForVisit" placeholder="Follow-up checkup, lab review, consultation..." />
          </div>
          <div class="actions">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Scheduling...' : 'Book Appointment' }}
            </button>
          </div>
        </form>
      </section>
    }

    <!-- Filter Toolbar -->
    <div class="toolbar">
      <select [(ngModel)]="statusFilter" (change)="page = 1; loadAppointments()">
        <option value="">All Statuses</option>
        <option value="Scheduled">Scheduled</option>
        <option value="Completed">Completed</option>
        <option value="Cancelled">Cancelled</option>
      </select>
      <select [(ngModel)]="sortBy" (change)="loadAppointments()">
        <option value="StartTimeUtc">Sort: Start Time</option>
        <option value="Status">Sort: Status</option>
      </select>
      <select [(ngModel)]="sortDir" (change)="loadAppointments()">
        <option value="DESC">Newest First</option>
        <option value="ASC">Oldest First</option>
      </select>
      <button type="button" class="btn" (click)="loadAppointments()">Refresh</button>

      @if (searchTerm()) {
        <div class="active-search-chip">
          <span>Filtered by: <strong>"{{ searchTerm() }}"</strong></span>
          <button type="button" class="clear-btn" (click)="clearSearch()" title="Clear search">✕</button>
        </div>
      }
    </div>

    <!-- Appointments Table -->
    <section class="table-card">
      @if (loading()) {
        <div class="state-box">Loading appointments...</div>
      } @else {
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Provider</th>
                <th>Start (UTC)</th>
                <th>End (UTC)</th>
                <th>Reason</th>
                <th>Status</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (a of visibleAppointments(); track a.id) {
                <tr>
                  <td><span class="id-badge tabular-nums">#{{ a.id }}</span></td>
                  <td><strong>{{ a.patientName }}</strong></td>
                  <td class="muted">{{ a.providerName }}</td>
                  <td class="muted">{{ a.startTimeUtc | date:'medium' }}</td>
                  <td class="muted">{{ a.endTimeUtc | date:'shortTime' }}</td>
                  <td class="muted">{{ a.reasonForVisit }}</td>
                  <td>
                    <span
                      class="badge"
                      [class.badge-scheduled]="a.status === 'Scheduled'"
                      [class.badge-completed]="a.status === 'Completed'"
                      [class.badge-waiting]="a.status === 'Cancelled'">
                      {{ a.status }}
                    </span>
                  </td>
                  <td style="text-align: right;">
                    @if (a.status === 'Scheduled' && activeRole() !== 'Billing') {
                      <button type="button" class="btn-cancel" (click)="cancelAppointment(a.id)">
                        Cancel
                      </button>
                    } @else {
                      <span class="muted">—</span>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="empty">
                    No appointments match this role or search filter.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="pagination">
          <span class="muted tabular-nums">
            Showing page {{ page }} of {{ totalPages() || 1 }} ({{ visibleAppointments().length }} visible)
          </span>
          <div class="page-btns">
            <button type="button" class="btn" [disabled]="page <= 1" (click)="page = page - 1; loadAppointments()">← Previous</button>
            <button type="button" class="btn" [disabled]="page >= totalPages()" (click)="page = page + 1; loadAppointments()">Next →</button>
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    :host {
      display: block;
      color: var(--text-primary);
    }

    .page-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .page-head h1 {
      margin: 0;
      font-size: 21px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }
    .subtitle {
      margin: 3px 0 0;
      font-size: 13px;
      color: var(--text-muted);
    }
    .head-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .privacy-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      margin-bottom: 14px;
      background: var(--green-50);
      border: 1px solid #dcfce7;
      border-radius: var(--radius-md);
      font-size: 12.5px;
      color: #166534;
    }

    .toast {
      padding: 10px 14px;
      border-radius: var(--radius-md);
      margin-bottom: 14px;
      font-size: 13px;
      border: 1px solid;
    }
    .toast.success {
      background: var(--green-50);
      color: #166534;
      border-color: #bbf7d0;
    }
    .toast.error {
      background: var(--red-50);
      color: var(--red-600);
      border-color: #fecaca;
    }

    .form-panel {
      padding: 18px;
      margin-bottom: 16px;
    }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      margin-bottom: 14px;
    }
    .panel-head h3 {
      margin: 0;
      font-size: 14.5px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .panel-head small {
      color: var(--text-muted);
      font-size: 12px;
    }
    .chip {
      font-size: 11px;
      font-weight: 500;
      color: var(--text-muted);
      background: var(--bg-subtle);
      border: 1px solid var(--border-default);
      padding: 2px 9px;
      border-radius: var(--radius-pill);
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 12px;
    }
    .field-wide { grid-column: span 2; }
    @media (max-width: 720px) {
      .field-wide { grid-column: span 1; }
    }
    .field label {
      display: block;
      font-size: 12px;
      font-weight: 500;
      color: var(--text-secondary);
      margin-bottom: 4px;
    }
    .field input,
    .field select {
      width: 100%;
      padding: 7px 10px;
    }
    .actions {
      display: flex;
      align-items: flex-end;
    }

    .toolbar {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      flex-wrap: wrap;
      align-items: center;
    }
    .toolbar select {
      padding: 6px 10px;
      min-width: 150px;
    }

    .active-search-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: var(--radius-pill);
      background: var(--blue-50);
      border: 1px solid #bfdbfe;
      color: #1d4ed8;
      font-size: 12px;
    }
    .clear-btn {
      border: none;
      background: transparent;
      color: #1d4ed8;
      cursor: pointer;
      font-size: 12px;
      padding: 0 2px;
    }

    .table-wrap { overflow-x: auto; }
    .id-badge {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11.5px;
      font-weight: 600;
      color: #1d4ed8;
      background: var(--blue-50);
      border: 1px solid #bfdbfe;
      padding: 2px 7px;
      border-radius: 6px;
    }
    .muted { color: var(--text-muted); }
    .empty {
      text-align: center;
      color: var(--text-muted);
      padding: 28px !important;
    }
    .state-box {
      padding: 32px;
      text-align: center;
      color: var(--text-muted);
    }

    .btn-cancel {
      background: var(--red-50);
      color: var(--red-600);
      border: 1px solid #fecaca;
      padding: 4px 10px;
      border-radius: var(--radius-sm);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-cancel:hover {
      background: #fee2e2;
    }

    .pagination {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 14px;
      font-size: 12px;
    }
    .page-btns {
      display: flex;
      gap: 6px;
    }
  `]
})
export class AppointmentsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(HealthcareApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly roleService = inject(RoleService);

  readonly activeRole = this.roleService.activeRole;
  readonly rawAppointments = signal<Appointment[]>([]);
  readonly searchTerm = signal('');

  totalCount = signal(0);
  totalPages = signal(1);
  loading = signal(false);
  saving = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  statusFilter = '';
  sortBy = 'StartTimeUtc';
  sortDir = 'DESC';
  page = 1;
  pageSize = 25;

  // Enforce RBAC isolation + topbar ?q= search filtering
  readonly visibleAppointments = computed(() => {
    const role = this.activeRole();
    const q = this.searchTerm().trim().toLowerCase();

    let list = this.rawAppointments();

    if (role === 'Patient') {
      list = list.filter(a => a.patientName === this.roleService.currentPatientName);
    } else if (role === 'Doctor') {
      list = list.filter(a => a.providerName === this.roleService.currentDoctorName);
    }

    if (q) {
      list = list.filter(a =>
        a.patientName.toLowerCase().includes(q) ||
        a.providerName.toLowerCase().includes(q) ||
        (a.reasonForVisit ?? '').toLowerCase().includes(q) ||
        a.status.toLowerCase().includes(q)
      );
    }

    return list;
  });

  form = this.fb.group({
    patientId: [1, [Validators.required, Validators.min(1)]],
    providerId: [1, [Validators.required, Validators.min(1)]],
    startTimeUtc: ['', Validators.required],
    endTimeUtc: ['', Validators.required],
    reasonForVisit: ['', [Validators.required, Validators.maxLength(300)]]
  });

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const q = (params['q'] ?? '').toString();
      this.searchTerm.set(q);
    });

    this.loadAppointments();
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.router.navigate(['/appointments'], { queryParams: {} });
  }

  loadAppointments(): void {
    this.loading.set(true);
    this.api.getAppointments({
      status: this.statusFilter || undefined,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
      pageNumber: this.page,
      pageSize: this.pageSize
    }).subscribe({
      next: (res) => {
        this.rawAppointments.set(res.items);
        this.totalCount.set(res.totalCount);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMsg.set('Failed to load appointments.');
        this.loading.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.activeRole() === 'Billing') return;
    this.saving.set(true);
    this.successMsg.set('');
    this.errorMsg.set('');

    const v = this.form.getRawValue();
    this.api.createAppointment({
      patientId: Number(v.patientId),
      providerId: Number(v.providerId),
      startTimeUtc: new Date(v.startTimeUtc!).toISOString(),
      endTimeUtc: new Date(v.endTimeUtc!).toISOString(),
      reasonForVisit: v.reasonForVisit ?? ''
    }).subscribe({
      next: () => {
        this.successMsg.set('Appointment scheduled successfully.');
        this.saving.set(false);
        this.form.patchValue({ reasonForVisit: '' });
        this.loadAppointments();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to schedule appointment (possible time conflict).');
        this.saving.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  cancelAppointment(id: number): void {
    if (this.activeRole() === 'Billing') return;
    this.successMsg.set('');
    this.errorMsg.set('');
    this.api.cancelAppointment(id).subscribe({
      next: () => {
        this.successMsg.set(`Appointment #${id} cancelled.`);
        this.loadAppointments();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to cancel appointment.');
        this.cdr.detectChanges();
      }
    });
  }
}