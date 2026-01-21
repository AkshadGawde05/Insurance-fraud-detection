# 🏥 SafetyFirst Insurance System - Complete Flowcharts & Architecture

## 📊 System Overview

```mermaid
graph TB
    subgraph "User Types"
        A[Super Admin]
        B[Insurance Company Manager]
        C[Operator]
        D[Customer]
        E[Workshop]
        F[Agent]
    end
    
    subgraph "Core System"
        G[Laravel Application<br/>PHP 8.0+ / Laravel 9]
        H[(MySQL Database)]
        I[File Storage<br/>Encrypted]
        J[Queue System<br/>Background Jobs]
    end
    
    subgraph "External Services"
        K[SMSCountry API<br/>SMS Gateway]
        L[PHPMailer<br/>SMTP Email]
        M[OCR.space API<br/>Image OCR]
        N[Tesseract OCR<br/>Document Processing]
    end
    
    A --> G
    B --> G
    C --> G
    D --> G
    E --> G
    F --> G
    
    G --> H
    G --> I
    G --> J
    G --> K
    G --> L
    G --> M
    G --> N
```

---

## 🔄 Complete Claim Processing Flow

```mermaid
flowchart TD
    Start([Customer Has Accident]) --> A[Operator Logs In]
    A --> B[Creates New Claim<br/>ClaimController::store]
    
    B --> C{Enter Claim Details}
    C --> |Loss Date| D[Policy Number]
    C --> |Location| D
    C --> |Mobile/Email| D
    C --> |Workshop Details| D
    
    D --> E[Save to Database<br/>Table: claims]
    E --> F[Generate claim_id]
    
    F --> G[Create Short URL<br/>Table: short_urls]
    G --> H[Encrypt Claim ID]
    
    H --> I1[Send Email via PHPMailer<br/>SMTP Config from .env]
    H --> I2[Send SMS via SMSCountry API<br/>To Customer + Workshop]
    
    I1 --> J[Update Status: link_shared]
    I2 --> J
    
    J --> K[Customer Clicks Link]
    K --> L{OTP Verification<br/>Session Storage}
    
    L --> |Enter OTP| M{Verify OTP<br/>Session::get}
    M --> |Invalid| L
    M --> |Valid| N[Upload Portal Opens<br/>View: claim.upload]
    
    N --> O[Customer Uploads Documents]
    
    O --> P1[Aadhaar Card]
    O --> P2[PAN Card]
    O --> P3[RC Book]
    O --> P4[Driving License]
    O --> P5[Insurance Policy]
    O --> P6[Vehicle Photos<br/>with Geolocation]
    O --> P7[Number Plate Photo]
    
    P1 --> Q[Encrypt Files<br/>Crypt::encrypt]
    P2 --> Q
    P3 --> Q
    P4 --> Q
    P5 --> Q
    P6 --> Q
    P7 --> Q
    
    Q --> R[Store in Folders<br/>storage/claim_upload/{hash}/{code}/]
    R --> S[Extract Metadata<br/>Geolocation, Timestamp]
    
    S --> T1[OCR: Aadhaar<br/>Tesseract OCR]
    S --> T2[OCR: Insurance Policy<br/>InsuranceDetailExtractor]
    S --> T3[OCR: Driving License<br/>DrivingLicenseDetailExtractor]
    S --> T4[OCR: Number Plate<br/>OCR.space API]
    
    T1 --> U[Save Extracted Data]
    T2 --> U
    T3 --> U
    T4 --> U
    
    U --> V[(Database Tables)]
    V --> V1[insurance_details]
    V --> V2[dl_details]
    V --> V3[vehicle_registrations]
    
    V1 --> W[Update Status:<br/>documents_submitted]
    V2 --> W
    V3 --> W
    
    W --> X[Operator Reviews<br/>ClaimController::show]
    X --> Y{Documents OK?}
    
    Y --> |No| Z1[Status: documents_mismatched]
    Z1 --> N
    
    Y --> |Yes| Z2[Status: under_review]
    Z2 --> AA[Damage Assessment<br/>View: claim.show]
    
    AA --> AB[Select Damaged Parts<br/>Table: parts]
    AB --> AC[For Each Part:]
    AC --> AD1[Price]
    AC --> AD2[Labour]
    AC --> AD3[Paint]
    AC --> AD4[GST %]
    
    AD1 --> AE[Apply Depreciation<br/>Table: vehicle_depreciations]
    AD2 --> AE
    AD3 --> AE
    AD4 --> AE
    
    AE --> AF[Calculate Total<br/>JSON: all_damage_result]
    AF --> AG[Save Assessment<br/>claims.all_damage_result]
    
    AG --> AH[Professional Fee Entry<br/>Table: professional_fees]
    AH --> AI[Conveyance, Photos,<br/>Halting, GST]
    
    AI --> AJ{Approval Decision}
    AJ --> |Approve| AK1[Status: approved]
    AJ --> |Reject| AK2[Status: rejected]
    
    AK1 --> AL[Generate Reports]
    AK2 --> AM[Send Rejection Email]
    
    AL --> AN1[Excel Export<br/>ClaimReportExport]
    AL --> AN2[PDF Export<br/>mPDF/DomPDF]
    
    AN1 --> AO[Email to All Parties<br/>Table: emails, email_templates]
    AN2 --> AO
    
    AO --> AP[Status: claim_settled]
    AP --> End([Claim Closed])
    
    AM --> End
```

