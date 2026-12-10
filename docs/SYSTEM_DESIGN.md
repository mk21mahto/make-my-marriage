# System Architecture Document (SAD)
## Indian Wedding Management Platform

**Document Version:** 1.0  
**Status:** Initial Architecture Baseline  
**Project Type:** College / Portfolio Project  
**Application Type:** Web Application  
**Target Market:** India  
**Architecture Style:** Modular Monolith  

---

# 1. Introduction

## 1.1 Purpose

This document describes the proposed system architecture for the Indian Wedding Management Platform.

It defines the application's architecture, technology stack, software components, database design, API structure, security approach, deployment strategy, and important architectural decisions.

The document serves as a technical reference for developing and maintaining the application.

## 1.2 Project Overview

The Indian Wedding Management Platform is a web-based application that enables couples and their families to independently plan, organize, and manage wedding activities.

The platform provides a centralized workspace for managing:

- Wedding events and schedules.
- Shared planning tasks.
- Wedding expenses.
- Guest families and event invitations.
- RSVP responses.
- Vendor information.
- Public wedding websites.
- Wedding photo galleries.

The application supports collaboration between multiple family members through two authenticated roles: Admin and Manager.

Guests do not need accounts to view invitations, submit RSVPs, or upload photographs.

## 1.3 Architectural Goals

The architecture aims to achieve:

1. Simplicity: Keep the architecture understandable and suitable for a learning project.
2. Maintainability: Organize the application into independent functional modules.
3. Cost efficiency: Prefer free-tier infrastructure and avoid unnecessary services.
4. Security: Protect user accounts, wedding information, guest links, and photographs.
5. Scalability: Allow individual modules to evolve without requiring a complete architectural redesign.
6. Reliability: Handle scheduled reminders, photo uploads, and database operations safely.
7. Collaboration: Ensure that authorized wedding members can access shared wedding information.

## 1.4 Scope

The architecture covers the following V1 capabilities:

- User registration and authentication.
- Wedding workspace creation.
- Admin and Manager membership.
- Wedding event management.
- Shared task management.
- Expense tracking.
- Guest family management.
- Event-specific invitations and RSVP.
- Vendor directory.
- Public wedding websites.
- YouTube livestream links.
- Event-based photo albums.
- QR-code-based guest photo uploads.
- Photo moderation.
- Scheduled reminder processing.

Professional wedding planner accounts, native mobile applications, payment processing, vendor portals, and AI features are outside V1 scope.

---

# 2. Architectural Overview

## 2.1 Architecture Style

The application will follow a **Modular Monolithic Architecture**.

The frontend, backend API, business logic, and database access will be maintained within one primary Next.js codebase.

The application will be divided into functional modules, each responsible for a specific business capability.

Although the modules share one deployment, their responsibilities will remain separated.

A separate microservices architecture is unnecessary for the current project scope.

## 2.2 High-Level Architecture

```mermaid
flowchart TB
    A[Admin]
    M[Manager]
    G[Guest]

    A --> V
    M --> V
    G --> V

    subgraph V["Next.js Application - Vercel"]
        UI[Frontend - App Router]
        API[REST API - Route Handlers]
        AUTH[Authentication]
        MOD[Business Modules]
        UI --> API
        API --> AUTH
        API --> MOD
    end

    MOD --> DB[(MongoDB Atlas)]
    MOD --> R2[(Cloudflare R2)]
    MOD --> EMAIL[Resend - Test Mode]

    CRON[Vercel Scheduled Function] --> API
    API --> DB
```

## 2.3 Main Architectural Components

| Component | Responsibility |
|---|---|
| Frontend | User interfaces and interactions |
| Next.js App Router | Page routing and rendering |
| Route Handlers | REST API endpoints |
| Authentication module | Registration, login, logout, sessions |
| Business modules | Wedding-related business logic |
| Mongoose | MongoDB data access |
| MongoDB Atlas | Persistent application data |
| Cloudflare R2 | Photo file storage |
| Resend | Email template and delivery testing |
| Vercel Schedules | Periodic reminder processing |

