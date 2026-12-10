# API Design Document
## Indian Wedding Management Platform

**Document Version:** 1.0  
**Status:** Proposed API Specification  
**Project Type:** College / Portfolio Project  
**Architecture:** Modular Monolith  
**Backend Framework:** Next.js Route Handlers  
**Programming Language:** TypeScript  
**API Style:** REST  
**Database:** MongoDB Atlas  
**ODM:** Mongoose  

---

# 1. Introduction

## 1.1 Purpose

This document defines the API architecture and endpoint specifications for the Indian Wedding Management Platform.

It describes how the frontend communicates with the backend and how the backend exposes application functionality through REST APIs.

The document covers:

- API architecture and conventions.
- Authentication and session management.
- Role-based access control.
- Wedding workspace management.
- Membership invitations.
- Event and task management.
- Guest family management.
- RSVP operations.
- Expense tracking.
- Vendor management.
- Public wedding websites.
- Photo albums and uploads.
- Photo moderation.
- Scheduled processing.
- Error handling and security.

This document will serve as a reference during backend implementation and API testing.

## 1.2 Application Overview

The Indian Wedding Management Platform enables couples and their families to plan and manage wedding activities through a shared workspace.

The application provides two authenticated roles:

- Admin
- Manager

Guests do not require accounts. They access limited functionality through personalized RSVP links and event-specific photo-upload links.

## 1.3 API Design Goals

The API architecture aims to:

1. Provide a consistent interface between frontend and backend.
2. Keep endpoints simple and predictable.
3. Enforce Admin and Manager permissions.
4. Protect wedding data through workspace-level isolation.
5. Support guest access without requiring guest accounts.
6. Support direct image uploads to Cloudflare R2.
7. Make API responses predictable and easy to consume.
8. Keep the implementation suitable for a learning project.

---

# 2. API Architecture

## 2.1 API Technology

The backend APIs will be implemented using Next.js Route Handlers.

The APIs will run in the Node.js runtime and use TypeScript.

The backend will use:

| Technology | Responsibility |
|---|---|
| Next.js Route Handlers | HTTP endpoint implementation |
| TypeScript | API implementation |
| Mongoose | Database operations |
| MongoDB Atlas | Persistent data storage |
| Zod | Basic request validation |
| Cloudflare R2 | Photo storage |
| Resend | Email testing |

## 2.2 API Communication

The frontend will communicate with the backend using HTTP requests.

JSON will be used for normal request and response bodies.

Photographs will be uploaded directly from the browser to Cloudflare R2 using presigned URLs.

## 2.3 High-Level API Flow

```mermaid
flowchart TD
    A[Frontend Request] --> B[Next.js Route Handler]
    B --> C{Public or Protected API?}

    C -->|Protected| D[Authenticate User]
    D --> E[Check Wedding Membership]
    E --> F[Check Role Permissions]

    C -->|Public| G[Validate Guest or Public Access]

    F --> H[Validate Request Data]
    G --> H

    H --> I[Service Layer]
    I --> J[Mongoose]
    J --> K[(MongoDB Atlas)]
    K --> L[JSON Response]
```

## 2.4 API Base URL

The application will use the Vercel deployment URL.

Example:

```text
https://wedding-management.vercel.app
```

API endpoints will use the `/api` prefix.

Example:

```text
https://wedding-management.vercel.app/api/auth/login
```

A separate API version prefix is not required for V1.

---

# 3. API Conventions

## 3.1 HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve resources |
| POST | Create a resource or perform an operation |
| PATCH | Partially update an existing resource |
| DELETE | Delete or revoke a resource |

## 3.2 Content Type

JSON requests will use:

```http
Content-Type: application/json
```

Photo upload requests to R2 will use the image's actual MIME type.

## 3.3 Identifiers

MongoDB ObjectIds will be used for resource identifiers.

Example:

```text
/api/events/65a123456789abcdef123456
```

Resource identifiers must be validated and checked against the authenticated user's wedding.

## 3.4 Date and Time Format

API timestamps will use ISO 8601 format.

Example:

```json
{
  "startsAt": "2027-02-13T10:30:00+05:30"
}
```

The backend will normalize timestamps and store them in UTC.

The application timezone is:

`Asia/Kolkata`

Dates and times displayed to users will be converted to Indian Standard Time.

## 3.5 Currency Format

Financial values will be represented as integer paise in API requests and responses.

Example:

```json
{
  "amountPaise": 5000000
}
```

This represents ₹50,000.

The frontend will convert user-entered rupee amounts into paise before submission and format paise as INR for display.

## 3.6 Naming Conventions

- JSON properties use camelCase.
- Resource endpoints use plural nouns where appropriate.
- Object identifiers use MongoDB ObjectId values.
- Boolean fields use descriptive names such as `isPublished`.
- Status values use the predefined lowercase values documented for each resource.

---

# 4. API Response Structure

## 4.1 Successful Responses

Successful API responses will follow a consistent structure.

Example:

```json
{
  "success": true,
  "data": {
    "id": "65a123456789abcdef123456",
    "name": "Mehendi Ceremony"
  }
}
```

## 4.2 Successful List Responses

List endpoints will return an array of records with pagination information when applicable.

```json
{
  "success": true,
  "data": [
    {
      "id": "65a123456789abcdef123456",
      "name": "Mehendi Ceremony"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 35,
    "totalPages": 2
  }
}
```

## 4.3 Error Responses

Errors will follow a common format.

```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested event was not found."
  }
}
```

Detailed internal error information, database queries, stack traces, and secrets must never be returned to clients.

## 4.4 HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 202 | Request accepted for processing |
| 204 | Request successful with no response body |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict with existing data |
| 413 | Uploaded file too large |
| 415 | Unsupported media type |
| 422 | Request data violates a business rule |
| 429 | Too many requests |
| 500 | Internal server error |
| 503 | External service temporarily unavailable |

---

# 5. Authentication and Authorization

## 5.1 Authentication Method

The application will use simple email-and-password authentication.

V1 will not include:

- Email verification.
- Google login.
- Social login.
- Multi-factor authentication.
- Complex account verification workflows.

Passwords will be securely hashed using bcrypt or Argon2id.

The database will store only password hashes.

## 5.2 Session Management

After successful login, the backend will create a server-managed session.

The session token will be:

- Cryptographically random.
- Stored as a hash in MongoDB.
- Sent to the browser through a secure cookie.

Cookie settings:

| Attribute | Value |
|---|---|
| HttpOnly | True |
| Secure | True in production |
| SameSite | Lax |
| Path | `/` |
| Expiration | Recommended seven days |

Logout will invalidate the session in MongoDB.

## 5.3 Authentication Requirements

Protected API requests must include the authenticated session cookie.

The backend will:

1. Read the session cookie.
2. Hash the presented token.
3. Find the matching session.
4. Confirm the session has not expired.
5. Retrieve the associated user.
6. Retrieve the user's wedding membership.
7. Check permissions before performing the requested operation.

## 5.4 Role-Based Permissions

| Operation | Admin | Manager | Guest |
|---|---|---|---|
| View wedding information | Yes | Yes | Public information only |
| Edit wedding information | Yes | Yes | No |
| Manage events | Yes | Yes | No |
| Manage tasks | Yes | Yes | No |
| View expense records | Yes | Yes | No |
| View total expense dashboard summary | Yes | No | No |
| Manage guest families | Yes | Yes | No |
| Manage RSVPs | Yes | Yes | Own invitation only |
| Manage vendors | Yes | Yes | No |
| Manage wedding website | Yes | Yes | Public view only |
| Manage photo albums | Yes | Yes | No |
| Upload photographs | Yes | Yes | Through upload link |
| Moderate photographs | Yes | Yes | No |
| Invite members | Yes | No | No |
| Remove members | Yes | No | No |
| Change member roles | Yes | No | No |
| Delete wedding workspace | Yes | No | No |

## 5.5 Tenant Isolation

All protected operations involving wedding-owned information must verify the user's wedding membership.

The backend must not trust a `weddingId` supplied by the frontend without checking the associated membership.

A user can belong to only one wedding in V1.

Managers and Admins share the same wedding data, subject to the role restrictions above.

## 5.6 CSRF Protection

Because authenticated API requests use cookies, state-changing requests must be protected against cross-site request forgery.

The implementation should use appropriate same-origin checks and a CSRF protection mechanism where needed.

The application should also use secure cookie settings and rate-limit sensitive endpoints.

---

# 6. Authentication APIs

Base path:

`/api/auth`

## 6.1 Register User

**Endpoint:** `POST /api/auth/register`

**Access:** Public

**Description:** Creates a new user account.

### Request Body

```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "password": "ExamplePassword123"
}
```

### Successful Response

**Status:** 201 Created

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "65a123456789abcdef123456",
      "name": "Rahul Sharma",
      "email": "rahul@example.com"
    }
  }
}
```

### Business Rules

- Email addresses must be unique.
- Email addresses will be normalized to lowercase.
- Passwords must be hashed before storage.
- Passwords must not be returned in API responses.
- Registration does not automatically create a wedding.
- Email verification is not required in V1.

## 6.2 Login

**Endpoint:** `POST /api/auth/login`

**Access:** Public

**Description:** Authenticates a user and creates a session.

### Request Body

```json
{
  "email": "rahul@example.com",
  "password": "ExamplePassword123"
}
```

### Successful Response

**Status:** 200 OK

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "65a123456789abcdef123456",
      "name": "Rahul Sharma",
      "email": "rahul@example.com"
    },
    "weddingMembership": {
      "weddingId": "65b123456789abcdef123456",
      "role": "admin"
    }
  }
}
```

The response will also set the session cookie.

### Business Rules

- Invalid credentials must return a generic authentication error.
- Login requests must be rate-limited.
- The session token must not be returned in JSON.
- A user without a wedding membership may log in but will need to create or join a wedding.

## 6.3 Logout

**Endpoint:** `POST /api/auth/logout`

**Access:** Authenticated

**Description:** Invalidates the current session.

### Successful Response

**Status:** 200 OK

```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully."
  }
}
```

The session cookie will be cleared.

## 6.4 Get Current User

**Endpoint:** `GET /api/auth/me`

**Access:** Authenticated

**Description:** Retrieves the currently authenticated user and their workspace membership.