---

## 🗄️ Database Schema & Relationships

```mermaid
erDiagram
    USERS ||--o{ CLAIMS : creates
    USERS ||--o{ INSURANCES : owns
    USERS {
        int id PK
        string name
        string email
        string type "admin/operator/customer/workshop/agent"
        int parent_id
        string company_id "CSV or single ID"
        boolean is_active
    }
    
    CLAIMS ||--o{ CLAIM_DOCUMENTS : has
    CLAIMS ||--|| INSURANCE_DETAILS : extracted_from
    CLAIMS ||--|| DL_DETAILS : extracted_from
    CLAIMS ||--|| VEHICLE_REGISTRATIONS : has
    CLAIMS ||--o{ CLAIM_LOGS : tracked_by
    CLAIMS ||--|| PROFESSIONAL_FEES : billed_with
    CLAIMS {
        int id PK
        int claim_id
        int customer FK
        int insurance FK
        date date
        string status "14 statuses"
        date loss_date
        string location
        decimal claim_amount
        string policy_number
        string mobile
        string email
        string workshop_email
        json damage_result
        json all_damage_result
        int insurance_company_id FK
        int state_id FK
        int city_id FK
        string vehicle_number
        string cause_of_accident
        json ocr_results
        json number_plate_file
        string aadhaar_number
        string aadhaar_name
    }
    
    INSURANCES ||--o{ INSURED_DETAILS : covers
    INSURANCES ||--o{ NOMINEE_DETAILS : has
    INSURANCES ||--o{ INSURANCE_DOCUMENTS : requires
    INSURANCES ||--o{ INSURANCE_PAYMENTS : paid_by
    INSURANCES ||--|| POLICIES : based_on
    INSURANCES {
        int id PK
        int insurance_id
        int customer FK
        int policy FK
        int agent FK
        decimal agent_commission
        string status
        date start_date
        date due_date
        int policy_term
        decimal premium
    }
    
    POLICIES ||--|| POLICY_TYPES : categorized_by
    POLICIES ||--|| POLICY_SUB_TYPES : sub_categorized_by
    POLICIES {
        int id PK
        string title
        string liability_risk
        string coverage_type
        int policy_type FK
        int policy_subtype FK
        decimal sum_assured
        string policy_required_document
        string claim_required_document
        decimal premium
        decimal tax
    }
    
    INSURANCE_DETAILS {
        int id PK
        int claim_id FK
        string policy_number
        string insured_name
        string vehicle
        string engine_no
        string chassis_no
        string make
        string model
        int year_of_manufacture
        int cubic_capacity
        int seating_capacity
        decimal no_claim_bonus_percentage
        string nil_depreciation
        string zero_dep
        string policy_type
    }
    
    DL_DETAILS {
        int id PK
        int claim_id FK
        string license_number
        string name
        string father_name
        string address
        string vehicle_class
        string state_code
    }
    
    VEHICLE_REGISTRATIONS {
        int id PK
        int claim_id FK
        string rc_number
        date registration_date
        string owner_name
        string vehicle_category
        string vehicle_chasi_number
        string vehicle_engine_number
        string maker_model
        string fuel_type
        string color
        boolean financed
        date insurance_upto
    }
    
    PARTS {
        int id PK
        string class "part_name"
        decimal price
        string material
        string brand
        string model
    }
    
    PROFESSIONAL_FEES {
        int id PK
        int claim_id FK
        decimal professional_fee
        decimal reinspection_fee
        int date_of_visits
        decimal conveyance_final
        int distance_final
        decimal rate_per_km_final
        int photos_count
        decimal photo_rate
        decimal toll_tax
        decimal cgst
        decimal sgst
        decimal igst
        decimal net_total
        string bank_name
        string account_number
        string ifsc_code
        string gstin
    }
    
    CLAIM_LOGS {
        int id PK
        int claim_id FK
        int user_id FK
        string action "create/update/delete/document_upload"
        string description
        json old_values
        json new_values
        string ip_address
        string user_agent
        timestamp created_at
    }
    
    CLAIM_DOCUMENTS {
        int id PK
        int claim FK
        int document_type FK
        string document "filename"
        string status
    }
    
    EMAIL_TEMPLATES {
        int id PK
        string name
        string subject
        text body
    }
    
    EMAILS {
        int id PK
        int claim_id FK
        string to_email
        string subject
        text body
        timestamp sent_at
    }
    
    SHORT_URLS {
        int id PK
        string code "6-char random"
        text original_url
    }
    
    INSURANCE_COMPANIES {
        int id PK
        string name
        string address
        string contact
    }
    
    STATES {
        int id PK
        string name
    }
    
    CITIES {
        int id PK
        int state_id FK
        string name
    }
```