---

# 3. Technology Stack

## 3.1 Frontend

| Technology | Purpose |
|---|---|
| Next.js App Router | Application framework and routing |
| React | UI development |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | Reusable interface components |
| Zod | Basic input and data validation |

React Server Components will be used by default. Client Components will be introduced where browser interactions or client-side state are necessary.

## 3.2 Backend

| Technology | Purpose |
|---|---|
| Next.js Route Handlers | REST API implementation |
| Node.js | Backend runtime |
| TypeScript | Backend development |
| Mongoose | MongoDB models and database operations |
| Zod | Request validation |

Business logic will be separated from HTTP request handling.

Route Handlers will receive requests, perform authentication and authorization checks, call the appropriate service, and return responses.

## 3.3 Database

**Database:** MongoDB Atlas

**Preferred Region:** Mumbai, India (`ap-south-1`), if available for the selected free cluster.

**Database Access:** Mongoose.

MongoDB will store structured application data, including users, wedding workspaces, events, tasks, expenses, guests, vendors, and photo metadata.

Photographs themselves will not be stored in MongoDB.

## 3.4 Object Storage

**Service:** Cloudflare R2

R2 will store:

- Guest-uploaded photographs.
- Organizer-uploaded photographs.
- Approved gallery photographs.
- Optimized image derivatives and thumbnails.

MongoDB will store the corresponding image metadata and storage references.

## 3.5 Email Service

**Service:** Resend Free

V1 will use Resend in testing mode.

Real guest email delivery is deferred because the project will not have a verified sending domain.

Email functionality can be enabled in the future without changing the main application architecture.

## 3.6 Hosting

| Component | Hosting |
|---|---|
| Next.js application | Vercel Hobby |
| Scheduled processing | Vercel Schedules |
| Database | MongoDB Atlas Free |
| Image storage | Cloudflare R2 |
| Email testing | Resend Free |
| Source control | GitHub |

The application will use the free Vercel-provided domain.

Example:

`https://wedding-management.vercel.app`

The actual project URL will depend on the Vercel deployment configuration.

---

# 4. Application Architecture

## 4.1 Frontend Architecture

The frontend will use the Next.js App Router.

Application routes will be organized into three primary areas.

### Authentication Routes

- `/login`
- `/register`

### Dashboard Routes

- `/dashboard`
- `/dashboard/events`
- `/dashboard/tasks`
- `/dashboard/expenses`
- `/dashboard/guests`
- `/dashboard/vendors`
- `/dashboard/gallery`
- `/dashboard/settings`

These pages require authenticated users.

### Public Routes

- `/w/[slug]` — Public wedding website.
- `/rsvp/[token]` — Guest RSVP page.
- `/upload/[token]` — Guest photo upload page.

Public pages will not require user authentication. Access to private guest operations will depend on their respective secure tokens.

## 4.2 Backend Architecture

The backend will be implemented using Next.js Route Handlers.

The application will follow this processing structure:

```mermaid
flowchart TD
    A[HTTP Request] --> B[Route Handler]
    B --> C[Authentication]
    C --> D[Authorization]
    D --> E[Request Validation]
    E --> F[Service Layer]
    F --> G[Repository / Mongoose]
    G --> H[(MongoDB Atlas)]
    H --> I[Response]
```

Each layer will have a separate responsibility.

**Route Handler:** Handles HTTP requests and responses.

**Authentication:** Identifies the logged-in user.

**Authorization:** Checks wedding membership and role permissions.

**Validation:** Performs basic checks on incoming data.

**Service Layer:** Contains business rules and application logic.

**Data Access Layer:** Interacts with MongoDB using Mongoose.

## 4.3 Backend Modules

| Module | Responsibility |
|---|---|
| Auth | Registration, login, logout, sessions |
| Wedding | Wedding workspace management |
| Membership | Admin and Manager membership |
| Events | Wedding event management |
| Tasks | Shared task management |
| Guests | Guest family management |
| RSVP | Event invitation and response handling |
| Expenses | Wedding expense tracking |
| Vendors | Vendor directory |
| Website | Public wedding website |
| Gallery | Albums, uploads, moderation |
| Notifications | Reminder generation and processing |

