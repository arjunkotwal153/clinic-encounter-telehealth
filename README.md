<div align="center">

<!-- ==================== 3D ANIMATED WAVE HERO HEADER ==================== -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,45:0284c7,100:06b6d4&height=230&section=header&text=ClinicEncounter&fontSize=64&fontColor=ffffff&fontAlignY=38&desc=US%20Healthcare%20EHR%20%26%20Telehealth%20Console&descSize=22&descAlignY=60&animation=fadeIn" width="100%" alt="ClinicEncounter Banner"/>

<!-- ==================== LIVE TYPING TRANSITION SUBTITLE ==================== -->
<a href="https://git.io/typing-svg">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=22&duration=2800&pause=900&color=06B6D4&center=true&vCenter=true&multiline=false&repeat=true&width=780&height=48&lines=HIPAA-Aware+RBAC+Architecture+%F0%9F%9B%A1%EF%B8%8F;Angular+22+%2B+Signals+%E2%9A%A1+.NET+11+Clean+Architecture;2-Step+MFA+%2B+15-Min+Inactivity+Auto-Lock+%F0%9F%94%92;Built+with+Passion+by+Kamlesh+Singh+Kotwal+%E2%9C%A8" alt="Typing SVG" />
</a>

<br/>

<!-- ==================== 3D-STYLE ANIMATED BADGES ==================== -->
<p>
  <img src="https://img.shields.io/badge/Angular-22.3-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular 22.3"/>
  <img src="https://img.shields.io/badge/.NET-11.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt=".NET 11.0"/>
  <img src="https://img.shields.io/badge/EF_Core-11.0.1-68217A?style=for-the-badge&logo=dotnet&logoColor=white" alt="EF Core 11"/>
  <img src="https://img.shields.io/badge/SQL_Server-Relational-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white" alt="SQL Server"/>
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6"/>
  <img src="https://img.shields.io/badge/HIPAA-Aware_Design-0EA5E9?style=for-the-badge&logo=shield&logoColor=white" alt="HIPAA Aware"/>
</p>

<!-- ==================== AUTHOR CALLOUT ==================== -->
<p>
  <img src="https://img.shields.io/badge/Crafted_By-Kamlesh_Singh_Kotwal-0f172a?style=for-the-badge&labelColor=06b6d4&logo=github&logoColor=white" alt="Made by Kamlesh Singh Kotwal"/>
  <img src="https://img.shields.io/badge/Architecture-Clean_%2B_CQRS-10b981?style=for-the-badge&logo=azuredevops&logoColor=white" alt="Clean Architecture"/>
  <img src="https://img.shields.io/badge/Data_Mode-100%25_Synthetic_Demo-f59e0b?style=for-the-badge&logo=databricks&logoColor=white" alt="Synthetic Demo"/>
</p>

<!-- ==================== QUICK NAV LINKS ==================== -->
<p>
  <a href="#-project-overview">Overview</a> •
  <a href="#-tech-stack--what-built-this-project">Tech Stack</a> •
  <a href="#-system-architecture-live-flow">Architecture</a> •
  <a href="#-rbac-security-matrix">RBAC Matrix</a> •
  <a href="#-key-features-implemented">Features</a> •
  <a href="#-rest-api-endpoints-httplocalhost5161api">API</a> •
  <a href="#-healthcare-rules-regulations--glossary">HIPAA Glossary</a> •
  <a href="#-getting-started-run-locally">Run Locally</a>
</p>

</div>

---

> [!WARNING]
> **Portfolio & Synthetic Data Notice:** All patients, appointments, lab summaries, audit entries, and credentials in this repository are **100% synthetic demo data**. Security safeguards (MFA, RBAC, 15-minute idle lock, and audit logging) are implemented as interactive workflows to demonstrate US healthcare architecture and HIPAA compliance concepts — **not certified production healthcare infrastructure**.

---

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Stethoscope.png" width="44" height="44" alt="Stethoscope 3D"/>
  <h2>1. Project Overview</h2>
</div>