---

## 📁 File Storage Architecture

```mermaid
graph TB
    A[File Upload] --> B{Document Type}
    
    B --> C[Encrypt with Laravel Crypt]
    C --> D[Generate Claim Hash<br/>md5 of claim_id]
    
    D --> E[Folder Structure]
    E --> F1[AAX - Aadhaar]
    E --> F2[PNX - PAN Card]
    E --> F3[DLX - Driving License]
    E --> F4[RCB - RC Book]
    E --> F5[INC - Insurance Policy]
    E --> F6[PHX/VPH - Vehicle Photos]
    E --> F7[PHX/URP - Under Repair Photos]
    E --> F8[PHX/FIP - Final Photos]
    E --> F9[NPX - Number Plate]
    E --> F10[FRC - FIR Copy]
    E --> F11[TXP - Tax Receipt]
    E --> F12[SIV - Sales Invoice]
    E --> F13[CMF - Claim Form]
    E --> F14[PYR - Payment Receipt]
    E --> F15[BDF - Bank Details]
    E --> F16[EMF - Estimate File]
    E --> F17[FBL - Final Bill]
    E --> F18[VDX - Video]
    
    F6 --> G[Metadata Storage]
    F7 --> G
    F8 --> G
    F9 --> G
    
    G --> H1[Geolocation<br/>Latitude, Longitude]
    G --> H2[Capture Timestamp]
    G --> H3[Device Info]
    
    subgraph "Storage Path"
        I[storage/claim_upload/]
        I --> J[hash/]
        J --> K[code/]
        K --> L[encrypted_filename.ext]
    end
    
    subgraph "Access Flow"
        M[User Requests Image]
        M --> N[Route: /claim/image/{hash}/{code}/null/{file}]
        N --> O[ClaimController::showImage]
        O --> P[Decrypt File<br/>Crypt::decrypt]
        P --> Q[Return with MIME Type]
    end
```

---

## 🔐 Authentication & Authorization Flow

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant L as Laravel Fortify
    participant M as Middleware
    participant C as Controller
    participant DB as Database
    participant P as Spatie Permissions
    
    U->>B: Login Request
    B->>L: POST /login
    L->>DB: Verify Credentials
    DB-->>L: User Data
    
    alt 2FA Enabled
        L->>U: Request 2FA Code
        U->>L: Submit OTP
        L->>DB: Verify OTP
    end
    
    L-->>B: Create Session
    B-->>U: Dashboard
    
    U->>B: Access Claim Page
    B->>M: Check Auth
    M->>C: Allow Access
    
    C->>P: Check Permission<br/>"manage claim"
    P->>DB: Query user_has_permissions
    DB-->>P: Permission Data
    
    alt Has Permission
        P-->>C: Authorized
        C->>DB: Fetch Claims
        DB-->>C: Claim Data
        C-->>B: Render View
    else No Permission
        P-->>C: Denied
        C-->>B: Error: Permission Denied
    end