### Successful Response

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "65a123456789abcdef123456",
      "name": "Rahul Sharma",
      "email": "rahul@example.com"
    },
    "membership": {
      "weddingId": "65b123456789abcdef123456",
      "role": "admin"
    }
  }
}
```

---

# 7. Wedding Workspace APIs

Base path:

`/api/weddings`

## 7.1 Create Wedding

**Endpoint:** `POST /api/weddings`

**Access:** Authenticated user without an existing wedding membership.

**Description:** Creates a wedding workspace.

### Request Body

```json
{
  "name": "Rahul and Priya's Wedding",
  "weddingDate": "2027-02-15",
  "location": "Mumbai, Maharashtra",
  "timezone": "Asia/Kolkata"
}
```

### Successful Response

**Status:** 201 Created

```json
{
  "success": true,
  "data": {
    "id": "65b123456789abcdef123456",
    "name": "Rahul and Priya's Wedding",
    "weddingDate": "2027-02-15",
    "location": "Mumbai, Maharashtra",
    "timezone": "Asia/Kolkata",
    "role": "admin"
  }
}
```

### Business Rules

- A user can create only one wedding.
- The creator automatically becomes an Admin.
- An initial wedding membership must be created.
- A default wedding website configuration should also be created.
- Wedding creation and membership creation should be handled as one logical operation.

## 7.2 Get Current Wedding

**Endpoint:** `GET /api/weddings/current`

**Access:** Admin or Manager

**Description:** Retrieves the authenticated user's wedding.

### Successful Response

```json
{
  "success": true,
  "data": {
    "id": "65b123456789abcdef123456",
    "name": "Rahul and Priya's Wedding",
    "weddingDate": "2027-02-15",
    "timezone": "Asia/Kolkata",
    "location": "Mumbai, Maharashtra"
  }
}
```

## 7.3 Update Wedding

**Endpoint:** `PATCH /api/weddings/current`

**Access:** Admin or Manager

**Request Body**

```json
{
  "name": "Rahul and Priya's Wedding Celebration",
  "location": "Mumbai, Maharashtra"
}
```

**Description:** Updates wedding workspace information.

### Business Rules

The wedding date and timezone may be changed where appropriate.

Changing an event or wedding date must be reflected in future reminder calculations.

## 7.4 Delete Wedding

**Endpoint:** `DELETE /api/weddings/current`

**Access:** Admin only

**Description:** Deletes the wedding workspace and its associated application data.

### Request Body

```json
{
  "confirmation": "DELETE"
}
```

### Business Rules

- Only Admins can delete a wedding.
- The operation must verify the user's role.
- Public website access and guest upload links must be disabled.
- Associated photographs must be deleted from R2.
- Related database records must be cleaned up.
- The operation should be designed to tolerate failures and retries.

---

# 8. Dashboard API

## 8.1 Get Dashboard Data

**Endpoint:** `GET /api/dashboard`

**Access:** Admin or Manager

**Description:** Retrieves the data required for the main dashboard.

### Successful Response for Admin

```json
{
  "success": true,
  "data": {
    "weddingCountdown": {
      "weddingDate": "2027-02-15",
      "daysRemaining": 30
    },
    "upcomingEvents": [],
    "pendingTasks": {
      "count": 12
    },
    "expenseSummary": {
      "totalExpensesPaise": 125000000
    }
  }
}
```

### Successful Response for Manager

```json
{
  "success": true,
  "data": {
    "weddingCountdown": {
      "weddingDate": "2027-02-15",
      "daysRemaining": 30
    },
    "upcomingEvents": [],
    "pendingTasks": {
      "count": 12
    }
  }
}
```

### Business Rules

- Dashboard data must be scoped to the authenticated user's wedding.
- Upcoming events must exclude cancelled events.
- Pending tasks include tasks that are not completed.
- Only Admins receive the total-expenses dashboard summary.
- Managers must not receive the expense summary through the API.

---

# 9. Membership APIs

Base path:

`/api/members`

## 9.1 Get Wedding Members

**Endpoint:** `GET /api/members`

**Access:** Admin or Manager

**Description:** Retrieves all wedding members.

### Successful Response

```json
{
  "success": true,
  "data": [
    {
      "userId": "65a123456789abcdef123456",
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "role": "admin"
    },
    {
      "userId": "65a223456789abcdef123456",
      "name": "Amit Sharma",
      "email": "amit@example.com",
      "role": "manager"
    }
  ]
}
```

## 9.2 Create Membership Invitation

**Endpoint:** `POST /api/members/invitations`

**Access:** Admin only

**Description:** Generates a membership invitation link.

### Request Body

```json
{
  "email": "amit@example.com",
  "role": "manager"
}
```

### Successful Response

**Status:** 201 Created

```json
{
  "success": true,
  "data": {
    "invitationId": "65c123456789abcdef123456",
    "email": "amit@example.com",
    "role": "manager",
    "invitationUrl": "https://wedding-management.vercel.app/join/secure-token",
    "expiresAt": "2026-12-16T10:00:00.000Z"
  }
}
```

### Business Rules

- Only Admins can invite members.
- Managers cannot invite members.
- The invitation role must be Admin or Manager.
- The invitation URL will be shared manually.
- Resend email delivery is not required in V1.
- The raw invitation token is returned only when generated.
- Only the hashed token is stored in MongoDB.
- A user who already belongs to a wedding cannot accept another invitation.

## 9.3 List Membership Invitations

**Endpoint:** `GET /api/members/invitations`

**Access:** Admin only

**Description:** Retrieves pending and historical invitations for the wedding.

## 9.4 View Public Membership Invitation

**Endpoint:** `GET /api/public/membership-invitations/:token`

**Access:** Public token

**Description:** Retrieves basic information about an invitation.

The response may contain:

- Wedding name.
- Invited email.
- Assigned role.
- Invitation expiration.
- Invitation status.

Sensitive workspace information will not be returned.

## 9.5 Accept Membership Invitation

**Endpoint:** `POST /api/public/membership-invitations/:token/accept`

**Access:** Authenticated user with a valid invitation token.

**Description:** Accepts a wedding membership invitation.

### Successful Response

```json
{
  "success": true,
  "data": {
    "weddingId": "65b123456789abcdef123456",
    "role": "manager",
    "message": "Invitation accepted successfully."
  }
}
```

### Business Rules

- The user must be authenticated.
- The invitation token must be valid and unexpired.
- The accepting user's email must match the invited email.
- The user must not already belong to another wedding.
- A membership document must be created.
- The invitation must be marked accepted.
- Invitation acceptance should be handled as one logical operation.

Because V1 does not require email verification, matching the email address is an account-level consistency check rather than proof of email ownership. The invitation token remains the access credential.

## 9.6 Revoke Membership Invitation

**Endpoint:** `DELETE /api/members/invitations/:invitationId`

**Access:** Admin only

**Description:** Revokes an outstanding membership invitation.

## 9.7 Change Member Role

**Endpoint:** `PATCH /api/members/:userId/role`

**Access:** Admin only

### Request Body

```json
{
  "role": "admin"
}
```

### Business Rules

- Only Admins can change roles.
- At least one Admin must remain in the wedding.
- The user must belong to the current wedding.

## 9.8 Remove Member

**Endpoint:** `DELETE /api/members/:userId`

**Access:** Admin only

**Description:** Removes a user from the wedding membership.

### Business Rules

- Only Admins can remove members.
- An Admin cannot remove the last remaining Admin.
- Membership removal must immediately revoke the removed user's access.
- Historical records created by the user should be preserved.

---

# 10. Event Management APIs

Base path:

`/api/events`

## 10.1 Get Events

**Endpoint:** `GET /api/events`

**Access:** Admin or Manager

**Optional Query Parameters**

| Parameter | Description |
|---|---|
| `status` | Filter by scheduled or cancelled |
| `from` | Start date |
| `to` | End date |
| `page` | Page number |
| `limit` | Number of records |

### Example

```http
GET /api/events?status=scheduled&page=1&limit=20
```

## 10.2 Get Event by ID

**Endpoint:** `GET /api/events/:eventId`

**Access:** Admin or Manager

## 10.3 Create Event

**Endpoint:** `POST /api/events`

**Access:** Admin or Manager

### Request Body

```json
{
  "name": "Mehendi Ceremony",
  "category": "pre_wedding",
  "description": "Mehendi celebration",
  "startsAt": "2027-02-13T10:30:00+05:30",
  "endsAt": "2027-02-13T14:00:00+05:30",
  "venue": "Mumbai",
  "livestreamUrl": null
}
```

### Successful Response

**Status:** 201 Created

```json
{
  "success": true,
  "data": {
    "id": "65d123456789abcdef123456",
    "name": "Mehendi Ceremony",
    "startsAt": "2027-02-13T05:00:00.000Z",
    "endsAt": "2027-02-13T08:30:00.000Z",
    "status": "scheduled"
  }
}
```

## 10.4 Update Event

**Endpoint:** `PATCH /api/events/:eventId`

**Access:** Admin or Manager

### Request Body

```json
{
  "name": "Mehendi Celebration",
  "venue": "Mumbai Convention Center"
}
```

## 10.5 Cancel Event

**Endpoint:** `PATCH /api/events/:eventId`

**Access:** Admin or Manager

### Request Body

```json
{
  "status": "cancelled"
}
```

### Business Rules

- Events belong to the current wedding.
- Event timestamps are stored in UTC.
- Cancelled events are excluded from upcoming-event displays.
- Existing RSVP records and associated expenses must be preserved.
- Events with dependent records should generally be cancelled rather than hard-deleted.
- Tasks are not associated with individual events.

## 10.6 Delete Event

**Endpoint:** `DELETE /api/events/:eventId`

**Access:** Admin only

Hard deletion should be allowed only when it will not leave dependent records inconsistent.

If invitations, albums, expenses, or other dependent records exist, the API should return `409 Conflict` and require the event to be cancelled instead.

---

# 11. Task Management APIs

Base path:

`/api/tasks`

## 11.1 Get Tasks

**Endpoint:** `GET /api/tasks`

**Access:** Admin or Manager

**Optional Query Parameters**

| Parameter | Description |
|---|---|
| `status` | Filter by task status |
| `assignedToUserId` | Filter by assigned Manager |
| `page` | Page number |
| `limit` | Number of records |

Allowed statuses:

- `todo`
- `in_progress`
- `completed`

## 11.2 Create Task

**Endpoint:** `POST /api/tasks`

**Access:** Admin or Manager

### Request Body

```json
{
  "title": "Finalize wedding photographer",
  "assignedToUserId": "65a223456789abcdef123456"
}
```

### Successful Response

**Status:** 201 Created

```json
{
  "success": true,
  "data": {
    "id": "65e123456789abcdef123456",
    "title": "Finalize wedding photographer",
    "assignedToUserId": "65a223456789abcdef123456",
    "status": "todo"
  }
}
```

## 11.3 Update Task

**Endpoint:** `PATCH /api/tasks/:taskId`

**Access:** Admin or Manager

### Request Body

```json
{
  "title": "Finalize photographer contract",
  "status": "in_progress"
}
```

## 11.4 Delete Task

**Endpoint:** `DELETE /api/tasks/:taskId`

**Access:** Admin or Manager

### Business Rules

- Tasks belong to the wedding.
- Tasks are shared by all wedding members.
- Tasks are not linked to events.
- Tasks do not have deadlines or priority values.
- Assigned users must be Managers in the same wedding.
- Only valid task statuses may be stored.

---

# 12. Guest Family Management APIs

Base path:

`/api/guests`

## 12.1 Get Guest Families

**Endpoint:** `GET /api/guests`

**Access:** Admin or Manager

**Optional Query Parameters**

| Parameter | Description |
|---|---|
| `search` | Search family name or contact |
| `page` | Page number |
| `limit` | Number of records |

## 12.2 Get Guest Family by ID

**Endpoint:** `GET /api/guests/:guestFamilyId`

**Access:** Admin or Manager

## 12.3 Create Guest Family

**Endpoint:** `POST /api/guests`

**Access:** Admin or Manager

### Request Body

```json
{
  "familyName": "Sharma Family",
  "contactName": "Amit Sharma",
  "email": "amit@example.com",
  "contactNumber": "+919876543210",
  "notes": "Family friends"
}
```

## 12.4 Update Guest Family

**Endpoint:** `PATCH /api/guests/:guestFamilyId`

**Access:** Admin or Manager

### Request Body

```json
{
  "contactNumber": "+919876543211",
  "notes": "Updated contact information"
}
```

## 12.5 Delete Guest Family

**Endpoint:** `DELETE /api/guests/:guestFamilyId`

**Access:** Admin or Manager

### Business Rules

- Guest families belong to a wedding.
- Guests do not receive application accounts.
- Guest contact details are optional.
- Event-specific attendee counts are maintained in the guest invitation collection.
- Deletion must also account for associated invitations.

---

# 13. Guest Invitation and RSVP APIs

Base paths:

- `/api/guests`
- `/api/guest-event-invitations`
- `/api/public/rsvp`

## 13.1 Create Event Invitation

**Endpoint:** `POST /api/guests/:guestFamilyId/invitations`

**Access:** Admin or Manager

**Description:** Creates an event-specific invitation for a family.

### Request Body

```json
{
  "eventId": "65d123456789abcdef123456"
}
```

### Successful Response

**Status:** 201 Created

```json
{
  "success": true,
  "data": {
    "invitationId": "65f123456789abcdef123456",
    "eventId": "65d123456789abcdef123456",
    "rsvpStatus": "pending",
    "attendeeCount": 0,
    "rsvpUrl": "https://wedding-management.vercel.app/rsvp/secure-token"
  }
}
```

### Business Rules

- A guest family can have one invitation per event.
- The guest family and event must belong to the same wedding.
- Every invitation receives a separate secure RSVP token.
- The raw token is returned only when generated.
- Only the hashed token is stored.
- RSVP links are shared manually in V1.

## 13.2 Get Family Invitations

**Endpoint:** `GET /api/guests/:guestFamilyId/invitations`

**Access:** Admin or Manager

**Description:** Retrieves all event invitations for a guest family.

## 13.3 Get Event Invitations

**Endpoint:** `GET /api/guest-event-invitations?eventId={eventId}`

**Access:** Admin or Manager

**Optional Query Parameters**

| Parameter | Description |
|---|---|
| `eventId` | Filter by event |
| `rsvpStatus` | Filter by RSVP status |
| `page` | Page number |
| `limit` | Number of records |

## 13.4 Regenerate RSVP Link

**Endpoint:** `POST /api/guest-event-invitations/:invitationId/regenerate-link`

**Access:** Admin or Manager

**Description:** Generates a new RSVP token and invalidates the previous link.

### Successful Response

```json
{
  "success": true,
  "data": {
    "invitationId": "65f123456789abcdef123456",
    "rsvpUrl": "https://wedding-management.vercel.app/rsvp/new-secure-token"
  }
}
```

## 13.5 Get Public RSVP Information

**Endpoint:** `GET /api/public/rsvp/:token`

**Access:** Public token

**Description:** Retrieves the invitation information for a guest.

### Successful Response

```json
{
  "success": true,
  "data": {
    "familyName": "Sharma Family",
    "event": {
      "name": "Mehendi Ceremony",
      "startsAt": "2027-02-13T05:00:00.000Z",
      "venue": "Mumbai"
    },
    "rsvpStatus": "pending",
    "attendeeCount": 0
  }
}
```

Contact details and internal wedding records will not be exposed.

## 13.6 Submit RSVP

**Endpoint:** `POST /api/public/rsvp/:token`

**Access:** Public token

### Request Body

```json
{
  "rsvpStatus": "attending",
  "attendeeCount": 4
}
```

### Successful Response

```json
{
  "success": true,
  "data": {
    "rsvpStatus": "attending",
    "attendeeCount": 4,
    "message": "Your RSVP has been recorded."
  }
}
```

### RSVP Rules

| Status | Attendee Count |
|---|---:|
| `pending` | 0 |
| `attending` | Greater than 0 |
| `not_attending` | 0 |

### Important Rules

- RSVP is managed independently for every event.
- No individual guest names are collected.
- There is no predefined maximum attendee count.
- A valid RSVP token is required.
- The token must belong to the requested invitation.
- RSVP changes must not affect other event invitations for the same family.

## 13.7 Delete Event Invitation

**Endpoint:** `DELETE /api/guest-event-invitations/:invitationId`

**Access:** Admin or Manager

**Description:** Removes an invitation when it is no longer required.

Existing RSVP data should be handled according to the wedding's data-retention requirements.

---

# 14. Expense Management APIs

Base path:

`/api/expenses`

## 14.1 Get Expenses

**Endpoint:** `GET /api/expenses`

**Access:** Admin or Manager

**Optional Query Parameters**

| Parameter | Description |
|---|---|
| `eventId` | Filter by event |
| `category` | Filter by expense category |
| `status` | Filter by payment status |
| `page` | Page number |
| `limit` | Number of records |

If `eventId` is not provided, the endpoint should support retrieving all expenses for the wedding.

## 14.2 Get Expense by ID

**Endpoint:** `GET /api/expenses/:expenseId`

**Access:** Admin or Manager

## 14.3 Create Expense

**Endpoint:** `POST /api/expenses`

**Access:** Admin or Manager

### Request Body

```json
{
  "title": "Wedding Photographer",
  "amountPaise": 5000000,
  "amountPaidPaise": 2500000,
  "category": "Photography",
  "paidByName": "Rahul's Family",
  "status": "partially_paid",
  "eventId": "65d123456789abcdef123456"
}
```

The `eventId` field is optional.

### Successful Response

**Status:** 201 Created

```json
{
  "success": true,
  "data": {
    "id": "660123456789abcdef123456",
    "title": "Wedding Photographer",
    "amountPaise": 5000000,
    "amountPaidPaise": 2500000,
    "status": "partially_paid"
  }
}
```

## 14.4 Update Expense

**Endpoint:** `PATCH /api/expenses/:expenseId`

**Access:** Admin or Manager

### Request Body

```json
{
  "amountPaidPaise": 5000000,
  "status": "paid"
}
```

## 14.5 Delete Expense

**Endpoint:** `DELETE /api/expenses/:expenseId`

**Access:** Admin or Manager

### Business Rules

- Expenses belong to a wedding.
- Event association is optional.
- Amounts are stored in integer paise.
- Paid amount must not exceed total amount.
- A partially paid expense must have a paid amount greater than zero and less than the total.
- No budget forecasting or budget planning APIs are required in V1.
- Managers can retrieve individual expense records.
- The expense summary on the main dashboard is Admin-only.

---

# 15. Vendor Management APIs

Base path:

`/api/vendors`

## 15.1 Get Vendors

**Endpoint:** `GET /api/vendors`

**Access:** Admin or Manager

**Optional Query Parameters**

| Parameter | Description |
|---|---|
| `category` | Filter by vendor category |
| `search` | Search vendor name |
| `page` | Page number |
| `limit` | Number of records |

## 15.2 Get Vendor by ID

**Endpoint:** `GET /api/vendors/:vendorId`

**Access:** Admin or Manager

## 15.3 Create Vendor

**Endpoint:** `POST /api/vendors`

**Access:** Admin or Manager

### Request Body

```json
{
  "name": "Royal Photography Studio",
  "category": "Photography",
  "contactNumber": "+919876543210",
  "notes": "Photography and videography services",
  "eventIds": [
    "65d123456789abcdef123456"
  ]
}
```

## 15.4 Update Vendor

**Endpoint:** `PATCH /api/vendors/:vendorId`

**Access:** Admin or Manager

## 15.5 Delete Vendor

**Endpoint:** `DELETE /api/vendors/:vendorId`

**Access:** Admin or Manager

### Business Rules

- Vendors belong to a wedding.
- Vendors can be associated with multiple events.
- Vendors do not have application accounts.
- Vendor functionality is limited to a basic directory in V1.

---

# 16. Wedding Website APIs

Base path:

`/api/website`

## 16.1 Get Website Configuration

**Endpoint:** `GET /api/website`

**Access:** Admin or Manager

**Description:** Retrieves the current wedding's website configuration.

## 16.2 Update Website Configuration

**Endpoint:** `PATCH /api/website`

**Access:** Admin or Manager

### Request Body

```json
{
  "templateKey": "template-1",
  "coupleNames": {
    "partnerOne": "Rahul",
    "partnerTwo": "Priya"
  },
  "welcomeMessage": "We invite you to celebrate our wedding.",
  "storyText": "Our story...",
  "sectionVisibility": {
    "events": true,
    "gallery": true,
    "story": true,
    "livestream": true
  }
}
```

## 16.3 Publish Website

**Endpoint:** `POST /api/website/publish`

**Access:** Admin or Manager

**Description:** Makes the wedding website publicly accessible.

### Business Rules

- A website must have a unique slug.
- Only configured templates may be selected.
- Only approved gallery images may appear publicly.
- The website must belong to the authenticated user's wedding.

## 16.4 Unpublish Website

**Endpoint:** `POST /api/website/unpublish`

**Access:** Admin or Manager

**Description:** Makes the wedding website private.

## 16.5 Get Public Wedding Website

**Endpoint:** `GET /api/public/weddings/:slug`

**Access:** Public

**Description:** Retrieves the published wedding website information.

### Successful Response

```json
{
  "success": true,
  "data": {
    "coupleNames": {
      "partnerOne": "Rahul",
      "partnerTwo": "Priya"
    },
    "welcomeMessage": "We invite you to celebrate our wedding.",
    "templateKey": "template-1",
    "events": [],
    "galleryPreview": [],
    "sectionVisibility": {
      "events": true,
      "gallery": true,
      "story": true,
      "livestream": true
    }
  }
}
```

### Business Rules

- Only published websites can be retrieved.
- Unpublished weddings must not expose website content.
- Private guest information must never be included.
- Public gallery responses must include approved photographs only.
- YouTube livestream URLs may be included where configured.

---

# 17. Photo Gallery and Upload APIs

The photo gallery uses MongoDB for metadata and Cloudflare R2 for image files.

Photo uploads will use direct browser-to-R2 communication.

This avoids sending large image files through the Next.js application server.

## 17.1 Album APIs

Base path:

`/api/albums`

### Get Albums

**Endpoint:** `GET /api/albums`

**Access:** Admin or Manager

### Create Album

**Endpoint:** `POST /api/albums`

**Access:** Admin or Manager

**Request Body**

```json
{
  "name": "Haldi Ceremony",
  "category": "Haldi",
  "eventId": "65d123456789abcdef123456"
}
```

### Get Album

**Endpoint:** `GET /api/albums/:albumId`

**Access:** Admin or Manager

### Update Album

**Endpoint:** `PATCH /api/albums/:albumId`

**Access:** Admin or Manager

### Delete Album

**Endpoint:** `DELETE /api/albums/:albumId`

**Access:** Admin or Manager

Deletion must account for photographs stored in R2.

---

## 17.2 Create or Regenerate Event Upload Link

**Endpoint:** `POST /api/events/:eventId/upload-link`

**Access:** Admin or Manager

**Description:** Generates an event-specific photo upload link and associated QR destination.

### Request Body

```json
{
  "albumId": "662123456789abcdef123456"
}
```

### Successful Response

```json
{
  "success": true,
  "data": {
    "uploadLinkId": "663123456789abcdef123456",
    "uploadUrl": "https://wedding-management.vercel.app/upload/secure-token",
    "status": "active"
  }
}
```

### Business Rules

- An event can have only one active upload link.
- Creating a replacement link disables the previous link.
- The previous token must stop authorizing new uploads immediately.
- The raw token is returned only when generated.
- QR generation can be performed by the frontend using the returned URL.

If the URL is lost, the Admin or Manager can generate a replacement link.

## 17.3 Disable Event Upload Link

**Endpoint:** `DELETE /api/events/:eventId/upload-link`

**Access:** Admin or Manager

**Description:** Disables the active upload link.

## 17.4 Request Guest Upload URL

**Endpoint:** `POST /api/public/uploads/:token/presign`

**Access:** Public upload token

**Description:** Generates a temporary R2 upload URL for a guest photograph.

### Request Body

```json
{
  "fileName": "haldi-photo.jpg",
  "contentType": "image/jpeg",
  "fileSize": 2500000
}
```

### Successful Response

```json
{
  "success": true,
  "data": {
    "uploadId": "664123456789abcdef123456",
    "uploadUrl": "https://r2-presigned-upload-url",
    "method": "PUT",
    "headers": {
      "Content-Type": "image/jpeg"
    },
    "expiresAt": "2027-02-13T12:05:00.000Z"
  }
}
```

### Business Rules

- The upload token must be valid and active.
- The file must belong to the event's designated upload album.
- Only JPEG, PNG, and WebP are supported.
- Maximum file size: 10 MB.
- Maximum number of files per guest upload session: 10.
- Short-lived presigned URLs must be used.
- The application creates a photo record in `uploading` status.
- The backend generates the object key.
- The browser uploads directly to R2.

## 17.5 Request Organizer Upload URL

**Endpoint:** `POST /api/albums/:albumId/uploads/presign`

**Access:** Admin or Manager

**Description:** Generates a presigned URL for an organizer photograph upload.

The request body and response format are equivalent to the guest upload endpoint.

Organizer photographs will also enter the moderation workflow before public publication.

## 17.6 Complete Guest Upload

**Endpoint:** `POST /api/public/uploads/:token/:uploadId/complete`

**Access:** Public upload token

**Description:** Confirms that the guest photograph has been uploaded to R2.

### Successful Response

```json
{
  "success": true,
  "data": {
    "photoId": "665123456789abcdef123456",
    "status": "pending_review",
    "message": "Photograph uploaded successfully and is awaiting approval."
  }
}
```

### Business Rules

- Verify the upload token.
- Verify that the upload record belongs to the token's event and album.
- Confirm the uploaded object exists in R2.
- Verify the actual file size and image content.
- Change the photo status to `pending_review`.
- Reject invalid or incomplete uploads.

## 17.7 Complete Organizer Upload

**Endpoint:** `POST /api/uploads/:uploadId/complete`

**Access:** Admin or Manager

**Description:** Confirms an organizer photo upload.

The same object verification and moderation rules apply.

## 17.8 Get Album Photos

**Endpoint:** `GET /api/albums/:albumId/photos`

**Access:** Admin or Manager

**Optional Query Parameters**

| Parameter | Description |
|---|---|
| `status` | pending_review, approved, rejected |
| `page` | Page number |
| `limit` | Number of photos |

## 17.9 Get Public Gallery

**Endpoint:** `GET /api/public/weddings/:slug/gallery`

**Access:** Public

**Optional Query Parameters**

| Parameter | Description |
|---|---|
| `albumId` | Filter by album |
| `page` | Page number |
| `limit` | Number of photos |

Only approved and published images may be returned.

Pending, rejected, and deleted images must never be exposed through this endpoint.

---

# 18. Photo Moderation APIs

## 18.1 Get Pending Photos

**Endpoint:** `GET /api/photos?status=pending_review`

**Access:** Admin or Manager

**Description:** Retrieves photographs requiring moderation.

## 18.2 Approve or Reject Photo

**Endpoint:** `PATCH /api/photos/:photoId/moderation`

**Access:** Admin or Manager

### Request Body - Approve

```json
{
  "decision": "approved"
}
```

### Request Body - Reject

```json
{
  "decision": "rejected"
}
```

### Successful Response

```json
{
  "success": true,
  "data": {
    "photoId": "665123456789abcdef123456",
    "status": "approved",
    "reviewedAt": "2027-02-13T14:00:00.000Z"
  }
}
```

### Business Rules

- Only Admins and Managers can moderate photographs.
- The photograph must belong to their wedding.
- Only pending photographs can be reviewed.
- Approved photographs must have optimized derivatives before publication.
- Rejected photographs remain private.
- Reviewer information must be recorded.

## 18.3 Delete Photograph

**Endpoint:** `DELETE /api/photos/:photoId`

**Access:** Admin or Manager

**Description:** Deletes a photograph and its associated storage objects.

### Business Rules

The deletion process must remove or schedule deletion of:

- Original photograph.
- Approved image.
- Thumbnail.
- Associated database metadata.

The public gallery must stop exposing the image.

---

# 19. Scheduled Processing APIs

The application uses Vercel Schedules for periodic processing.

Guest email reminders are deferred in V1 because the project does not have a verified sending domain.

## 19.1 Process Due Reminders

**Endpoint:** `GET /api/internal/scheduled/process-reminders`

**Access:** Internal scheduled invocation only.

**Description:** Provides an endpoint for Vercel Schedules to process due reminder records.

### Authentication

The request must include the configured scheduled-job secret.

Example:

```http
Authorization: Bearer <CRON_SECRET>
```

The endpoint must fail closed when the secret is missing or invalid.

### V1 Behavior

Because guest email delivery is disabled, the endpoint will not send real guest reminders.

The route and reminder-processing logic can be retained for future activation.

When email delivery is enabled, it should:

1. Retrieve due reminders.
2. Recheck the event and RSVP status.
3. Process eligible reminders.
4. Send email through Resend.
5. Record successful sends.
6. Record failures for controlled retry.
7. Prevent duplicate successful sends.

### Reliability Rules

- Processing must be idempotent.
- Reminder records must track processing status.
- Failed operations must not be marked as successful.
- A later scheduled run must be able to recover eligible records.
- Sensitive scheduled-job credentials must never be logged.

---

# 20. API Endpoint Summary

The following table provides a consolidated list of V1 endpoints.

## 20.1 Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/auth/me` | Authenticated |

