import { AfterViewInit, ChangeDetectorRef, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HealthcareApiService } from '../../core/services/healthcare-api.service';
import { Patient } from '../../core/models/healthcare.models';
import { RealGlassService } from '../../core/services/realglass.service';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="shell">
      <header class="topbar">
        <div class="breadcrumb">
          <span class="dot"></span>
          <span>ClinicEncounter</span>
          <span class="sep">/</span>
          <strong>Patients</strong>
        </div>

        <div class="top-actions">
          <span class="live-pill"><span class="pulse"></span> {{ totalCount() }} active</span>
          <a routerLink="/dashboard" class="btn-ghost">← Dashboard</a>
          <a routerLink="/appointments" class="btn-primary">+ Appointment</a>
        </div>
      </header>

      <div class="sub-header">
        <h1>Patient Directory</h1>
        <span class="updated">Search, register, and update clinic patient records</span>
      </div>

      <div *ngIf="successMsg()" class="toast success">{{ successMsg() }}</div>
      <div *ngIf="errorMsg()" class="toast error">{{ errorMsg() }}</div>

      <section class="panel">
        <div class="panel-head">
          <div>
            <h3>{{ editingId ? 'Edit Patient #' + editingId : 'Register New Patient' }}</h3>
            <small>{{ editingId ? 'Update details and save changes' : 'Fill required fields marked with *' }}</small>
          </div>
          <span class="chip">{{ editingId ? 'Editing mode' : 'New record' }}</span>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form-grid">
          <div *ngIf="!editingId" class="field">
            <label>MRN *</label>
            <input formControlName="medicalRecordNumber" placeholder="MRN-1004" />
            <small class="val-err" *ngIf="form.controls.medicalRecordNumber.touched && form.controls.medicalRecordNumber.invalid">
              Required (max 32 chars)
            </small>
          </div>
          <div class="field">
            <label>First Name *</label>
            <input formControlName="firstName" placeholder="Aarav" />
          </div>
          <div class="field">
            <label>Last Name *</label>
            <input formControlName="lastName" placeholder="Gill" />
          </div>
          <div class="field">
            <label>Date of Birth *</label>
            <input type="date" formControlName="dateOfBirth" />
          </div>
          <div class="field">
            <label>Gender *</label>
            <select formControlName="gender">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div class="field">
            <label>Phone *</label>
            <input formControlName="phone" placeholder="+91 98765 43210" />
          </div>
          <div class="field">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="patient&#64;example.com" />
          </div>
          <div class="field">
            <label>Address</label>
            <input formControlName="address" placeholder="Street, City" />
          </div>
          <div class="actions">
            <button type="submit" class="btn-submit" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving...' : (editingId ? 'Update Patient' : 'Register Patient') }}
            </button>
            <button type="button" *ngIf="editingId" class="btn-ghost" (click)="resetForm()">Cancel</button>
          </div>
        </form>
      </section>

      <div class="toolbar">
        <div class="search-wrap">
          <span class="search-icon">⌕</span>
          <input
            [(ngModel)]="search"
            (keyup.enter)="page = 1; loadPatients()"
            placeholder="Search by name, MRN, or phone..."
          />
        </div>
        <button class="btn-ghost" (click)="page = 1; loadPatients()">Search</button>
        <select [(ngModel)]="sortBy" (change)="loadPatients()">
          <option value="LastName">Sort: Last Name</option>
          <option value="FirstName">Sort: First Name</option>
          <option value="mrn">Sort: MRN</option>
          <option value="createdAt">Sort: Created Date</option>
        </select>
        <select [(ngModel)]="sortDir" (change)="loadPatients()">
          <option value="ASC">Ascending</option>
          <option value="DESC">Descending</option>
        </select>
      </div>

      <section class="table-card">
        <div *ngIf="loading()" class="state-box">Loading patients...</div>

        <div class="table-wrap" *ngIf="!loading()">
          <table class="table">
            <thead>
              <tr>
                <th>MRN</th>
                <th>Patient</th>
                <th>DOB</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Email</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of patients()">
                <td><span class="mrn-badge">{{ p.medicalRecordNumber }}</span></td>
                <td>
                  <div class="person-cell">
                    <span class="avatar">{{ p.firstName.charAt(0) }}{{ p.lastName.charAt(0) }}</span>
                    <strong>{{ p.fullName }}</strong>
                  </div>
                </td>
                <td class="muted">{{ p.dateOfBirth }}</td>
                <td><span class="gender-pill">{{ p.gender }}</span></td>
                <td class="muted">{{ p.phone }}</td>
                <td class="muted">{{ p.email || '—' }}</td>
                <td style="text-align: right;">
                  <button class="btn-edit" (click)="editPatient(p)">Edit</button>
                </td>
              </tr>
              <tr *ngIf="patients().length === 0">
                <td colspan="7" class="empty">No patients found matching your search.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pagination">
          <span class="muted">Showing page {{ page }} of {{ totalPages() || 1 }} ({{ totalCount() }} total records)</span>
          <div class="page-btns">
            <button class="btn-ghost" [disabled]="page <= 1" (click)="page = page - 1; loadPatients()">← Previous</button>
            <button class="btn-ghost" [disabled]="page >= totalPages()" (click)="page = page + 1; loadPatients()">Next →</button>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      background: #0d0e11;
      color: #f1f5f9;
      min-height: calc(100vh - 56px);
    }

    .shell { padding: 1rem 1.25rem 2.5rem; }

    .topbar {
      display: flex; align-items: center; justify-content: space-between; gap: 1rem;
      padding: 0.7rem 1rem; background: #14161b; border: 1px solid #242833;
      border-radius: 12px; margin-bottom: 1.25rem; flex-wrap: wrap;
    }
    .breadcrumb { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; color: #94a3b8; }
    .breadcrumb strong { color: #f8fafc; }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: #3b82f6; box-shadow: 0 0 10px #3b82f6; }
    .sep { color: #475569; }
    .top-actions { display: flex; align-items: center; gap: 0.6rem; }
    .live-pill {
      display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.78rem;
      color: #4ade80; background: rgba(34, 197, 94, 0.12); border: 1px solid rgba(34, 197, 94, 0.28);
      padding: 0.3rem 0.6rem; border-radius: 999px;
    }
    .pulse { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; }

    .sub-header { margin-bottom: 1rem; }
    .sub-header h1 { margin: 0; font-size: 1.35rem; font-weight: 600; color: #f8fafc; }
    .updated { font-size: 0.8rem; color: #64748b; }

    .toast { padding: 0.7rem 1rem; border-radius: 10px; margin-bottom: 1rem; font-size: 0.85rem; border: 1px solid; }
    .toast.success { background: rgba(34,197,94,0.12); color: #4ade80; border-color: rgba(34,197,94,0.3); }
    .toast.error { background: rgba(239,68,68,0.12); color: #f87171; border-color: rgba(239,68,68,0.3); }

    .panel {
      background: #14161b; border: 1px solid #242833; border-radius: 12px;
      padding: 1.15rem; margin-bottom: 1.1rem;
    }
    .panel-head { display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem; }
    .panel-head h3 { margin: 0; font-size: 0.98rem; color: #f8fafc; }
    .panel-head small { color: #64748b; font-size: 0.76rem; }
    .chip {
      font-size: 0.74rem; color: #94a3b8; background: #191c23; border: 1px solid #272c38;
      padding: 0.2rem 0.55rem; border-radius: 999px;
    }

    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; }
    .field label { display: block; font-size: 0.78rem; color: #94a3b8; margin-bottom: 0.3rem; }
    input, select {
      width: 100%; padding: 0.5rem 0.7rem; background: #0e1015; color: #f1f5f9;
      border: 1px solid #262a36; border-radius: 8px; font-size: 0.85rem; outline: none;
    }
    input:focus, select:focus { border-color: #3b82f6; }
    .val-err { color: #f87171; font-size: 0.72rem; margin-top: 0.2rem; display: block; }
    .actions { display: flex; gap: 0.5rem; align-items: flex-end; }

    .btn-submit {
      padding: 0.52rem 1rem; background: #f8fafc; color: #0b0d12;
      border: none; border-radius: 8px; font-size: 0.83rem; font-weight: 600; cursor: pointer;
    }
    .btn-submit:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn-ghost {
      text-decoration: none; display: inline-flex; align-items: center; gap: 0.35rem;
      color: #e2e8f0; background: #1c1f27; border: 1px solid #2c3140;
      padding: 0.46rem 0.85rem; border-radius: 8px; font-size: 0.82rem; font-weight: 500; cursor: pointer;
    }
    .btn-ghost:disabled { opacity: 0.4; cursor: not-allowed; }
    .btn-primary {
      text-decoration: none; color: #0b0d12; background: #f8fafc;
      padding: 0.48rem 0.9rem; border-radius: 8px; font-size: 0.82rem; font-weight: 600;
    }
    .btn-edit {
      background: rgba(59,130,246,0.14); color: #60a5fa; border: 1px solid rgba(59,130,246,0.3);
      padding: 0.32rem 0.7rem; border-radius: 6px; font-size: 0.78rem; font-weight: 500; cursor: pointer;
    }
    .btn-edit:hover { background: rgba(59,130,246,0.24); }

    .toolbar { display: flex; gap: 0.6rem; margin-bottom: 1rem; flex-wrap: wrap; align-items: center; }
    .search-wrap {
      flex: 1; min-width: 240px; display: flex; align-items: center; gap: 0.5rem;
      background: #14161b; border: 1px solid #242833; border-radius: 8px; padding: 0 0.7rem;
    }
    .search-wrap input { border: none; background: transparent; padding: 0.5rem 0; }
    .search-icon { color: #64748b; }
    .toolbar select { width: auto; min-width: 155px; background: #14161b; border-color: #242833; }

    .table-card { background: #14161b; border: 1px solid #242833; border-radius: 12px; overflow: hidden; }
    .table-wrap { overflow-x: auto; }
    .table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    .table th {
      text-align: left; padding: 0.75rem 1rem; font-size: 0.75rem; font-weight: 600;
      text-transform: uppercase; letter-spacing: 0.04em; color: #64748b;
      background: #111318; border-bottom: 1px solid #222630;
    }
    .table td {
      padding: 0.8rem 1rem; border-bottom: 1px solid #1d212a; color: #e2e8f0; vertical-align: middle;
    }
    .table tbody tr:hover { background: #181b22; }
    .table tbody tr:last-child td { border-bottom: none; }

    .mrn-badge {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.76rem; color: #a78bfa; background: rgba(139,92,246,0.14);
      padding: 0.2rem 0.45rem; border-radius: 6px;
    }
    .person-cell { display: flex; align-items: center; gap: 0.65rem; }
    .avatar {
      width: 30px; height: 30px; border-radius: 50%; background: #262b38; color: #60a5fa;
      display: grid; place-items: center; font-size: 0.72rem; font-weight: 700; flex-shrink: 0;
    }
    .gender-pill {
      font-size: 0.74rem; color: #94a3b8; background: #1c202a;
      border: 1px solid #2a303f; padding: 0.18rem 0.5rem; border-radius: 999px;
    }
    .muted { color: #94a3b8; }
    .empty { text-align: center; color: #64748b; padding: 2rem !important; }
    .state-box { padding: 2rem; text-align: center; color: #94a3b8; }

    .pagination {
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;
      padding: 0.8rem 1rem; background: #111318; border-top: 1px solid #222630; font-size: 0.8rem;
    }
    .page-btns { display: flex; gap: 0.45rem; }
  `]
})
export class PatientsComponent implements OnInit, AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(HealthcareApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly realGlass = inject(RealGlassService);

  patients = signal<Patient[]>([]);
  totalCount = signal(0);
  totalPages = signal(1);
  loading = signal(false);
  saving = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  search = '';
  sortBy = 'LastName';
  sortDir = 'ASC';
  page = 1;
  pageSize = 10;
  editingId: number | null = null;

  form = this.fb.group({
    medicalRecordNumber: ['', [Validators.required, Validators.maxLength(32)]],
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    dateOfBirth: ['', Validators.required],
    gender: ['Male', Validators.required],
    phone: ['', [Validators.required, Validators.maxLength(30)]],
    email: ['', Validators.email],
    address: ['', Validators.maxLength(300)]
  });

  ngOnInit(): void {
    this.loadPatients();
  }

  ngAfterViewInit(): void {
    this.applyGlass();
  }

  private applyGlass(): void {
    setTimeout(() => {
      this.realGlass.applyToSelector('.panel, .table-card', { borderRadius: 12 });
    }, 400);
  }

  loadPatients(): void {
    this.loading.set(true);
    this.api.getPatients(this.search, this.sortBy, this.sortDir, this.page, this.pageSize).subscribe({
      next: (res) => {
        this.patients.set(res.items);
        this.totalCount.set(res.totalCount);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
        this.cdr.detectChanges();
        this.applyGlass();
      },
      error: () => {
        this.errorMsg.set('Failed to load patients.');
        this.loading.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.successMsg.set('');
    this.errorMsg.set('');

    const value = this.form.getRawValue();
    const payload = {
      medicalRecordNumber: value.medicalRecordNumber ?? '',
      firstName: value.firstName ?? '',
      lastName: value.lastName ?? '',
      dateOfBirth: value.dateOfBirth ?? '',
      gender: value.gender ?? 'Male',
      phone: value.phone ?? '',
      email: value.email || null,
      address: value.address || null
    };

    const req = this.editingId
      ? this.api.updatePatient(this.editingId, payload)
      : this.api.createPatient(payload);

    req.subscribe({
      next: () => {
        this.successMsg.set(this.editingId ? 'Patient updated.' : 'Patient registered.');
        this.saving.set(false);
        this.resetForm();
        this.loadPatients();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Operation failed.');
        this.saving.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  editPatient(p: Patient): void {
    this.editingId = p.id;
    this.form.patchValue({
      medicalRecordNumber: p.medicalRecordNumber,
      firstName: p.firstName,
      lastName: p.lastName,
      dateOfBirth: p.dateOfBirth,
      gender: p.gender,
      phone: p.phone,
      email: p.email ?? '',
      address: p.address ?? ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  resetForm(): void {
    this.editingId = null;
    this.form.reset({ gender: 'Male' });
  }
}