```

---

## 📧 Communication Flow

```mermaid
graph LR
    A[Trigger Event] --> B{Communication Type}
    
    B --> C1[Email]
    B --> C2[SMS]
    
    C1 --> D1[Load Email Template<br/>Table: email_templates]
    D1 --> D2[Replace Variables<br/>name, claim_id, link]
    D2 --> D3[PHPMailer Setup]
    D3 --> D4[SMTP Config from .env<br/>MAIL_HOST, MAIL_USERNAME]
    D4 --> D5[Send Email]
    D5 --> D6[Log to Database<br/>Table: emails]
    
    C2 --> E1[Generate SMS Text<br/>Template based]
    E1 --> E2[Normalize Mobile<br/>Remove +91, leading 0]
    E2 --> E3[Add Country Code<br/>91 + number]
    E3 --> E4[SMSCountry API Call]
    E4 --> E5[Headers:<br/>Authorization: Basic auth]
    E5 --> E6[POST /SMSes]
    E6 --> E7{Response}
    
    E7 --> |Success| E8[Log Success<br/>Log::info]
    E7 --> |Fail| E9[Log Error<br/>Log::error]
    
    subgraph "Queue System"
        F1[SendClaimEmail Job]
        F2[SendClaimSMS Job]
        F3[SendClaimLinkJob Job]
    end
    
    A --> F1
    A --> F2
    A --> F3
```

---

## 🔍 OCR Processing Pipeline

```mermaid
flowchart TD
    A[Document Uploaded] --> B{Document Type}
    
    B --> |Insurance Policy| C1[InsuranceDetailExtractor.php]
    B --> |Driving License| C2[DrivingLicenseDetailExtractor.php]
    B --> |Aadhaar| C3[Tesseract OCR]
    B --> |Number Plate| C4[OCR.space API]
    
    C1 --> D1[Regex Patterns<br/>Policy No, Vehicle Details]
    C1 --> D2[Extract Insurance Data]
    D2 --> E1[policy_number]
    D2 --> E2[insured_name]
    D2 --> E3[vehicle registration]
    D2 --> E4[engine_no, chassis_no]
    D2 --> E5[make, model, year]
    D2 --> E6[seating_capacity]
    D2 --> E7[no_claim_bonus]
    D2 --> E8[zero_dep status]
    
    C2 --> D3[Regex Patterns<br/>License Info]
    C2 --> D4[Extract DL Data]
    D4 --> F1[license_number]
    D4 --> F2[name, father_name]
    D4 --> F3[address]
    D4 --> F4[vehicle_class]
    
    C3 --> D5[Preprocess Image<br/>Grayscale, Contrast]
    D5 --> D6[Run Tesseract]
    D6 --> D7[Extract Aadhaar Data]
    D7 --> G1[aadhaar_number<br/>XXXX XXXX XXXX]
    D7 --> G2[aadhaar_name<br/>Line before DOB]
    
    C4 --> D8[API Call to OCR.space]
    D8 --> D9[Parse Response]
    D9 --> H1[vehicle_number<br/>XX-XX-XX-XXXX]
    
    E1 --> I[(Save to insurance_details)]
    E2 --> I
    E3 --> I
    E4 --> I
    E5 --> I
    E6 --> I
    E7 --> I
    E8 --> I
    
    F1 --> J[(Save to dl_details)]
    F2 --> J
    F3 --> J
    F4 --> J
    
    G1 --> K[Update claims.aadhaar_number]
    G2 --> K
    
    H1 --> L[Update claims.vehicle_number]
    
    I --> M[Available in Claim View]
    J --> M
    K --> M
    L --> M