## 20.2 Wedding

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/weddings` | Authenticated, no existing membership |
| GET | `/api/weddings/current` | Admin / Manager |
| PATCH | `/api/weddings/current` | Admin / Manager |
| DELETE | `/api/weddings/current` | Admin |

## 20.3 Dashboard

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/dashboard` | Admin / Manager |

## 20.4 Membership

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/members` | Admin / Manager |
| GET | `/api/members/invitations` | Admin |
| POST | `/api/members/invitations` | Admin |
| GET | `/api/public/membership-invitations/:token` | Public token |
| POST | `/api/public/membership-invitations/:token/accept` | Authenticated |
| DELETE | `/api/members/invitations/:invitationId` | Admin |
| PATCH | `/api/members/:userId/role` | Admin |
| DELETE | `/api/members/:userId` | Admin |

## 20.5 Events

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | Admin / Manager |
| GET | `/api/events/:eventId` | Admin / Manager |
| POST | `/api/events` | Admin / Manager |
| PATCH | `/api/events/:eventId` | Admin / Manager |
| DELETE | `/api/events/:eventId` | Admin |

## 20.6 Tasks

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/tasks` | Admin / Manager |
| POST | `/api/tasks` | Admin / Manager |
| PATCH | `/api/tasks/:taskId` | Admin / Manager |
| DELETE | `/api/tasks/:taskId` | Admin / Manager |