**ClinicEncounter** is a modern, full-stack, enterprise-grade **US Healthcare EHR & Telehealth Console** engineered around:
- **Role-Based Access Control (RBAC)** with strict route & view enforcement
- **HIPAA Minimum-Necessary Data Isolation** across four distinct user personas
- **Two-Step Multi-Factor Authentication (MFA)** with live TOTP verification
- **Clean Architecture + CQRS** backend powered by **.NET 11.0**, **EF Core 11**, and **SQL Server**

Every role experiences a completely tailored workspace, navigation rail, KPI dashboard, and data boundary:

| 3D Persona | Role | Primary Scope & Responsibilities | HIPAA Boundary |
| :---: | :--- | :--- | :--- |
| <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Shield.png" width="32"/> | **Admin** *(Hospital Governance)* | Multi-clinic facilities, provider rosters, clinic-wide appointment pipelines & third-party **BAA** vendor compliance | Cannot write clinical SOAP notes |
| <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/People/Health%20Worker.png" width="32"/> | **Doctor** *(Clinician Workspace)* | Virtual Waiting Room with live admission, **assigned visits only** (`Dr. Meera Sharma`), **SOAP Encounter Notes** | Scoped to assigned clinician visits |
| <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Credit%20Card.png" width="32"/> | **Billing** *(Revenue & Coding)* | **CPT / ICD-10** codes, claim queue, and read-only appointment status verification | **No access** to sensitive clinical SOAP notes |
| <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/People/Person%20Raising%20Hand.png" width="32"/> | **Patient** *(Private Portal)* | Own visits only (`Aarav Gill`, `MRN-1001`), telehealth consent, **My Reports** (labs, summaries, prescriptions) | **Zero access** to staff directories or other patients |

<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%"/>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Hammer%20and%20Wrench.png" width="44" height="44" alt="Tech Stack 3D"/>
  <h2>2. Tech Stack &amp; What Built This Project</h2>
</div>

<div align="center">
  <img src="https://skillicons.dev/icons?i=angular,ts,html,css,dotnet,cs,vscode,git,github&theme=dark&perline=9" alt="Tech Stack Icons"/>
</div>

<br/>

### Complete Technology Breakdown

| Layer | Technology / Package | Exact Version | Purpose in ClinicEncounter |
| :--- | :--- | :---: | :--- |
| **Frontend Framework** | Angular (Standalone Components) | `^22.3.0` | Modular, lazy-ready, high-performance SPA shell |
| **State Management** | Angular Signals (`signal`, `computed`) | Built-in | Zero-boilerplate reactive RBAC, 15-min timer, live filters & audit log |
| **Language** | TypeScript | `~6.0.2` | Strictly typed healthcare DTOs, models & services |
| **Reactive Streams** | RxJS | `~7.8.0` | HTTP calls & router navigation event filtering |
| **Authentication UX** | Reactive Forms + 2-Step MFA | Built-in | Credential step → 6-digit TOTP verification (`123456`) |
| **Motion & Media** | `@lottiefiles/dotlottie-wc` | `^0.12.4` | Animated `.lottie` medical hero illustration (`/medical-login.lottie`) |
| **Optical Glass FX** | `RealGlassService` | Custom | Liquid-glass refraction, chromatic aberration & glare effects |
| **Global Search** | `ActivatedRoute` + Query Params (`?q=`) | Built-in | `Ctrl+K` / `Cmd+K` topbar shortcut with live table filtering |
| **Styling System** | Custom CSS Design Tokens | Custom | Crisp enterprise light theme & responsive split-panel shell |
| **Frontend Testing** | Vitest + jsdom | `^5.0.0` | Fast unit testing & component verification |
| **Backend Runtime** | ASP.NET Core Web API (.NET) | `net11.0` | High-performance REST API with OpenAPI specification |
| **Architecture** | Clean Architecture + CQRS | Custom | Separated `Domain`, `Application`, `Infrastructure`, and `Api` layers |
| **Validation** | FluentValidation + DI Extensions | `12.2.0` | Request command validation before handler execution |
| **ORM & Data Access** | Entity Framework Core + SqlClient | `11.0.1` | Relational mapping (`Patients`, `Providers`, `Appointments`, `Encounters`) |
| **Database** | SQL Server + Stored Procedure | Relational | Structured storage + `dbo.usp_GetAppointmentsPaged` for paged reads |
| **Error Handling** | `ExceptionHandlingMiddleware` | Custom | Centralized API exception formatting & safe error responses |
| **API Docs** | `Microsoft.AspNetCore.OpenApi` | `11.0.1` | Built-in OpenAPI schema generation in Development |