Modules will communicate through their service interfaces rather than directly depending on one another's internal implementation.

---

# 5. User Roles and Authorization

## 5.1 User Roles

The application supports two authenticated roles.

### Admin

Admin has full control over the wedding workspace.

Permissions include:

- View and edit wedding information.
- Create, edit, and delete events.
- Manage tasks.
- Manage expenses.
- Manage guest families and invitations.
- Manage vendors.
- Manage the wedding website.
- Manage photo albums.
- Approve, reject, and delete photographs.
- Invite and remove wedding members.
- Assign or change member roles.
- Delete the wedding workspace.

### Manager

Manager can manage shared wedding information but cannot administer membership or delete the workspace.

Permissions include:

- View and edit wedding information.
- Manage events.
- Manage tasks.
- Manage expenses.
- Manage guests and RSVP records.
- Manage vendors.
- Manage the wedding website.
- Manage photo albums.
- Approve, reject, and delete photographs.

Managers cannot:

- Invite or remove members.
- Change member roles.
- Delete the wedding workspace.

The total-expenses dashboard widget will be visible only to Admins. Managers can still view individual expense records.

## 5.2 Guest Access

Guests do not require accounts.

Guest operations use secure, purpose-specific links:

- RSVP links.
- Photo upload links.

These tokens are separate from authenticated user sessions.

## 5.3 Multi-Tenant Data Isolation

Every wedding workspace represents an independent tenant.

All wedding-owned records must contain a `weddingId`.

Every authenticated API request that accesses wedding data must verify that the requesting user belongs to the relevant wedding.

The backend must never trust a client-provided `weddingId` without checking membership.

The application enforces the rule that one authenticated user can belong to only one wedding in V1.

A wedding can have multiple Admins and multiple Managers.

---

# 6. Database Architecture

## 6.1 Database Organization

MongoDB will use separate collections for different business entities.

The application will use references between collections instead of storing all wedding information in one large document.

## 6.2 Proposed Collections

| Collection | Purpose |
|---|---|
| users | User account information |
| sessions | Authenticated user sessions |
| weddings | Wedding workspace information |
| weddingMemberships | User membership and role |
| membershipInvitations | Invitations to join a wedding |
| events | Wedding events |
| tasks | Shared wedding tasks |
| guestFamilies | Guest family information |
| guestEventInvitations | Event-specific invitations and RSVP |
| expenses | Wedding and event expenses |
| vendors | Vendor information |
| weddingWebsites | Public website configuration |
| photoAlbums | Wedding photo albums |
| photos | Photo metadata and moderation status |
| photoUploadLinks | Secure event upload links |
| reminders | Scheduled reminder tracking |

## 6.3 Important Data Relationships

```mermaid
erDiagram
    USERS ||--o{ WEDDING_MEMBERSHIPS : joins
    WEDDINGS ||--o{ WEDDING_MEMBERSHIPS : contains
    WEDDINGS ||--o{ EVENTS : has
    WEDDINGS ||--o{ TASKS : has
    WEDDINGS ||--o{ GUEST_FAMILIES : has
    GUEST_FAMILIES ||--o{ GUEST_EVENT_INVITATIONS : receives
    EVENTS ||--o{ GUEST_EVENT_INVITATIONS : associated
    WEDDINGS ||--o{ EXPENSES : tracks
    WEDDINGS ||--o{ VENDORS : maintains
    WEDDINGS ||--o{ PHOTO_ALBUMS : contains
    PHOTO_ALBUMS ||--o{ PHOTOS : contains
    WEDDINGS ||--|| WEDDING_WEBSITES : publishes
```

## 6.4 Important Fields

### Users

- `_id`
- `name`
- `email`
- `passwordHash`
- `createdAt`
- `updatedAt`

Email must be unique.

### Weddings

- `_id`
- `name`
- `slug`
- `weddingDate`
- `timezone`
- `location`
- `createdBy`
- `createdAt`
- `updatedAt`