```

---

## 💰 Damage Assessment Calculation

```mermaid
flowchart TD
    A[Operator Opens Claim] --> B[Load Parts Database<br/>Filtered by Make/Model]
    
    B --> C[Add Part to Assessment]
    C --> D[Input for Each Part:]
    D --> D1[Part Name]
    D --> D2[Price Rs.]
    D --> D3[Labour Rs.]
    D --> D4[Paint Rs.]
    D --> D5[GST %]
    
    D1 --> E[Check Depreciation]
    E --> F{Vehicle Age}
    F --> |0-6 months| G1[5% Depreciation]
    F --> |6-12 months| G2[10% Depreciation]
    F --> |1-2 years| G3[20% Depreciation]
    F --> |2-3 years| G4[30% Depreciation]
    F --> |3-4 years| G5[40% Depreciation]
    F --> |4-5 years| G6[50% Depreciation]
    F --> |>5 years| G7[60% Depreciation]
    
    G1 --> H{Zero Depreciation?}
    G2 --> H
    G3 --> H
    G4 --> H
    G5 --> H
    G6 --> H
    G7 --> H
    
    H --> |Yes| I1[No Depreciation Applied]
    H --> |No| I2[Apply Depreciation]
    
    I1 --> J[Calculate Part Total]
    I2 --> J
    
    J --> K[Part Amount = Price - Depreciation]
    
    D3 --> L[Labour Amount = Labour]
    
    D4 --> M[Paint Depreciation<br/>Separate %]
    M --> N[Paint Amount = Paint - Paint_Dep]
    
    D5 --> O[Tax Amount = Part × GST%]
    
    K --> P[Sum All Parts]
    L --> P
    N --> P
    O --> P
    
    P --> Q[Total Breakdown:]
    Q --> Q1[Total Parts Cost]
    Q --> Q2[Total Labour]
    Q --> Q3[Total Paint]
    Q --> Q4[Total GST]
    Q --> Q5[Grand Total]
    
    Q --> R[Save as JSON]
    R --> S[claims.all_damage_result]
    
    S --> T[Structure:]
    T --> T1[damageTableData: array]
    T --> T2[labourTableData: array]
    T --> T3[summaryTableData: array]
    T --> T4[vehicleDepreciation: %]
    T --> T5[paintDepreciation: %]
    T --> T6[depreciationType: zero/standard]
```

---

## 📊 Report Generation Flow

```mermaid
sequenceDiagram
    participant O as Operator
    participant C as Controller
    participant E as Export Class
    participant DB as Database
    participant P as PDF/Excel Library
    participant F as File System
    participant M as Mailer
    
    O->>C: Generate Report Request
    C->>DB: Fetch Claim Data
    DB-->>C: Claim + Related Data
    
    C->>E: New ClaimReportExport
    E->>E: Format Data
    
    alt Excel Export
        E->>P: Maatwebsite\Excel
        P->>P: Create Spreadsheet
        P->>P: Multiple Sheets:<br/>Assessment, Fees, Particulars
        P-->>E: Excel File
    else PDF Export
        E->>P: mPDF / DomPDF
        P->>P: Generate HTML
        P->>P: Convert to PDF
        P->>P: Add Photos (Decrypted)
        P-->>E: PDF File
    end
    
    E-->>C: File Generated
    C->>F: Store Temporarily
    
    C->>M: Prepare Email
    M->>DB: Load Email Template
    DB-->>M: Template Content
    M->>M: Replace Variables
    M->>M: Attach Report
    
    M->>M: PHPMailer Send
    M-->>C: Email Sent
    
    C->>DB: Log Email<br/>Table: emails
    C-->>O: Success Message