## 20.7 Guests and RSVP

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/guests` | Admin / Manager |
| GET | `/api/guests/:guestFamilyId` | Admin / Manager |
| POST | `/api/guests` | Admin / Manager |
| PATCH | `/api/guests/:guestFamilyId` | Admin / Manager |
| DELETE | `/api/guests/:guestFamilyId` | Admin / Manager |
| GET | `/api/guests/:guestFamilyId/invitations` | Admin / Manager |
| POST | `/api/guests/:guestFamilyId/invitations` | Admin / Manager |
| GET | `/api/guest-event-invitations` | Admin / Manager |
| POST | `/api/guest-event-invitations/:invitationId/regenerate-link` | Admin / Manager |
| GET | `/api/public/rsvp/:token` | Public token |
| POST | `/api/public/rsvp/:token` | Public token |
| DELETE | `/api/guest-event-invitations/:invitationId` | Admin / Manager |

## 20.8 Expenses

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/expenses` | Admin / Manager |
| GET | `/api/expenses/:expenseId` | Admin / Manager |
| POST | `/api/expenses` | Admin / Manager |
| PATCH | `/api/expenses/:expenseId` | Admin / Manager |
| DELETE | `/api/expenses/:expenseId` | Admin / Manager |

## 20.9 Vendors

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/vendors` | Admin / Manager |
| GET | `/api/vendors/:vendorId` | Admin / Manager |
| POST | `/api/vendors` | Admin / Manager |
| PATCH | `/api/vendors/:vendorId` | Admin / Manager |
| DELETE | `/api/vendors/:vendorId` | Admin / Manager |

## 20.10 Website

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/website` | Admin / Manager |
| PATCH | `/api/website` | Admin / Manager |
| POST | `/api/website/publish` | Admin / Manager |
| POST | `/api/website/unpublish` | Admin / Manager |
| GET | `/api/public/weddings/:slug` | Public |
| GET | `/api/public/weddings/:slug/gallery` | Public |