The default timezone will be `Asia/Kolkata`.

### Wedding Memberships

- `_id`
- `weddingId`
- `userId`
- `role`
- `createdAt`

A unique index on `userId` will enforce the one-wedding-per-user restriction.

### Events

- `_id`
- `weddingId`
- `name`
- `description`
- `date`
- `startTime`
- `endTime`
- `venue`
- `createdAt`
- `updatedAt`

### Tasks

- `_id`
- `weddingId`
- `title`
- `assignedTo`
- `status`
- `createdAt`
- `updatedAt`

Allowed task statuses:

- To Do
- In Progress
- Completed

Tasks will not have due dates, priorities, or event associations in V1.

### Guest Families

- `_id`
- `weddingId`
- `familyName`
- `contactNumber`
- `email`
- `createdAt`
- `updatedAt`

### Guest Event Invitations

- `_id`
- `weddingId`
- `guestFamilyId`
- `eventId`
- `rsvpStatus`
- `attendeeCount`
- `rsvpTokenHash`
- `updatedAt`

Allowed RSVP statuses:

- Pending
- Attending
- Not Attending

The attendee count must be greater than zero for Attending and zero for Not Attending.

A unique compound index on `guestFamilyId` and `eventId` will prevent duplicate invitations for the same family and event.

### Expenses

- `_id`
- `weddingId`
- `eventId` (optional)
- `title`
- `amountPaise`
- `category`
- `paidBy`
- `status`
- `createdAt`
- `updatedAt`

Amounts will be stored as integer paise to avoid floating-point currency inaccuracies.

### Vendors

- `_id`
- `weddingId`
- `name`
- `category`
- `contactNumber`
- `notes`
- `eventIds`
- `createdAt`
- `updatedAt`

### Photo Albums

- `_id`
- `weddingId`
- `eventId`
- `name`
- `createdAt`
- `updatedAt`

### Photos

- `_id`
- `weddingId`
- `albumId`
- `uploadedBy`
- `storageKey`
- `fileName`
- `mimeType`
- `fileSize`
- `thumbnailKey`
- `status`
- `reviewedBy`
- `reviewedAt`
- `createdAt`

Allowed moderation statuses:

- Pending
- Approved
- Rejected

### Reminders

- `_id`
- `weddingId`
- `eventId`
- `guestFamilyId`
- `reminderType`
- `scheduledAt`
- `status`
- `sentAt`
- `createdAt`

The reminder record will support duplicate prevention and retry handling.

## 6.5 Database Indexing

The following indexes are recommended:

| Collection | Index |
|---|---|
| users | Unique email |
| weddingMemberships | Unique userId |
| weddingMemberships | weddingId + userId |
| events | weddingId + date |
| tasks | weddingId + status |
| guestFamilies | weddingId |
| guestEventInvitations | Unique guestFamilyId + eventId |
| expenses | weddingId + createdAt |
| vendors | weddingId |
| photos | weddingId + albumId + status |
| reminders | status + scheduledAt |
| weddings | Unique slug |

Database indexes will be created through controlled schema and deployment scripts.

---

# 7. API Architecture

## 7.1 API Design

The application will expose REST APIs using Next.js Route Handlers.

APIs will use JSON for ordinary requests and responses.

Photo uploads will use direct R2 uploads rather than passing the full image through the application API.

## 7.2 Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Authenticate user |
| POST | `/api/auth/logout` | End session |
| GET | `/api/auth/me` | Retrieve current user |

## 7.3 Wedding APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/weddings` | Create wedding |
| GET | `/api/weddings/current` | Retrieve user's wedding |
| PATCH | `/api/weddings/current` | Update wedding |
| DELETE | `/api/weddings/current` | Delete wedding; Admin only |

## 7.4 Membership APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/members` | List members |
| POST | `/api/members/invitations` | Create invitation |
| POST | `/api/members/invitations/accept` | Accept invitation |
| DELETE | `/api/members/:id` | Remove member |
| PATCH | `/api/members/:id/role` | Change member role |