```

---

## 🔄 Status Change Workflow

```mermaid
stateDiagram-v2
    [*] --> claim_intimated: Operator Creates
    
    claim_intimated --> link_shared: SMS/Email Sent
    
    link_shared --> documents_pending: Customer Opens Link
    
    documents_pending --> documents_submitted: All Docs Uploaded
    
    documents_submitted --> documents_mismatched: OCR Fails/<br/>Missing Docs
    documents_submitted --> under_review: All Docs Valid
    
    documents_mismatched --> documents_pending: Request Reupload
    
    under_review --> pre_approval_given: Initial Approval
    under_review --> rejected: Claim Rejected
    
    pre_approval_given --> approved: Final Assessment
    
    approved --> under_repair: Vehicle Sent to Workshop
    
    under_repair --> final_bill_submitted: Repair Complete
    
    final_bill_submitted --> claim_settled: Payment Approved
    
    claim_settled --> final_report_submitted: Report Sent
    
    final_report_submitted --> [*]
    rejected --> [*]
    
    note right of claim_intimated
        Claim created in system
        Status logged in claim_logs
    end note
    
    note right of link_shared
        Short URL generated
        SMS sent via SMSCountry
        Email sent via PHPMailer
    end note
    
    note right of documents_submitted
        OCR processing triggered
        Data extracted to tables:
        - insurance_details
        - dl_details
        - vehicle_registrations
    end note
    
    note right of under_review
        Operator reviews:
        - Document validity
        - OCR accuracy
        - Cross-reference data
    end note
    
    note right of approved
        Damage assessment complete
        Parts added to claim
        Professional fees calculated
    end note
```

---

## 🛠️ Technology Stack Deep Dive

```mermaid
graph TB
    subgraph "Frontend Layer"
        A1[Blade Templates<br/>resources/views/]
        A2[JavaScript<br/>AJAX Requests]
        A3[Tailwind CSS<br/>Styling]
        A4[jQuery<br/>DOM Manipulation]
    end
    
    subgraph "Backend Layer - Laravel 9"
        B1[Routes<br/>routes/web.php<br/>routes/api.php]
        B2[Controllers<br/>app/Http/Controllers/]
        B3[Models<br/>app/Models/]
        B4[Services<br/>app/Services/]
        B5[Jobs<br/>app/Jobs/]
        B6[Middleware<br/>app/Http/Middleware/]
    end
    
    subgraph "Authentication & Authorization"
        C1[Laravel Fortify<br/>Authentication]
        C2[Spatie Permissions<br/>Role-Based Access]
        C3[2FA Support<br/>Google2FA]
    end
    
    subgraph "Database Layer"
        D1[(MySQL Database)]
        D2[Eloquent ORM]
        D3[Migrations<br/>database/migrations/]
        D4[Seeders<br/>database/seeders/]
    end
    
    subgraph "File Storage"
        E1[Local Storage<br/>storage/claim_upload/]
        E2[Laravel Crypt<br/>File Encryption]
        E3[Intervention Image<br/>Image Processing]
    end
    
    subgraph "Queue System"
        F1[Redis/Database Queue]
        F2[Background Jobs]
        F3[Email Jobs]
        F4[SMS Jobs]
    end
    
    subgraph "External APIs"
        G1[SMSCountry<br/>SMS Gateway<br/>HTTP Client]
        G2[PHPMailer<br/>SMTP Email<br/>Gmail/Custom]
        G3[OCR.space<br/>Image OCR<br/>REST API]
        G4[Tesseract<br/>Local OCR<br/>CLI Tool]
    end
    
    subgraph "Export Libraries"
        H1[Maatwebsite Excel<br/>PhpSpreadsheet]
        H2[mPDF<br/>PDF Generation]
        H3[DomPDF<br/>HTML to PDF]
        H4[FPDF<br/>PDF Creation]
    end
    
    A1 --> B1
    A2 --> B1
    B1 --> B2
    B2 --> B3
    B2 --> B4
    B3 --> D2
    D2 --> D1
    
    B2 --> C1
    B2 --> C2
    B6 --> C1
    B6 --> C2
    
    B2 --> E1
    B2 --> E2
    B4 --> E3
    
    B2 --> F1
    F1 --> F2
    F2 --> F3
    F2 --> F4
    
    B4 --> G1
    B4 --> G2
    B4 --> G3
    B4 --> G4
    
    B2 --> H1
    B2 --> H2
    B2 --> H3
    B2 --> H4
