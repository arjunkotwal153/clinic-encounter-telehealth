import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { RoleService, UserRole } from './core/services/role.service';

interface AuditEntry {
  time: string;
  role: string;
  action: string;
  resource: string;
  ip: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly roleService = inject(RoleService);
  private timerId: ReturnType<typeof setInterval> | null = null;
  private readonly idleLimitSeconds = 15 * 60; // 15-minute HIPAA session timeout

  @ViewChild('globalSearchInput') globalSearchInput?: ElementRef<HTMLInputElement>;

  // Route state
  readonly isLoginRoute = signal<boolean>(false);
  readonly currentPageTitle = signal<string>('Dashboard');
  readonly searchQuery = signal<string>('');

  // Shared RBAC Role
  readonly activeRole = this.roleService.activeRole;
  readonly roles: UserRole[] = ['Admin', 'Doctor', 'Billing', 'Patient'];

  // Compliance modal state
  readonly complianceModal = signal<'audit' | 'encryption' | 'synthetic' | null>(null);
  readonly demoAuditLogs = signal<AuditEntry[]>([
    { time: 'Just now', role: 'Admin', action: 'READ', resource: 'Dashboard Overview', ip: '127.0.0.1' },
    { time: '2m ago', role: 'Doctor', action: 'READ', resource: 'Appointment #1 (Aarav Gill)', ip: '127.0.0.1' },
    { time: '6m ago', role: 'Billing', action: 'EXPORT', resource: 'CPT Summary (99213)', ip: '127.0.0.1' },
    { time: '11m ago', role: 'Patient', action: 'READ', resource: 'Personal Portal Schedule', ip: '127.0.0.1' }
  ]);

  // Live 15-min inactivity timer
  readonly secondsRemaining = signal<number>(this.idleLimitSeconds);
  readonly sessionLocked = signal<boolean>(false);

  readonly formattedTimer = computed(() => {
    const total = this.secondsRemaining();
    const mins = Math.floor(total / 60).toString().padStart(2, '0');
    const secs = (total % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  });

  readonly timerWarning = computed(() => this.secondsRemaining() <= 120);

  readonly roleBadgeClass = computed(() => {
    switch (this.activeRole()) {
      case 'Admin': return 'badge-scheduled';
      case 'Doctor': return 'badge-completed';
      case 'Billing': return 'badge-waiting';
      case 'Patient': return 'badge-online';
    }
  });

  readonly roleSubtitle = computed(() => {
    switch (this.activeRole()) {
      case 'Admin': return 'Full Governance & Audit';
      case 'Doctor': return 'EHR, SOAP & Telehealth';
      case 'Billing': return 'CPT / ICD-10 Only';
      case 'Patient': return 'Personal Portal View';
    }
  });

  private readonly resetActivityBound = () => {
    if (!this.sessionLocked() && !this.isLoginRoute()) {
      this.secondsRemaining.set(this.idleLimitSeconds);
    }
  };

  @HostListener('window:keydown', ['$event'])
  handleGlobalKeydown(event: KeyboardEvent): void {
    if (this.isLoginRoute()) return;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.globalSearchInput?.nativeElement.focus();
      this.globalSearchInput?.nativeElement.select();
    }
    if (event.key === 'Escape') {
      if (this.complianceModal()) {
        this.closeCompliance();
      } else if (document.activeElement === this.globalSearchInput?.nativeElement) {
        this.globalSearchInput?.nativeElement.blur();
      }
    }
  }

  ngOnInit(): void {
    this.syncRouteState(this.router.url);

    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => this.syncRouteState(e.urlAfterRedirects));

    window.addEventListener('mousemove', this.resetActivityBound, { passive: true });
    window.addEventListener('keydown', this.resetActivityBound, { passive: true });
    window.addEventListener('click', this.resetActivityBound, { passive: true });

    this.timerId = setInterval(() => {
      if (this.sessionLocked() || this.isLoginRoute()) return;
      const next = this.secondsRemaining() - 1;
      if (next <= 0) {
        this.secondsRemaining.set(0);
        this.sessionLocked.set(true);
      } else {
        this.secondsRemaining.set(next);
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timerId) clearInterval(this.timerId);
    window.removeEventListener('mousemove', this.resetActivityBound);
    window.removeEventListener('keydown', this.resetActivityBound);
    window.removeEventListener('click', this.resetActivityBound);
  }

  onRoleChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as UserRole;
    this.roleService.setRole(value);
    this.secondsRemaining.set(this.idleLimitSeconds);
    this.enforceRoleRoute(value, this.router.url);

    this.demoAuditLogs.update(logs => [
      {
        time: 'Just now',
        role: value,
        action: 'ROLE_SWITCH',
        resource: `Active role changed to ${value}`,
        ip: '127.0.0.1'
      },
      ...logs.slice(0, 9)
    ]);
  }

  openCompliance(panel: 'audit' | 'encryption' | 'synthetic'): void {
    this.complianceModal.set(panel);
  }

  closeCompliance(): void {
    this.complianceModal.set(null);
  }

  lockNow(): void {
    this.sessionLocked.set(true);
  }

  unlockSession(): void {
    this.sessionLocked.set(false);
    this.secondsRemaining.set(this.idleLimitSeconds);
  }

  signOut(): void {
    this.complianceModal.set(null);
    this.sessionLocked.set(false);
    this.router.navigate(['/login']);
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  onSearchSubmit(event: Event): void {
    event.preventDefault();
    const q = this.searchQuery().trim();
    if (!q) return;

    const current = this.router.url;
    const role = this.activeRole();

    let target = '/patients';
    if (role === 'Patient' || current.includes('/appointments')) {
      target = '/appointments';
    } else if (current.includes('/encounters') && role === 'Doctor') {
      target = '/encounters';
    }

    this.router.navigate([target], { queryParams: { q } });
  }

  private syncRouteState(url: string): void {
    const onLogin = url.includes('/login');
    this.isLoginRoute.set(onLogin);
    if (onLogin) {
      this.sessionLocked.set(false);
      this.complianceModal.set(null);
      return;
    }

    this.updateTitle(url);
    this.enforceRoleRoute(this.activeRole(), url);
  }

  private enforceRoleRoute(role: UserRole, url: string): void {
    if (url.includes('/login')) return;
    if (role === 'Patient' && (url.includes('/patients') || url.includes('/encounters'))) {
      this.router.navigate(['/dashboard']);
    } else if (role !== 'Doctor' && url.includes('/encounters')) {
      this.router.navigate(['/dashboard']);
    }
  }

  private updateTitle(url: string): void {
    if (url.includes('/patients')) this.currentPageTitle.set('Patients');
    else if (url.includes('/appointments')) this.currentPageTitle.set('Appointments');
    else if (url.includes('/encounters')) this.currentPageTitle.set('Encounters');
    else if (url.includes('/my-reports')) this.currentPageTitle.set('My Reports');
    else if (url.includes('/compliance')) this.currentPageTitle.set('Compliance Hub');
    else this.currentPageTitle.set('Dashboard');
  }
}