Membership administration is restricted to Admins.

## 7.5 Event and Task APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | List events |
| POST | `/api/events` | Create event |
| PATCH | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

## 7.6 Guest and RSVP APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/guests` | List guest families |
| POST | `/api/guests` | Create guest family |
| PATCH | `/api/guests/:id` | Update guest family |
| DELETE | `/api/guests/:id` | Delete guest family |
| POST | `/api/guests/:id/invitations` | Invite family to event |
| GET | `/api/public/rsvp/:token` | Retrieve invitation |
| POST | `/api/public/rsvp/:token` | Submit RSVP |

Each guest family receives a personalized RSVP link.

RSVP responses are recorded separately for each event.

## 7.7 Expense and Vendor APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/expenses` | List expenses |
| POST | `/api/expenses` | Create expense |
| PATCH | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/vendors` | List vendors |
| POST | `/api/vendors` | Create vendor |
| PATCH | `/api/vendors/:id` | Update vendor |
| DELETE | `/api/vendors/:id` | Delete vendor |

Expense records are visible to both roles. The total-expenses dashboard widget is restricted to Admins.

## 7.8 Gallery APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/albums` | List albums |
| POST | `/api/albums` | Create album |
| POST | `/api/photos/upload-url` | Generate upload URL |
| POST | `/api/photos/confirm-upload` | Confirm upload |
| GET | `/api/photos` | List photos |
| PATCH | `/api/photos/:id/moderation` | Approve or reject photo |
| DELETE | `/api/photos/:id` | Delete photo |
| GET | `/api/public/gallery/:slug` | Retrieve approved public images |

Public upload APIs will use the event-specific upload token rather than authenticated user sessions.

## 7.9 API Security

Every protected endpoint must:

1. Authenticate the user.
2. Determine the user's wedding membership.
3. Verify the required role and permission.
4. Confirm that the requested record belongs to the user's wedding.
5. Validate incoming data.
6. Execute the business operation.

Public endpoints must validate their own purpose-specific tokens and apply appropriate rate limits.

---

# 8. Authentication and Security Architecture

## 8.1 Authentication

The application will use simple email-and-password authentication.

V1 will not require:

- Email verification.
- Google login.
- Social authentication.
- Multi-factor authentication.

Passwords will be hashed using a secure password hashing algorithm such as Argon2id or bcrypt.

Plain-text passwords must never be stored.

## 8.2 Session Management

After successful login, the application will establish a server-managed session.

Session cookies should use:

- HTTP-only.
- Secure in production.
- SameSite protection.
- Appropriate expiration.

Logout will invalidate the session.

## 8.3 Authorization

Authorization will be enforced on the backend, not merely by hiding frontend controls.

Admin and Manager permissions will be checked for each protected operation.

## 8.4 Guest Token Security

RSVP and photo-upload tokens will be:

- Cryptographically random.
- Difficult to guess.
- Restricted to their intended purpose.
- Revocable where appropriate.
- Stored as hashes when used for persistent access.

RSVP tokens and photo-upload tokens must be separate.

## 8.5 Photo Security

Guest-uploaded photographs will remain private until approved.

The application will:

- Restrict file types.
- Enforce file-size limits.
- Verify actual file content.
- Use short-lived upload URLs.
- Apply rate limits.
- Avoid exposing pending images publicly.
- Remove unnecessary image metadata before publication.

---

# 9. Photo Upload and Moderation Architecture

## 9.1 Overview

The photo gallery is a central V1 feature.

Guests can scan an event-specific QR code and upload photographs using their mobile browser.

No guest account is required.

## 9.2 Upload Workflow

```mermaid
sequenceDiagram
    participant G as Guest
    participant A as Next.js Application
    participant R as Cloudflare R2
    participant D as MongoDB

    G->>A: Open QR upload link
    A->>D: Validate upload token
    G->>A: Request upload URL
    A->>R: Generate presigned URL
    A-->>G: Return upload URL
    G->>R: Upload photograph
    G->>A: Confirm upload
    A->>R: Verify uploaded object
    A->>D: Create pending photo record
    A-->>G: Upload successful
```