```

---

## 🔐 Security Implementation

```mermaid
graph TB
    A[User Request] --> B{Authentication}
    
    B --> |Not Logged In| C[Redirect to Login]
    B --> |Logged In| D{Authorization Check}
    
    D --> |No Permission| E[403 Forbidden]
    D --> |Has Permission| F[Process Request]
    
    F --> G{Request Type}
    
    G --> |File Upload| H1[Validation]
    H1 --> H2[File Type Check<br/>MIME Validation]
    H2 --> H3[Size Limit Check<br/>Max 10MB]
    H3 --> H4[Encrypt File<br/>Crypt::encrypt]
    H4 --> H5[Store with Hash Name]
    
    G --> |Database Operation| I1[SQL Injection Prevention<br/>Eloquent ORM]
    I1 --> I2[Mass Assignment Protection<br/>$fillable]
    I2 --> I3[Query Builder Escaping]
    
    G --> |Form Submission| J1[CSRF Token Validation<br/>@csrf]
    J1 --> J2[XSS Prevention<br/>Blade {{ }} Escaping]
    J2 --> J3[Input Validation<br/>Validator::make]
    
    G --> |Sensitive Data| K1[Encryption<br/>Config Values]
    K1 --> K2[Environment Variables<br/>.env File]
    K2 --> K3[API Keys Protected]
    
    H5 --> L[Audit Log<br/>claim_logs Table]
    I3 --> L
    J3 --> L
    
    L --> M[Record:]
    M --> M1[User ID]
    M --> M2[Action Type]
    M --> M3[IP Address]
    M --> M4[User Agent]
    M --> M5[Old/New Values JSON]
    M --> M6[Timestamp]
```

---

## 📱 Mobile/Customer Portal Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant SMS as SMS Gateway
    participant Link as Short URL
    participant Portal as Upload Portal
    participant OTP as OTP System
    participant Storage as File Storage
    participant OCR as OCR Services
    participant DB as Database
    
    C->>SMS: Receive SMS with Link
    SMS-->>C: Click Link
    
    C->>Link: Access Short URL
    Link->>Portal: Redirect to Upload Form
    
    Portal->>OTP: Generate 6-digit OTP
    OTP->>DB: Store in Session
    OTP->>SMS: Send OTP to Mobile
    
    C->>Portal: Enter OTP
    Portal->>OTP: Verify OTP
    
    alt OTP Valid
        OTP-->>Portal: Access Granted
        Portal-->>C: Show Upload Interface
        
        C->>Portal: Upload Documents
        
        loop For Each Document
            Portal->>Portal: Validate File
            Portal->>Storage: Encrypt & Save
            Storage->>OCR: Trigger OCR Processing
            OCR->>DB: Save Extracted Data
        end
        
        Portal->>DB: Update Status
        Portal-->>C: Upload Successful
        
    else OTP Invalid
        OTP-->>Portal: Access Denied
        Portal-->>C: Error Message
    end
```

---

## 📋 API Integration Details

### SMSCountry API
```
Method: POST
URL: https://restapi.smscountry.com/v0.1/Accounts/{authKey}/SMSes
Headers: 
  - Authorization: Basic {base64(authKey:authToken)}
  - Content-Type: application/json
Body:
  - Text: SMS message
  - Number: 91{mobile} (country code + number)
  - SenderId: From .env
  - TemplateId: Pre-approved template ID
Response: {Success: true, MessageUUID: "..."}
```

### OCR.space API
```
Method: POST
URL: https://api.ocr.space/parse/image
Headers:
  - apikey: {OCR_API_KEY}
Body (multipart):
  - file: Image file
  - language: eng
  - isOverlayRequired: false
Response: {ParsedResults: [{ParsedText: "..."}]}
```

### Tesseract OCR (Local)
```
Executable: C:\Program Files\Tesseract-OCR\tesseract.exe
Command: tesseract {inputPath} stdout --lang eng
Input: Preprocessed image (grayscale, contrast adjusted)
Output: Plain text extracted from image
```

---

## 🎯 Data Flow Summary

### CREATE CLAIM
1. **Input:** Web form (operator)
2. **Processing:** ClaimController::store()
3. **Storage:** claims table
4. **Output:** Email + SMS with link

### UPLOAD DOCUMENTS
1. **Input:** Mobile/web upload (customer)
2. **Processing:** ClaimController::uploadDocument()
3. **Storage:** Encrypted files in storage/claim_upload/
4. **Output:** Metadata in database

### OCR EXTRACTION
1. **Input:** Uploaded document files
2. **Processing:** Service classes (InsuranceDetailExtractor, etc.)
3. **Storage:** insurance_details, dl_details, vehicle_registrations tables
4. **Output:** Structured data in claim view