<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%"/>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Building%20Construction.png" width="44" height="44" alt="Architecture 3D"/>
  <h2>3. System Architecture (Live Flow)</h2>
</div>

```mermaid
flowchart LR
    subgraph Client ["Angular 22 Frontend (localhost:4200)"]
        UI["Standalone Components<br/>Login / Dashboard / Patients<br/>Appointments / Encounters / My Reports"]
        SIG["Angular Signals<br/>RoleService (RBAC)<br/>15-Min Auto-Lock & Audit Log"]
        FX["dotLottie + RealGlass FX"]
        API_SVC["HealthcareApiService<br/>HttpClient + ?q= Search"]
    end

    subgraph Backend [".NET 11 Clean Architecture API (localhost:5161)"]
        MW["ExceptionHandlingMiddleware<br/>+ CORS (AngularClient)"]
        CTRL["ASP.NET Core Controllers<br/>Dashboard | Patients<br/>Appointments | Encounters"]
        VAL["FluentValidation 12.2<br/>Command Validators"]
        CQRS["Application Layer<br/>CQRS Commands & Queries"]
        DOM["Domain Entities<br/>Patient | Provider<br/>Appointment | Encounter"]
    end

    subgraph DB ["SQL Server Persistence"]
        EF["EF Core 11 DbContext<br/>(Writes & Standard Reads)"]
        SP["Stored Procedure<br/>dbo.usp_GetAppointmentsPaged"]
    end

    UI --> SIG
    UI --> FX
    UI --> API_SVC
    API_SVC -->|"REST / JSON"| MW
    MW --> CTRL
    CTRL --> VAL
    VAL --> CQRS
    CQRS --> DOM
    CQRS --> EF
    CQRS --> SP
```

<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%"/>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Locked.png" width="44" height="44" alt="RBAC Lock 3D"/>
  <h2>4. RBAC Security Matrix</h2>
</div>

Implemented via `RoleService` (Angular Signals + `localStorage` persistence) and enforced by `enforceRoleRoute()` in `app.ts`:

| Feature / Route | 🛡️ Admin | 🩺 Doctor | 💳 Billing | 👤 Patient |
| :--- | :---: | :---: | :---: | :---: |
| **Dashboard View** (`/dashboard`) | Governance & BAA | Clinician & Waiting Room | CPT / Claims Queue | Personal Portal |
| **Facilities & Provider Roster** | ✅ Full | ❌ Hidden | ❌ Hidden | ❌ Hidden |
| **Patients Directory (PHI)** (`/patients`) | ✅ Full | ✅ Full | 🔸 Read-Only | ❌ Blocked |
| **Appointments** (`/appointments`) | ✅ All Clinic | 🔸 Assigned Only | 🔸 Read-Only Status | 🔸 Own Visits Only |
| **Encounters & SOAP Notes** (`/encounters`) | ❌ Blocked | ✅ Full Access | ❌ Blocked | ❌ Blocked |
| **My Reports** (`/my-reports`) | ❌ Hidden | ❌ Hidden | ❌ Hidden | ✅ Own Records Only |
| **Compliance Hub Modal** *(Audit / TLS / Data)* | ✅ Full | ✅ Full | ✅ Full | ✅ Full |
| **15-Min Inactivity Auto-Lock** | ✅ Active | ✅ Active | ✅ Active | ✅ Active |

<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%"/>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Sparkles.png" width="44" height="44" alt="Sparkles 3D"/>
  <h2>5. Key Features Implemented</h2>
</div>