## 9.3 Moderation Workflow

```mermaid
flowchart TD
    A[Guest uploads photo] --> B[Photo stored privately]
    B --> C[Pending moderation]
    C --> D{Admin or Manager review}
    D -->|Approve| E[Create approved image]
    D -->|Reject| F[Mark rejected]
    E --> G[Publish to public gallery]
    F --> H[Keep private or delete]
```

## 9.4 Storage Organization

A suggested R2 object-key structure:

```text
weddings/
  {weddingId}/
    pending/
      {photoId}
    approved/
      {photoId}
      thumbnails/
        {photoId}
```

Actual storage keys will be generated by the backend and will not be accepted directly from untrusted clients.

## 9.5 Image Processing

The application will use an image-processing library such as Sharp.

The processing workflow will:

1. Verify the uploaded image.
2. Generate optimized image derivatives.
3. Generate thumbnails.
4. Remove unnecessary EXIF metadata.
5. Store the approved derivatives.
6. Update photo metadata in MongoDB.

Supported V1 formats:

- JPEG
- PNG
- WebP

Suggested initial upload limits:

- Maximum image size: 10 MB.
- Maximum files per upload: 10.

These are initial application limits and can be adjusted after testing.

## 9.6 QR Code Management

Each photo album or event upload destination will have an associated QR code.

Admin and Manager users can:

- View the QR code.
- Download the QR code.
- Disable the upload link.
- Regenerate the upload link.

Regenerating a link must invalidate the previous token.

---

# 10. Scheduled Jobs and Notifications

## 10.1 Scheduled Processing

Vercel Schedules will invoke a protected Next.js endpoint periodically.

The scheduled endpoint will process due RSVP reminders.

The target V1 frequency is every 15 minutes, subject to the availability and limits of the selected Vercel plan and scheduling product.

## 10.2 Reminder Logic

The application will create reminder records for eligible family/event combinations.

A reminder is eligible when:

- The family has RSVP status Attending.
- The event is approaching its scheduled start time.
- The reminder has not already been successfully sent.
- The reminder has not been cancelled or invalidated.

The intended reminder time is 24 hours before the event.

## 10.3 Reminder Processing

```mermaid
flowchart TD
    A[Vercel Scheduled Invocation] --> B[Authenticate Scheduled Request]
    B --> C[Query Due Reminders]
    C --> D[Check RSVP and Event Status]
    D --> E{Eligible?}
    E -->|No| F[Skip or Update Status]
    E -->|Yes| G[Send through Resend]
    G --> H{Successful?}
    H -->|Yes| I[Record Sent Status]
    H -->|No| J[Record Failure]
```

## 10.4 Reliability

Reminder processing must be idempotent.

This means that processing the same reminder more than once must not result in duplicate successful sends.

The system will:

- Track reminder status.
- Record successful delivery attempts.
- Retry eligible failed operations carefully.
- Recheck RSVP status before sending.
- Avoid marking failed sends as successful.

The application will not rely on a continuously running background process.

## 10.5 Email Delivery in V1

Because the project will not have a verified sending domain, real guest email delivery is deferred.

Resend will be used in testing mode for development and template testing.

Membership invitations and guest RSVP links will be generated for manual sharing.

The reminder processing architecture will be retained so that real delivery can be enabled in the future.

---

# 11. Public Wedding Website Architecture

## 11.1 Purpose

Each wedding can have a public wedding website.

The website will use predefined templates and display selected wedding information.

## 11.2 URL Structure

Example:

```text
https://wedding-management.vercel.app/w/{slug}
```

Each wedding will have a unique slug.

## 11.3 Website Content

The public website may display:

- Couple information.
- Wedding date.
- Wedding location.
- Event schedule.
- Venue details.
- Approved photo gallery.
- YouTube livestream URL.
- RSVP links where appropriate.

## 11.4 Rendering

Public wedding websites will use server rendering where appropriate.