## 20.11 Gallery and Photos

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/albums` | Admin / Manager |
| POST | `/api/albums` | Admin / Manager |
| GET | `/api/albums/:albumId` | Admin / Manager |
| PATCH | `/api/albums/:albumId` | Admin / Manager |
| DELETE | `/api/albums/:albumId` | Admin / Manager |
| POST | `/api/events/:eventId/upload-link` | Admin / Manager |
| DELETE | `/api/events/:eventId/upload-link` | Admin / Manager |
| POST | `/api/public/uploads/:token/presign` | Public token |
| POST | `/api/albums/:albumId/uploads/presign` | Admin / Manager |
| POST | `/api/public/uploads/:token/:uploadId/complete` | Public token |
| POST | `/api/uploads/:uploadId/complete` | Admin / Manager |
| GET | `/api/albums/:albumId/photos` | Admin / Manager |
| GET | `/api/photos` | Admin / Manager |
| PATCH | `/api/photos/:photoId/moderation` | Admin / Manager |
| DELETE | `/api/photos/:photoId` | Admin / Manager |

## 20.12 Scheduled Processing

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/internal/scheduled/process-reminders` | Scheduled invocation |

---

# 21. Validation and Error Handling

## 21.1 Basic Request Validation

Although V1 does not include email verification, incoming API data must still receive basic checks.