<table>
  <tr>
    <td width="50%" valign="top">
      <h3><img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Key.png" width="24"/> Two-Step Secure Login + MFA</h3>
      <ul>
        <li>Split-panel responsive login pairing credentials with animated <code>/medical-login.lottie</code> hero media.</li>
        <li>Quick Demo SSO buttons (<b>Admin</b>, <b>Doctor</b>, <b>Patient</b>) or manual email/password entry.</li>
        <li>6-digit TOTP verification step with resend cooldown timer (Demo code: <code>123456</code>).</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Stopwatch.png" width="24"/> 15-Minute HIPAA Auto-Lock</h3>
      <ul>
        <li>Global listeners (<code>mousemove</code>, <code>keydown</code>, <code>click</code>) continuously reset the live topbar countdown (<code>Session 15:00</code>).</li>
        <li>Visual warning state when under <b>2 minutes</b> (<code>120s</code>) remaining.</li>
        <li>Automatic full-screen privacy lock overlay at <code>00:00</code> (instant demo lock button also included).</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3><img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Shield.png" width="24"/> Interactive Compliance Hub Modal</h3>
      <ul>
        <li><b>Audit Trail (On):</b> Live chronological feed recording every role switch & simulated ePHI read event with timestamp and source IP.</li>
        <li><b>Encryption (TLS):</b> Displays transport security (<code>TLS 1.3</code>), at-rest encryption (<code>AES-256</code>), and MFA posture.</li>
        <li><b>Data Mode (Synthetic):</b> Explicit transparency indicator confirming zero real patient information.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Magnifying%20Glass%20Tilted%20Left.png" width="24"/> Global Search (<code>Ctrl + K</code>)</h3>
      <ul>
        <li>Press <code>Ctrl + K</code> (or <code>Cmd + K</code>) from anywhere to focus & select the search input.</li>
        <li>Routes dynamically based on active role & context (<code>/patients?q=...</code>, <code>/appointments?q=...</code>, <code>/encounters?q=...</code>).</li>
        <li>Press <code>Escape</code> to close modals or blur the search bar cleanly.</li>
      </ul>
    </td>
  </tr>
</table>