### DAMAGE ASSESSMENT
1. **Input:** Parts selection + pricing (operator)
2. **Processing:** JavaScript calculation + Controller save
3. **Storage:** claims.all_damage_result (JSON)
4. **Output:** Total claim amount

### REPORT GENERATION
1. **Input:** Claim ID
2. **Processing:** Export classes (Excel/PDF)
3. **Storage:** Temporary storage
4. **Output:** Downloadable file + Email attachment

---

## 🔧 Configuration Files

```
.env - Environment variables
├── DB_CONNECTION=mysql
├── DB_HOST=127.0.0.1
├── DB_PORT=3306
├── DB_DATABASE=database_name
├── DB_USERNAME=root
├── DB_PASSWORD=
├── MAIL_MAILER=smtp
├── MAIL_HOST=smtp.gmail.com
├── MAIL_PORT=465
├── MAIL_USERNAME=email@gmail.com
├── MAIL_PASSWORD=app_password
├── SMSCOUNTRY_AUTHKEY=
├── SMSCOUNTRY_AUTHTOKEN=
├── SMSCOUNTRY_SENDERID=
└── OCR_API_KEY=

config/constant.php
└── claim_upload_path: storage/claim_upload

config/database.php
└── MySQL connection settings

config/filesystems.php
└── Local disk configuration

config/services.php
└── Third-party service configs
```

---

## 📈 Performance Optimization

```mermaid
graph LR
    A[Request] --> B{Caching}
    B --> C1[Database Query Cache]
    B --> C2[View Cache]
    B --> C3[Config Cache]
    
    A --> D{Queue Jobs}
    D --> E1[Email Sending]
    D --> E2[SMS Sending]
    D --> E3[OCR Processing]
    
    A --> F{Lazy Loading}
    F --> G1[Related Models]
    F --> G2[Large Files]
    
    A --> H{Indexing}
    H --> I1[claim_id Index]
    H --> I2[customer FK Index]
    H --> I3[status Index]
```

---

## 🚀 Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        A[Web Server<br/>Apache/Nginx]
        B[PHP-FPM<br/>PHP 8.0+]
        C[MySQL Server<br/>Database]
        D[Redis<br/>Queue & Cache]
        E[Storage<br/>Encrypted Files]
    end
    
    subgraph "External Services"
        F[SMTP Server<br/>Gmail/Custom]
        G[SMS Gateway<br/>SMSCountry]
        H[OCR Services<br/>OCR.space]
    end
    
    A --> B
    B --> C
    B --> D
    B --> E
    B --> F
    B --> G
    B --> H
    
    subgraph "AWS Deployment (Optional)"
        I[EC2 Instance]
        J[RDS MySQL]
        K[S3 Storage]
        L[ElastiCache Redis]
    end
```

---

## 📞 Support & Maintenance

### Key Monitoring Points:
1. **Database Queries** - Slow query log
2. **File Storage** - Disk space monitoring
3. **Queue Jobs** - Failed jobs tracking
4. **API Limits** - SMS/OCR usage
5. **Email Delivery** - Bounce rate
6. **Error Logs** - Laravel logs (storage/logs/)

### Regular Maintenance:
1. **Database Backup** - Daily automated backups
2. **File Cleanup** - Archive old claims
3. **Log Rotation** - Clear old logs
4. **Queue Processing** - Monitor queue workers
5. **Security Updates** - Composer update

---

## 📚 Key Files Reference

| Component | File Path | Purpose |
|-----------|-----------|---------|
| **Routes** | routes/web.php | All web routes (374 lines) |
| **Main Controller** | app/Http/Controllers/ClaimController.php | Claim processing (3171 lines) |
| **Claim Model** | app/Models/Claim.php | Claim entity & relationships |
| **OCR Service** | app/Services/InsuranceDetailExtractor.php | Policy OCR extraction |
| **Config** | config/constant.php | App constants |
| **Environment** | .env | Secrets & API keys |
| **Migrations** | database/migrations/ | Database schema |
| **Views** | resources/views/claim/ | UI templates |

---

**Generated on:** January 17, 2026  
**System Version:** Laravel 9 / PHP 8.0+  
**Database:** MySQL  
**Framework:** Laravel with extensive packages for insurance claim management