This helps search engines and visitors receive the initial page content without depending entirely on client-side rendering.

Private dashboard pages will use the appropriate authenticated rendering and data-access mechanisms.

---

# 12. Deployment Architecture

## 12.1 Deployment Overview

The primary application will be deployed through Vercel.

```mermaid
flowchart TB
    DEV[Developer]
    GH[GitHub Repository]
    V[Vercel Deployment]
    DB[(MongoDB Atlas)]
    R2[(Cloudflare R2)]
    RS[Resend]

    DEV --> GH
    GH --> V
    V --> DB
    V --> R2
    V --> RS
```

## 12.2 Deployment Process

1. Developer pushes changes to GitHub.
2. Vercel builds the Next.js application.
3. TypeScript and build checks are performed.
4. Successful changes are deployed.
5. Environment variables are supplied through Vercel project configuration.
6. The application connects to MongoDB Atlas and Cloudflare R2.

## 12.3 Environment Configuration

Development and production configurations must be separated.

Important environment variables include:

```env
MONGODB_URI=
AUTH_SECRET=
APP_URL=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_PENDING=
R2_BUCKET_APPROVED=
R2_PUBLIC_BASE_URL=
RESEND_API_KEY=
CRON_SECRET=
```

Secret values must never be committed to GitHub or exposed to frontend code.

## 12.4 Database Region

Mumbai is the preferred region for MongoDB Atlas and Vercel compute.

If the Atlas Free cluster does not offer Mumbai, use an available region and select the closest compatible Vercel compute region.

---

# 13. Proposed Project Structure

The project will use a single Git repository.

```text
wedding-management/
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── (public)/
│   │   └── api/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── wedding/
│   │   ├── membership/
│   │   ├── events/
│   │   ├── tasks/
│   │   ├── guests/
│   │   ├── rsvp/
│   │   ├── expenses/
│   │   ├── vendors/
│   │   ├── website/
│   │   ├── gallery/
│   │   └── notifications/
│   │
│   ├── components/
│   ├── lib/
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── storage/
│   │   ├── email/
│   │   └── scheduler/
│   │
│   └── types/
│
├── public/
├── scripts/
├── tests/
├── package.json
├── tsconfig.json
└── README.md
```

Each module should contain its own models, services, validation schemas, and related types where appropriate.

Shared utilities and infrastructure integrations will remain outside the business modules.

---

# 14. Performance and Reliability Considerations

## 14.1 Database Performance

- Use indexes for frequently queried fields.
- Scope wedding queries using `weddingId`.
- Use pagination for large lists.
- Avoid unnecessary database queries.
- Reuse database connections where possible.

## 14.2 Image Performance

- Store original and optimized image versions separately.
- Generate thumbnails.
- Avoid loading full-resolution photographs in gallery previews.
- Use appropriate Next.js image optimization and caching configuration.
- Ensure private uploads cannot be cached or publicly accessed before approval.

## 14.3 API Performance

- Keep API handlers focused.
- Move business logic into service modules.
- Avoid unnecessary external service calls.
- Use pagination for guest, expense, and photo lists.
- Handle long-running image operations carefully within Vercel execution limits.

## 14.4 Reliability

The application should handle:

- Database connection failures.
- Invalid or expired guest links.
- Failed photo uploads.
- Failed scheduled invocations.
- Duplicate RSVP submissions.
- Duplicate reminder processing.
- Invalid image files.

Appropriate error responses and logs should be provided.

---

# 15. Testing Strategy

## 15.1 Unit Testing

Recommended tool: Vitest.

Test business logic such as:

- Role permissions.
- RSVP status calculations.
- Expense calculations.
- Reminder eligibility.
- Photo moderation rules.
- Membership restrictions.

## 15.2 Integration Testing

Test interactions between:

- Route Handlers and services.
- Services and MongoDB.
- Authentication and authorization.
- R2 upload operations.
- Reminder processing.

## 15.3 End-to-End Testing

Recommended tool: Playwright.

Important scenarios:

1. User registers and logs in.
2. User creates a wedding workspace.
3. Admin invites a Manager.
4. Manager accesses shared wedding data.
5. Manager cannot perform Admin-only operations.
6. Admin creates an event.
7. Admin adds a guest family.
8. Guest submits an RSVP.
9. Admin and Manager review photographs.
10. Approved photographs appear in the public gallery.
11. Public wedding website displays the correct information.

## 15.4 Security Testing

Verify:

- Wedding data isolation.
- Role-based access.
- Guest token restrictions.
- Session handling.
- Upload validation.
- API rate limiting.
- Access to pending photographs.

---

# 16. Backup, Monitoring, and Maintenance

## 16.1 Database Backup

The application will use MongoDB Atlas Free initially.

Because automated backup availability may be limited on the free tier, periodic manual database exports will be used for project protection.

Backup files must be stored securely and must not be committed to the source repository.

## 16.2 Logging

The application should record:

- Application errors.
- Authentication failures.
- Important administrative operations.
- Photo moderation actions.
- Upload failures.
- Reminder processing results.

Sensitive values, passwords, session tokens, and guest access tokens must not be written to logs.

## 16.3 Monitoring

Initially, the project will use available Vercel deployment and function logs, along with application-level error logging.

A paid monitoring platform is not required for V1.

---

# 17. Limitations and Future Enhancements

## 17.1 V1 Limitations

The initial release will not include:

- Verified-domain guest email delivery.
- WhatsApp or SMS notifications.
- Payment processing.
- Native mobile applications.
- Vendor login or vendor portals.
- Accommodation and travel management.
- Seating arrangements.
- AI-based planning.
- Facial recognition.
- Photo comments and likes.
- Video uploads.
- Custom wedding domains.
- Multiple wedding workspaces per user.
- Advanced budget forecasting.

## 17.2 Future Enhancements

Potential future improvements include:

- Real transactional email delivery.
- WhatsApp notifications.
- Google authentication.
- Custom wedding domains.
- Advanced photo processing.
- Regional wedding templates.
- More detailed expense reporting.
- Improved reminder scheduling.
- Dedicated background job processing if usage grows.
- Additional wedding member permissions.

The modular monolithic architecture allows these enhancements to be introduced without immediately migrating to microservices.

---

# 18. Architectural Decisions Summary

| ID | Decision | Selected Approach |
|---|---|---|
| ADR-01 | Architecture style | Modular monolith |
| ADR-02 | Frontend and backend framework | Next.js |
| ADR-03 | Programming language | TypeScript |
| ADR-04 | Backend API | Next.js Route Handlers |
| ADR-05 | Hosting | Vercel Hobby |
| ADR-06 | Database | MongoDB Atlas Free |
| ADR-07 | Database region | Mumbai preferred, if available |
| ADR-08 | Database access | Mongoose |
| ADR-09 | Authentication | Simple email/password |
| ADR-10 | Object storage | Cloudflare R2 |
| ADR-11 | Email provider | Resend testing mode |
| ADR-12 | Scheduled processing | Vercel Schedules |
| ADR-13 | Timezone | Asia/Kolkata |
| ADR-14 | Photo moderation | Mandatory before publication |
| ADR-15 | Photo formats | JPEG, PNG, WebP |
| ADR-16 | Public website hosting | Vercel-provided domain |
| ADR-17 | Guest access | Secure RSVP and upload tokens |
| ADR-18 | Application deployment | Single primary application deployment |

---

# 19. Conclusion

The proposed architecture provides a simple, maintainable, and cost-conscious foundation for the Indian Wedding Management Platform.

Using Next.js, TypeScript, MongoDB Atlas, Cloudflare R2, Resend, and Vercel allows the application to be developed and deployed without introducing unnecessary infrastructure.

The modular monolithic design keeps the project manageable while maintaining clear boundaries between its functional areas.

The architecture supports the primary V1 requirements, including collaborative wedding planning, event management, guest RSVP, expense tracking, public wedding websites, and moderated photo galleries.

The design also provides a path for future enhancements without requiring a complete architectural redesign.

**End of Document**