<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%"/>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Link.png" width="44" height="44" alt="API 3D"/>
  <h2>6. REST API Endpoints (<code>http://localhost:5161/api</code>)</h2>
</div>

| Method | Endpoint | Handler / Storage | Purpose |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | `GetDashboardQueryHandler` | Role-ready clinic telemetry & summary metrics |
| `GET` | `/api/patients` | `GetPatientsQueryHandler` | Paginated, sortable & searchable patient directory |
| `GET` | `/api/patients/{id}` | `GetPatientByIdQueryHandler` | Retrieve single patient demographics & MRN |
| `POST` | `/api/patients` | `CreatePatientCommandHandler` | Create new patient (validated via FluentValidation) |
| `PUT` | `/api/patients/{id}` | `UpdatePatientCommandHandler` | Update existing patient record |
| `GET` | `/api/appointments` | `dbo.usp_GetAppointmentsPaged` | High-speed SQL stored procedure paged appointment query |
| `POST` | `/api/appointments` | `CreateAppointmentCommandHandler` | Schedule visit with conflict-checking validation |
| `POST` | `/api/appointments/{id}/cancel` | `CancelAppointmentCommandHandler` | Cancel appointment with optional reason |
| `GET` | `/api/encounters/patient/{patientId}` | `GetPatientEncountersQueryHandler` | Fetch clinical encounters for a patient |
| `POST` | `/api/encounters` | `CreateEncounterCommandHandler` | Record new clinical SOAP encounter note |

<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%"/>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Open%20Book.png" width="44" height="44" alt="Glossary 3D"/>
  <h2>7. Healthcare Rules, Regulations &amp; Glossary</h2>
</div>

A complete reference of every **US healthcare regulation, clinical standard, and security term** implemented or demonstrated inside **ClinicEncounter**:

| Term | Full Form | Definition & What It Means in ClinicEncounter |
| :--- | :--- | :--- |
| **HIPAA** | Health Insurance Portability and Accountability Act | US federal law protecting sensitive patient health information from unauthorized disclosure without consent or knowledge. Guides the entire UX, privacy lock, and data isolation architecture. |
| **PHI / ePHI** | Protected Health Information / Electronic PHI | Any identifiable health data (name, MRN, appointment reason, lab results, clinical notes). Marked with **PHI** indicators in the sidebar so staff know when sensitive data is displayed. |
| **RBAC** | Role-Based Access Control | Restricting screens, actions, and datasets strictly by job role (`Admin`, `Doctor`, `Billing`, `Patient`). Implemented via `RoleService` Signals & `enforceRoleRoute()` guards. |
| **Minimum Necessary** | HIPAA Minimum Necessary Standard | Users must only access the *least* amount of PHI required to perform their job — **Billing** sees CPT codes only, **Admin** sees operations/BAAs, **Doctor** sees assigned clinical charts, **Patient** sees only themselves. |
| **MFA / 2FA** | Multi-Factor Authentication | Requiring a second independent factor (6-digit authenticator TOTP code) after password entry to mitigate stolen-credential breaches. Enforced on the split-panel login screen. |
| **BAA** | Business Associate Agreement | Mandatory HIPAA contract signed with any third-party vendor that creates, receives, maintains, or transmits ePHI (cloud hosting, video telehealth gateway, AI tools). Tracked inside the **Admin** dashboard. |
| **Audit Trail** | Immutable ePHI Access Log | Chronological record capturing *who* accessed *what* resource, *when*, and from which *IP* — vital for compliance audits & breach investigations (HIPAA recommends **6-year** documentation retention). |
| **Inactivity Auto-Lock** | Automatic Logoff Safeguard (HIPAA §164.312(a)(2)(iii)) | Technical safeguard terminating or locking unattended clinical workstations. Demonstrated via the live **15:00** countdown timer with red alert at `02:00` and privacy lock screen at `00:00`. |
| **FHIR R4** | Fast Healthcare Interoperability Resources (Release 4) | Modern HL7 REST/JSON standard used across US healthcare systems to securely exchange EHR records, labs, and patient summaries between apps. |
| **SOAP Note** | Subjective, Objective, Assessment, Plan | Standardized clinical documentation format used by physicians to capture patient symptoms (S), exam findings (O), diagnosis (A), and treatment plan (P) inside **Encounters**. |
| **ICD-10** | International Classification of Diseases, 10th Rev. | Standardized diagnosis codes (e.g., `I10` Essential Hypertension, `Z00.00` General Adult Wellness) used for charting, analytics, and insurance claims. |
| **CPT** | Current Procedural Terminology | Standardized AMA billing codes describing medical procedures and visit complexity (e.g., `99213`, `99214`) visible to **Billing** without exposing private notes. |
| **MRN** | Medical Record Number | Unique clinic-assigned identifier per patient (e.g., `MRN-1001` for `Aarav Gill`) ensuring accurate record matching and strict portal isolation. |
| **TLS 1.3 / AES-256** | Transport Layer Security / Advanced Encryption Standard | Industry-standard cryptographic controls protecting ePHI **in transit** over networks (`TLS 1.3`) and **at rest** inside databases/storage (`AES-256`). Highlighted in the Compliance Hub modal. |

<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%"/>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/File%20Folder.png" width="44" height="44" alt="Folder 3D"/>
  <h2>8. Project Structure</h2>
</div>

<details open>
<summary><b>Click to expand / collapse full repository tree</b></summary>

```text
Healthcare/
├── backend/
│   ├── HealthcareSystem.slnx
│   └── src/
│       ├── Domain/
│       │   ├── Entities/
│       │   │   ├── Patient.cs
│       │   │   ├── Provider.cs
│       │   │   ├── Appointment.cs
│       │   │   └── Encounter.cs
│       │   ├── common/BaseEntity.cs
│       │   └── constants/AppointmentStatus.cs
│       ├── Application/
│       │   ├── Appointments/Queries/GetAppointmentsPagedQuery.cs
│       │   ├── Dashboard/GetDashboardQuery.cs
│       │   ├── Encounters/EncounterFeatures.cs
│       │   ├── Patients/ (Commands, DTOs, Queries)
│       │   └── Common/ (Interfaces, PagedResult)
│       ├── Infrastructure/
│       │   ├── DependencyInjection.cs
│       │   └── Persistence/
│       │       ├── ApplicationDbContext.cs       # EF Core 11 DbContext
│       │       └── AppointmentReadRepository.cs  # dbo.usp_GetAppointmentsPaged
│       └── Api/
│           ├── Controllers/
│           │   ├── DashboardController.cs
│           │   ├── PatientsController.cs
│           │   ├── AppointmentsController.cs
│           │   └── EncountersController.cs
│           ├── Middleware/ExceptionHandlingMiddleware.cs
│           └── Program.cs                        # DI, CORS, OpenAPI, CQRS
│
└── frontend/
    ├── public/
    │   ├── doctor-hero.png
    │   ├── favicon.ico
    │   └── medical-login.lottie                  # Animated Lottie hero asset
    └── src/app/
        ├── core/
        │   ├── models/healthcare.models.ts
        │   └── services/
        │       ├── healthcare-api.service.ts     # REST API client
        │       ├── realglass.service.ts          # Liquid glass optical FX
        │       └── role.service.ts               # Shared RBAC Signals
        ├── features/
        │   ├── auth/login.component.ts           # Split-panel Login + 6-digit MFA
        │   ├── dashboard/dashboard.component.ts  # 4 distinct role dashboards
        │   ├── appointments/appointments.component.ts
        │   ├── patients/patients.component.ts
        │   ├── encounters/encounters.component.ts # Doctor-only SOAP notes
        │   └── patient-portal/patient-reports.component.ts
        ├── app.ts / app.html / app.css           # Shell, guards, timer & Compliance modal
        └── app.routes.ts
```

</details>

<img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%"/>

<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Rocket.png" width="44" height="44" alt="Rocket 3D"/>
  <h2>9. Getting Started (Run Locally)</h2>
</div>

### Prerequisites
- **Node.js 18+** & **npm**
- **Angular CLI** (`npm install -g @angular/cli`)
- **.NET 11 SDK** *(for running the backend API)*
- **SQL Server** *(configured in `backend/src/Api/appsettings.json`)*

### 1️⃣ Start the Backend API (`.NET 11`)
```bash
cd backend/src/Api
dotnet restore
dotnet run
```
> API runs on **`http://localhost:5161`** (OpenAPI enabled in Development).

### 2️⃣ Start the Frontend (`Angular 22`)
```bash
cd frontend
npm install
ng serve
```
> Open **`http://localhost:4200/login`** in your browser.

### 3️⃣ Demo Credentials
| Field | Value |
| :--- | :--- |
| **Email** | Pre-filled via Quick SSO (`Admin`, `Doctor`, `Patient`) or manual role selector |
| **Password** | `Demo@1234` *(any 6+ character password accepted in demo mode)* |
| **MFA (TOTP) Code** | `123456` |

| Role | Demo Identity | Scoped Demo Account |
| :--- | :--- | :--- |
| **Admin** | Hospital Governance | `admin@clinicencounter.local` |
| **Doctor** | Dr. Meera Sharma | `dr.sharma@clinicencounter.local` |
| **Billing** | Revenue & Coding | `billing@clinicencounter.local` |
| **Patient** | Aarav Gill (`MRN-1001`) | `aarav.gill@patient.local` |

---

<div align="center">

<img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Symbols/Sparkling%20Heart.png" width="42" height="42" alt="Heart 3D"/>

<h3>Designed &amp; Engineered by <b>Kamlesh Singh Kotwal</b></h3>
<p><i>Built for modern US Healthcare UX, Clean Architecture, RBAC Engineering &amp; HIPAA-Aware System Design.</i></p>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:06b6d4,55:0284c7,100:0f172a&height=120&section=footer&animation=fadeIn" width="100%" alt="Footer Wave"/>

</div>