Examples:

- Required fields must be present.
- ObjectIds must be valid.
- Dates must be valid.
- Status values must belong to the allowed set.
- Numeric values must be within permitted ranges.
- File formats and sizes must be checked.
- Referenced documents must belong to the current wedding.

Zod and Mongoose will be used for the corresponding validation responsibilities.

## 21.2 Common Error Codes

| Error Code | Meaning |
|---|---|
| `VALIDATION_ERROR` | Invalid request data |
| `UNAUTHENTICATED` | Login required |
| `INVALID_CREDENTIALS` | Incorrect login credentials |
| `FORBIDDEN` | Permission denied |
| `WEDDING_NOT_FOUND` | Wedding does not exist |
| `WEDDING_MEMBERSHIP_REQUIRED` | User does not belong to wedding |
| `RESOURCE_NOT_FOUND` | Requested record not found |
| `DUPLICATE_RESOURCE` | Resource already exists |
| `INVITATION_EXPIRED` | Invitation has expired |
| `INVALID_INVITATION_TOKEN` | Invalid invitation token |
| `INVALID_RSVP_TOKEN` | Invalid RSVP link |
| `INVALID_UPLOAD_TOKEN` | Invalid photo upload link |
| `UPLOAD_EXPIRED` | Upload URL or token expired |
| `UNSUPPORTED_FILE_TYPE` | Unsupported image format |
| `FILE_TOO_LARGE` | File exceeds maximum size |
| `INVALID_RSVP_ATTENDEE_COUNT` | RSVP count does not match status |
| `LAST_ADMIN_REQUIRED` | Cannot remove or demote the last Admin |
| `TOO_MANY_REQUESTS` | Rate limit exceeded |
| `INTERNAL_SERVER_ERROR` | Unexpected server error |

---

# 22. Security Requirements

## 22.1 Authentication Security

- Use secure password hashing.
- Never return password hashes.
- Store hashed session tokens.
- Use secure HTTP-only cookies.
- Rate-limit login requests.
- Avoid exposing whether an email account exists through overly specific authentication errors.

## 22.2 Token Security

RSVP, membership invitation, and photo upload tokens must:

- Be cryptographically random.
- Be sufficiently long and unpredictable.
- Be stored as hashes.
- Be checked for expiry or revocation.
- Be restricted to their intended operation.
- Never be logged.

## 22.3 Authorization Security

- All private endpoints require authentication.
- All wedding-owned data queries must include the authenticated user's wedding scope.
- Role checks must occur on the backend.
- Public endpoints must expose only their explicitly permitted information.

## 22.4 File Upload Security

- Upload URLs must be short-lived.
- File sizes must be checked.
- MIME types must be restricted.
- Actual file content must be verified.
- Pending photographs must remain private.
- Only approved photographs may be served publicly.
- Upload endpoints must be rate-limited.

## 22.5 API Rate Limiting

Rate limiting should be applied to:

- Login attempts.
- Registration attempts.
- RSVP token endpoints.
- Guest upload authorization.
- Membership invitation acceptance.
- Photo upload operations.

A lightweight implementation is sufficient for V1.

---

# 23. API Implementation Structure

The project will use a modular folder structure.

```text
src/
  app/
    api/
      auth/
      weddings/
      dashboard/
      members/
      events/
      tasks/
      guests/
      guest-event-invitations/
      public/
      expenses/
      vendors/
      website/
      albums/
      photos/
      uploads/
      internal/

  modules/
    auth/
      auth.model.ts
      auth.service.ts
      auth.validation.ts

    wedding/
      wedding.model.ts
      wedding.service.ts
      wedding.validation.ts

    membership/
      membership.model.ts
      membership-invitation.model.ts
      membership.service.ts

    events/
      event.model.ts
      event.service.ts

    tasks/
      task.model.ts
      task.service.ts

    guests/
      guest-family.model.ts
      guest-invitation.model.ts
      guest.service.ts

    expenses/
      expense.model.ts
      expense.service.ts

    vendors/
      vendor.model.ts
      vendor.service.ts

    website/
      website.model.ts
      website.service.ts

    gallery/
      photo-album.model.ts
      photo.model.ts
      photo-upload-link.model.ts
      gallery.service.ts

    notifications/
      reminder.model.ts
      reminder.service.ts

  lib/
    auth/
    api/
    database/
    security/
    validation/

  infrastructure/
    database/
    storage/
    email/
    scheduler/
```

## 23.1 Route Handler Responsibilities

Route Handlers should:

1. Receive and parse the HTTP request.
2. Authenticate the request if required.
3. Obtain the user's wedding membership.
4. Check the required role.
5. Perform basic request validation.
6. Call the appropriate service.
7. Return the standardized response.

## 23.2 Service Layer Responsibilities

Services should:

- Contain business rules.
- Enforce wedding-level ownership.
- Perform database operations through Mongoose.
- Coordinate operations across collections.
- Interact with Cloudflare R2 where needed.
- Handle transaction and retry requirements.
- Return structured results to Route Handlers.

Business logic should not be duplicated across Route Handlers.

---

# 24. API Testing Strategy

## 24.1 Testing Tools

Recommended tools:

- Postman or Bruno for manual API testing.
- Vitest for unit testing.
- Playwright for end-to-end testing.

## 24.2 Authentication Testing

Test scenarios:

1. Register a new user.
2. Register using an existing email.
3. Log in with valid credentials.
4. Log in with invalid credentials.
5. Access a protected endpoint without a session.
6. Log out.
7. Attempt to reuse an invalidated session.

## 24.3 Authorization Testing

Test scenarios:

1. Admin can invite a Manager.
2. Manager cannot invite another member.
3. Manager cannot remove members.
4. Manager cannot change roles.
5. Manager cannot delete a wedding.
6. Manager cannot access the total-expenses dashboard summary.
7. A user cannot access another wedding's records.

## 24.4 Guest and RSVP Testing

Test scenarios:

1. Create a guest family.
2. Invite a family to one event.
3. Invite the same family to another event.
4. Submit an Attending response.
5. Submit a Not Attending response.
6. Reject an invalid attendee count.
7. Reject an expired or revoked RSVP link.
8. Prevent access to another family's invitation.

## 24.5 Photo Upload Testing

Test scenarios:

1. Generate an event QR upload link.
2. Upload a JPEG photograph.
3. Upload a PNG photograph.
4. Upload a WebP photograph.
5. Reject an unsupported image type.
6. Reject an oversized image.
7. Reject an expired upload token.
8. Confirm upload completion.
9. Approve a photograph.
10. Reject a photograph.
11. Verify that pending photos are not publicly accessible.
12. Verify that approved photos appear on the public gallery.

## 24.6 Data Isolation Testing

Every feature involving wedding-owned data must be tested using at least two separate wedding workspaces.

A user from one wedding must never be able to access, modify, or delete records belonging to another wedding.

---

# 25. Future API Enhancements

The following APIs are outside the V1 implementation scope:

- Password reset.
- Email verification.
- Google login.
- Real guest email invitations.
- Automated guest email reminders.
- WhatsApp and SMS notifications.
- Payment processing.
- Vendor portal APIs.
- Native mobile APIs.
- Seating management.
- Accommodation management.
- Photo comments and likes.
- AI-based wedding assistance.

These endpoints can be introduced when the corresponding application features are implemented.

---

# 26. Final API Design Summary

| Category | Design |
|---|---|
| API style | REST |
| Backend framework | Next.js Route Handlers |
| Programming language | TypeScript |
| Base path | `/api` |
| Request format | JSON |
| Standard response | JSON |
| Authentication | Email and password |
| Session mechanism | Secure HTTP-only cookies |
| Authorization | Admin / Manager RBAC |
| Tenant isolation | Wedding-scoped queries |
| Validation | Basic Zod and Mongoose checks |
| Database | MongoDB Atlas |
| Database access | Mongoose |
| File upload | Presigned Cloudflare R2 URLs |
| Guest authentication | Secure purpose-specific tokens |
| Photo moderation | Admin / Manager approval |
| Scheduled processing | Vercel Schedules |
| Email delivery | Resend testing mode |
| Guest notifications | Manual sharing in V1 |
| Timezone | Asia/Kolkata |
| Currency | INR, stored in paise |

---

# 27. Conclusion

The API design provides a consistent communication layer between the frontend and backend of the Indian Wedding Management Platform.

The REST API structure separates application features into logical resource groups while maintaining centralized authentication, authorization, and wedding-level data isolation.

The design supports the major V1 requirements, including collaborative wedding planning, event management, task tracking, guest invitations, RSVP, expense management, vendors, public wedding websites, and moderated photo galleries.

The API architecture is intentionally simple and suitable for the project's free-tier infrastructure and learning objectives.

The endpoint structure and service-layer organization provide a foundation for implementing the backend without introducing unnecessary architectural complexity.

**End of API Design Document**