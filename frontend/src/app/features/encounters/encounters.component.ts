import { AfterViewInit, ChangeDetectorRef, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HealthcareApiService } from '../../core/services/healthcare-api.service';
import { RealGlassService } from '../../core/services/realglass.service';

@Component({
  selector: 'app-encounters',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="shell">
      <header class="topbar">
        <div class="breadcrumb">
          <span class="dot"></span>
          <span>ClinicEncounter</span>
          <span class="sep">/</span>
          <strong>Encounters</strong>
        </div>

        <div class="top-actions">
          <span class="live-pill"><span class="pulse"></span> {{ encounters().length }} loaded</span>
          <a routerLink="/dashboard" class="btn-ghost">← Dashboard</a>
          <a routerLink="/appointments" class="btn-primary">Appointments</a>
        </div>
      </header>

      <div class="sub-header">
        <h1>Clinical Encounters</h1>
        <span class="updated">Record visit notes, chief complaints, and view patient encounter history</span>
      </div>

      <div *ngIf="successMsg()" class="toast success">{{ successMsg() }}</div>
      <div *ngIf="errorMsg()" class="toast error">{{ errorMsg() }}</div>

      <section class="panel">
        <div class="panel-head">
          <div>
            <h3>Record New Encounter</h3>
            <small>Optionally link an Appointment ID to mark the visit completed</small>
          </div>
          <span class="chip">Clinical note</span>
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
            <label>Appointment ID (optional)</label>
            <input type="number" formControlName="appointmentId" placeholder="Leave blank if walk-in" />
          </div>
          <div class="field">
            <label>Encounter Date (UTC) *</label>
            <input type="datetime-local" formControlName="encounterDateUtc" />
          </div>
          <div class="field field-wide">
            <label>Chief Complaint *</label>
            <input formControlName="chiefComplaint" placeholder="Fever, fatigue, follow-up checkup..." />
          </div>
          <div class="field field-wide">
            <label>Clinical Notes *</label>
            <textarea rows="3" formControlName="clinicalNotes" placeholder="Diagnosis, treatment plan, medications, follow-up instructions..."></textarea>
          </div>
          <div class="actions">
            <button type="submit" class="btn-submit" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving...' : 'Save Encounter' }}
            </button>
          </div>
        </form>
      </section>

      <div class="toolbar">
        <div class="search-wrap">
          <span class="search-icon">⌕</span>
          <input type="number" [(ngModel)]="lookupPatientId" placeholder="Enter Patient ID to load history..." />
        </div>
        <button class="btn-submit" (click)="loadHistory()">Load History</button>
      </div>

      <section class="table-card">
        <div *ngIf="loading()" class="state-box">Loading encounter history...</div>

        <div *ngIf="!loading() && encounters().length === 0" class="empty">
          No encounters found for Patient #{{ lookupPatientId }}.
        </div>

        <div *ngIf="!loading() && encounters().length > 0" class="encounter-list">
          <article class="enc-card" *ngFor="let e of encounters()">
            <div class="enc-head">
              <div class="enc-title">
                <span class="id-badge">#{{ e.id }}</span>
                <strong>{{ e.chiefComplaint }}</strong>
                <span *ngIf="e.appointmentId" class="appt-chip">Appt #{{ e.appointmentId }}</span>
              </div>
              <span class="muted small">{{ e.encounterDateUtc | date:'medium' }}</span>
            </div>
            <p class="enc-meta">
              Patient #{{ e.patientId }} • Provider #{{ e.providerId }}
            </p>
            <p *ngIf="e.clinicalNotes" class="enc-notes">{{ e.clinicalNotes }}</p>
          </article>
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
    .field-wide { grid-column: 1 / -1; }
    .field label { display: block; font-size: 0.78rem; color: #94a3b8; margin-bottom: 0.3rem; }
    input, textarea {
      width: 100%; padding: 0.5rem 0.7rem; background: #0e1015; color: #f1f5f9;
      border: 1px solid #262a36; border-radius: 8px; font-size: 0.85rem; outline: none;
      font-family: inherit;
    }
    input:focus, textarea:focus { border-color: #3b82f6; }
    .actions { display: flex; align-items: flex-end; }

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
    .btn-primary {
      text-decoration: none; color: #0b0d12; background: #f8fafc;
      padding: 0.48rem 0.9rem; border-radius: 8px; font-size: 0.82rem; font-weight: 600;
    }

    .toolbar { display: flex; gap: 0.6rem; margin-bottom: 1rem; align-items: center; }
    .search-wrap {
      flex: 1; max-width: 340px; display: flex; align-items: center; gap: 0.5rem;
      background: #14161b; border: 1px solid #242833; border-radius: 8px; padding: 0 0.7rem;
    }
    .search-wrap input { border: none; background: transparent; padding: 0.5rem 0; }
    .search-icon { color: #64748b; }

    .table-card { background: #14161b; border: 1px solid #242833; border-radius: 12px; overflow: hidden; }
    .encounter-list { display: flex; flex-direction: column; }
    .enc-card { padding: 1rem 1.15rem; border-bottom: 1px solid #1e222b; }
    .enc-card:last-child { border-bottom: none; }
    .enc-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
    .enc-title { display: flex; align-items: center; gap: 0.55rem; color: #f8fafc; font-size: 0.92rem; }
    .id-badge {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.74rem; color: #a78bfa; background: rgba(139,92,246,0.14);
      padding: 0.18rem 0.45rem; border-radius: 6px;
    }
    .appt-chip {
      font-size: 0.72rem; color: #60a5fa; background: rgba(59,130,246,0.14);
      padding: 0.15rem 0.45rem; border-radius: 999px;
    }
    .enc-meta { margin: 0.45rem 0 0; font-size: 0.78rem; color: #94a3b8; }
    .enc-notes { margin: 0.55rem 0 0; font-size: 0.84rem; color: #cbd5e1; line-height: 1.5; }
    .muted { color: #94a3b8; }
    .small { font-size: 0.76rem; }
    .empty, .state-box { padding: 2rem; text-align: center; color: #64748b; font-size: 0.85rem; }
  `]
})
export class EncountersComponent implements OnInit, AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(HealthcareApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly realGlass = inject(RealGlassService);

  encounters = signal<any[]>([]);
  loading = signal(false);
  saving = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  lookupPatientId = 1;

  form = this.fb.group({
    patientId: [1, [Validators.required, Validators.min(1)]],
    providerId: [1, [Validators.required, Validators.min(1)]],
    appointmentId: [null as number | null],
    encounterDateUtc: [new Date().toISOString().slice(0, 16), Validators.required],
    chiefComplaint: ['', [Validators.required, Validators.maxLength(300)]],
    clinicalNotes: ['', Validators.required]
  });

  ngOnInit(): void {
    this.loadHistory();
  }

  ngAfterViewInit(): void {
    this.applyGlass();
  }

  private applyGlass(): void {
    setTimeout(() => {
      this.realGlass.applyToSelector('.panel, .table-card', { borderRadius: 12 });
    }, 400);
  }

  loadHistory(): void {
    if (!this.lookupPatientId) return;
    this.loading.set(true);
    (this.api as any).getPatientEncounters(this.lookupPatientId).subscribe({
      next: (res: any) => {
        this.encounters.set(Array.isArray(res) ? res : (res?.items ?? []));
        this.loading.set(false);
        this.cdr.detectChanges();
        this.applyGlass();
      },
      error: () => {
        this.errorMsg.set('Failed to load encounter history.');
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

    const v = this.form.getRawValue();
    this.api.createEncounter({
      patientId: Number(v.patientId),
      providerId: Number(v.providerId),
      appointmentId: v.appointmentId ? Number(v.appointmentId) : null,
      encounterDateUtc: new Date(v.encounterDateUtc!).toISOString(),
      chiefComplaint: v.chiefComplaint ?? '',
      clinicalNotes: v.clinicalNotes ?? ''
    }).subscribe({
      next: () => {
        this.successMsg.set('Encounter saved.');
        this.saving.set(false);
        this.lookupPatientId = Number(v.patientId);
        this.form.patchValue({ chiefComplaint: '', clinicalNotes: '', appointmentId: null });
        this.loadHistory();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to save encounter.');
        this.saving.set(false);
        this.cdr.detectChanges();
      }
    });
  }
}