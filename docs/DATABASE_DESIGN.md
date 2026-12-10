# Database Design Document (DDD)
## Indian Wedding Management Platform

**Document Version:** 1.0  
**Status:** Proposed Database Design  
**Project Type:** College / Portfolio Project  
**Database:** MongoDB Atlas  
**ODM:** Mongoose  
**Programming Language:** TypeScript  
**Architecture:** Modular Monolith  

---

# 1. Introduction

## 1.1 Purpose

This document defines the database architecture and data model for the Indian Wedding Management Platform.

It describes:

- Database organization and collection design.
- Document structures and field definitions.
- Relationships between collections.
- Primary and secondary indexes.
- Data integrity constraints.
- Tenant-level data isolation.
- Data access patterns.
- Important data workflows.
- Data lifecycle and deletion strategies.

The document will act as a reference when implementing MongoDB collections and Mongoose models.

## 1.2 Database Objectives

The database design aims to achieve the following:

1. Maintain a centralized source of truth for wedding information.
2. Support multiple users collaborating within one wedding workspace.
3. Enforce separation between different wedding workspaces.
4. Support event-specific guest invitations and RSVP responses.
5. Support wedding-level and event-level expenses.
6. Store photograph metadata separately from actual image files.
7. Support photo moderation before public publication.
8. Provide efficient database queries using appropriate indexes.
9. Keep the database design simple enough for a learning project.
10. Allow future enhancements without requiring major database restructuring.

## 1.3 Database Technology

**MongoDB Atlas** will be used as the primary database.

**Mongoose** will provide:

- Schema definitions.
- Data models.
- Document relationships.
- Basic validation.
- Database query operations.
- Index definitions.

**Zod** will be used for basic validation of incoming API data.

MongoDB will store structured application information, while Cloudflare R2 will store photograph files.

---

# 2. Database Architecture Overview

## 2.1 Database Organization

The application will use a single MongoDB database containing multiple collections.

Each collection represents a specific business entity.

The database will follow a reference-based design rather than storing all wedding information inside one large document.

A wedding will act as the primary workspace. Most business collections will include a `weddingId` field to associate documents with their respective workspace.

## 2.2 Proposed Collections

The following collections are planned:

| No. | Collection | Description |
|---:|---|---|
| 1 | users | Registered application users |
| 2 | sessions | Authenticated user sessions |
| 3 | weddings | Wedding workspace information |
| 4 | weddingMemberships | User roles and workspace membership |
| 5 | membershipInvitations | Invitations to join wedding workspaces |
| 6 | events | Wedding events and schedules |
| 7 | tasks | Shared wedding tasks |
| 8 | guestFamilies | Guest family information |
| 9 | guestEventInvitations | Event-specific invitations and RSVP |
| 10 | expenses | Wedding and event expenses |
| 11 | vendors | Vendor information |
| 12 | weddingWebsites | Public wedding website configuration |
| 13 | photoAlbums | Wedding photo albums |
| 14 | photoUploadLinks | Event-specific guest upload links |
| 15 | photos | Photograph metadata and moderation records |
| 16 | reminders | Future scheduled reminder records |

The `reminders` collection is reserved for future automated email delivery. Actual guest email reminders will be deferred in V1 because the application will not have a verified sending domain.

---

# 3. Entity Relationship Design

## 3.1 Entity Relationship Diagram

The following diagram illustrates the main relationships between database collections.

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : has
    USERS ||--o{ WEDDING_MEMBERSHIPS : joins
    WEDDINGS ||--o{ WEDDING_MEMBERSHIPS : contains
    WEDDINGS ||--o{ MEMBERSHIP_INVITATIONS : creates

    WEDDINGS ||--o{ EVENTS : contains
    WEDDINGS ||--o{ TASKS : contains
    WEDDINGS ||--o{ GUEST_FAMILIES : contains

    GUEST_FAMILIES ||--o{ GUEST_EVENT_INVITATIONS : receives
    EVENTS ||--o{ GUEST_EVENT_INVITATIONS : associated

    WEDDINGS ||--o{ EXPENSES : tracks
    WEDDINGS ||--o{ VENDORS : maintains
    WEDDINGS ||--|| WEDDING_WEBSITES : publishes

    WEDDINGS ||--o{ PHOTO_ALBUMS : contains
    EVENTS ||--o{ PHOTO_ALBUMS : associated
    PHOTO_ALBUMS ||--o{ PHOTOS : contains
    EVENTS ||--o{ PHOTO_UPLOAD_LINKS : provides
    WEDDINGS ||--o{ PHOTO_UPLOAD_LINKS : owns

    EVENTS ||--o{ REMINDERS : triggers
    GUEST_FAMILIES ||--o{ REMINDERS : receives
```

## 3.2 Relationship Summary

| Relationship | Type | Explanation |
|---|---|---|
| User – Session | One-to-Many | A user can have multiple active sessions |
| User – Wedding Membership | One-to-One in V1 | One user can belong to only one wedding |
| Wedding – Membership | One-to-Many | A wedding can have multiple members |
| Wedding – Event | One-to-Many | A wedding can contain multiple events |
| Wedding – Task | One-to-Many | A wedding has one shared task list |
| Wedding – Guest Family | One-to-Many | A wedding can invite multiple families |
| Guest Family – Event Invitation | One-to-Many | A family can receive invitations to multiple events |
| Event – Guest Event Invitation | One-to-Many | An event can have multiple invited families |
| Wedding – Expense | One-to-Many | A wedding can contain multiple expenses |
| Wedding – Vendor | One-to-Many | A wedding can maintain multiple vendors |
| Wedding – Website | One-to-One | A wedding has one public website configuration |
| Wedding – Photo Album | One-to-Many | A wedding can contain multiple albums |
| Photo Album – Photo | One-to-Many | An album contains multiple photographs |
| Event – Photo Upload Link | One-to-Many historically | An event can have previous and current upload links |

---

# 4. Database Design Conventions

## 4.1 Document Identifiers

MongoDB ObjectId will be used as the primary identifier for documents.

Each document will use:

`_id: ObjectId`

Related documents will reference one another using ObjectId fields.

Examples:

- `weddingId`
- `userId`
- `eventId`
- `guestFamilyId`
- `albumId`

## 4.2 Naming Conventions

The following naming conventions will be followed:

- Collection names: plural, lowercase.
- Field names: camelCase.
- Reference fields: entity name followed by `Id`.
- Date fields: end with descriptive names such as `createdAt`, `updatedAt`, and `startsAt`.
- Boolean fields: use descriptive names such as `isPublished` and `isActive`.

## 4.3 Timestamps

Mongoose timestamps will be enabled for most collections.

Each applicable document will automatically contain:

- `createdAt`
- `updatedAt`

These fields will be stored as MongoDB Date values.

## 4.4 Date and Time Storage

The application's default timezone will be:

`Asia/Kolkata`

Dates and timestamps will be stored consistently as UTC Date values.

The application will convert them to Indian Standard Time for display and scheduling.

Wedding event start and end times should be stored as complete timestamps rather than separate unassociated strings.

## 4.5 Currency Storage

All financial values will be stored in integer paise.

Example:

| Display Amount | Stored Amount |
|---:|---:|
| ₹100 | 10000 |
| ₹1,500 | 150000 |
| ₹25,000.50 | 2500050 |

This avoids floating-point inaccuracies during financial calculations.

The application will display values in Indian Rupees (INR).

## 4.6 Tenant Identification

Every wedding-owned business document will contain:

`weddingId: ObjectId`

The backend will use this identifier to scope database operations to the authenticated user's wedding workspace.

---

# 5. Detailed Collection Design

## 5.1 Users Collection

**Collection:** `users`

**Purpose:** Stores registered application account information.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | User identifier |
| `name` | String | Yes | User's display name |
| `email` | String | Yes | User email address |
| `passwordHash` | String | Yes | Hashed password |
| `createdAt` | Date | Yes | Account creation date |
| `updatedAt` | Date | Yes | Last account update |

### Example Document

```json
{
  "_id": "ObjectId",
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "passwordHash": "hashed-password-value",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-15T10:00:00.000Z"
}
```

### Design Rules

- Every email address must be stored in normalized lowercase form.
- Email addresses must be unique.
- Passwords must never be stored as plain text.
- Password hashing will use bcrypt or Argon2id.
- Email verification is not required in V1.
- Google and social authentication are excluded.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `email` | Unique | Prevent duplicate accounts |

---

## 5.2 Sessions Collection

**Collection:** `sessions`

**Purpose:** Stores active authenticated user sessions.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Session identifier |
| `userId` | ObjectId | Yes | Reference to user |
| `tokenHash` | String | Yes | Hash of the session token |
| `expiresAt` | Date | Yes | Session expiration time |
| `lastUsedAt` | Date | No | Last session activity |
| `createdAt` | Date | Yes | Session creation time |

### Example Document

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId",
  "tokenHash": "hashed-session-token",
  "expiresAt": "2026-01-22T10:00:00.000Z",
  "lastUsedAt": "2026-01-16T08:00:00.000Z",
  "createdAt": "2026-01-15T10:00:00.000Z"
}
```

### Design Rules

- Session tokens must be cryptographically random.
- Only the token hash should be stored in MongoDB.
- The raw session token should be stored in a secure HTTP-only cookie.
- Expired sessions must not be accepted.
- Logout must invalidate the corresponding session.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `tokenHash` | Unique | Session lookup |
| `userId` | Normal | Retrieve user sessions |
| `expiresAt` | TTL | Automatically remove expired documents |

The application must check expiration itself because MongoDB TTL deletion is asynchronous.

---

## 5.3 Weddings Collection

**Collection:** `weddings`

**Purpose:** Stores the primary wedding workspace information.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Wedding identifier |
| `name` | String | Yes | Wedding workspace name |
| `weddingDate` | Date | Yes | Main wedding date |
| `timezone` | String | Yes | Wedding timezone |
| `location` | String | No | Wedding location |
| `createdByUserId` | ObjectId | Yes | User who created the wedding |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### Example Document

```json
{
  "_id": "ObjectId",
  "name": "Rahul and Priya's Wedding",
  "weddingDate": "2027-02-15T00:00:00.000Z",
  "timezone": "Asia/Kolkata",
  "location": "Mumbai, Maharashtra",
  "createdByUserId": "ObjectId",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-15T10:00:00.000Z"
}
```

### Design Rules

- A wedding represents one planning workspace.
- Multiple Admins and Managers can belong to a wedding.
- All wedding-owned records must reference the corresponding wedding.
- The default timezone is `Asia/Kolkata`.
- Public website slug information will be stored in `weddingWebsites`, not duplicated here.

### Indexes

No additional unique index is required for the basic wedding document.

---

## 5.4 Wedding Memberships Collection

**Collection:** `weddingMemberships`

**Purpose:** Defines which users belong to a wedding and what role they have.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Membership identifier |
| `weddingId` | ObjectId | Yes | Reference to wedding |
| `userId` | ObjectId | Yes | Reference to user |
| `role` | String | Yes | Admin or Manager |
| `invitedByUserId` | ObjectId | No | User who invited the member |
| `joinedAt` | Date | Yes | Membership creation time |

### Allowed Roles

- `admin`
- `manager`

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "userId": "ObjectId",
  "role": "manager",
  "invitedByUserId": "ObjectId",
  "joinedAt": "2026-01-18T09:00:00.000Z"
}
```

### Important Business Rules

1. A user can belong to only one wedding.
2. A wedding can have multiple Admins.
3. A wedding can have multiple Managers.
4. Membership removal is an Admin-only operation.
5. Role changes are restricted to Admins.
6. The application must always retain at least one Admin in a wedding.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `userId` | Unique | Enforce one wedding per user |
| `weddingId, role` | Normal | Retrieve wedding members by role |

The unique `userId` index is one of the most important database constraints in the application.

---

## 5.5 Membership Invitations Collection

**Collection:** `membershipInvitations`

**Purpose:** Stores invitations for users to join a wedding workspace.

This collection allows Admins to generate invitation links that can be copied and shared manually.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Invitation identifier |
| `weddingId` | ObjectId | Yes | Target wedding |
| `invitedEmail` | String | Yes | Intended user's email |
| `role` | String | Yes | Assigned role |
| `tokenHash` | String | Yes | Hashed invitation token |
| `status` | String | Yes | Invitation state |
| `invitedByUserId` | ObjectId | Yes | Admin who generated invitation |
| `expiresAt` | Date | Yes | Invitation expiry |
| `acceptedByUserId` | ObjectId | No | User who accepted |
| `acceptedAt` | Date | No | Acceptance timestamp |
| `createdAt` | Date | Yes | Creation timestamp |

### Invitation Statuses

- `pending`
- `accepted`
- `expired`
- `revoked`

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "invitedEmail": "manager@example.com",
  "role": "manager",
  "tokenHash": "hashed-invitation-token",
  "status": "pending",
  "invitedByUserId": "ObjectId",
  "expiresAt": "2026-01-22T10:00:00.000Z",
  "createdAt": "2026-01-15T10:00:00.000Z"
}
```

### Design Rules

- Only Admins can create membership invitations.
- The invitation token must be unpredictable.
- Only the token hash is stored.
- Invitation expiry must be checked by the backend.
- The invitation token becomes invalid after acceptance, revocation, or expiry.
- Acceptance must verify that the accepting user does not already belong to another wedding.
- The invitation's assigned role cannot be changed by the accepting user.

Because V1 does not include email verification, the invitation token itself acts as the authorization credential. An email match can prevent accidental acceptance under a different account, but it cannot prove ownership of an unverified email address.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `tokenHash` | Unique | Invitation lookup |
| `weddingId, invitedEmail` | Unique partial | Prevent multiple pending invitations to the same email for one wedding |
| `status, expiresAt` | Normal | Find expired and pending invitations |

Expired invitations will be marked expired when checked or during invitation cleanup. They will not be automatically removed immediately.

---

## 5.6 Events Collection

**Collection:** `events`

**Purpose:** Stores wedding events and their schedules.

Examples include:

- Engagement.
- Mehendi.
- Haldi.
- Sangeet.
- Wedding ceremony.
- Reception.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Event identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `name` | String | Yes | Event name |
| `category` | String | No | Event category |
| `description` | String | No | Event description |
| `startsAt` | Date | Yes | Event start timestamp |
| `endsAt` | Date | No | Event end timestamp |
| `venue` | String | No | Venue information |
| `livestreamUrl` | String | No | Optional YouTube livestream |
| `status` | String | Yes | Event state |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### Event Statuses

- `scheduled`
- `cancelled`

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "name": "Mehendi Ceremony",
  "category": "pre_wedding",
  "description": "Mehendi celebration",
  "startsAt": "2027-02-13T10:30:00.000Z",
  "endsAt": "2027-02-13T14:00:00.000Z",
  "venue": "Mumbai",
  "livestreamUrl": null,
  "status": "scheduled",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-15T10:00:00.000Z"
}
```

### Design Rules

- Events belong to one wedding.
- Event types can be customized.
- Events use full timestamps and are stored in UTC.
- Event times are displayed in `Asia/Kolkata`.
- Tasks are not associated with individual events.
- Cancelled events should not appear as upcoming active events.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId, startsAt` | Normal | Retrieve upcoming wedding events |
| `weddingId, status` | Normal | Filter active and cancelled events |

---

## 5.7 Tasks Collection

**Collection:** `tasks`

**Purpose:** Stores the shared task list for the wedding.

Tasks are managed collectively by Admins and Managers.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Task identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `title` | String | Yes | Task title |
| `assignedToUserId` | ObjectId | No | Assigned Manager |
| `status` | String | Yes | Task status |
| `createdByUserId` | ObjectId | Yes | Creator |
| `updatedByUserId` | ObjectId | No | Last updater |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### Task Statuses

- `todo`
- `in_progress`
- `completed`

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "title": "Finalize wedding photographer",
  "assignedToUserId": "ObjectId",
  "status": "in_progress",
  "createdByUserId": "ObjectId",
  "updatedByUserId": "ObjectId",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-16T10:00:00.000Z"
}
```

### Design Rules

- Tasks belong to the wedding, not to individual events.
- Tasks are shared with all wedding members.
- Tasks can optionally be assigned to a Manager.
- The assigned user must be a Manager in the same wedding.
- Tasks do not have due dates, priorities, or overdue tracking in V1.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId, status` | Normal | Filter tasks by status |
| `weddingId, assignedToUserId` | Normal | Retrieve assigned tasks |

---

## 5.8 Guest Families Collection

**Collection:** `guestFamilies`

**Purpose:** Stores family-level guest information.

The application manages invitations at the family level rather than creating individual guest accounts.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Family identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `familyName` | String | Yes | Family name |
| `contactName` | String | No | Primary contact name |
| `email` | String | No | Contact email |
| `contactNumber` | String | No | Contact number |
| `notes` | String | No | Additional notes |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "familyName": "Sharma Family",
  "contactName": "Amit Sharma",
  "email": "amit@example.com",
  "contactNumber": "+919876543210",
  "notes": "Family friends",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-15T10:00:00.000Z"
}
```

### Design Rules

- Guest families belong to one wedding.
- Guest accounts are not required.
- Contact information is optional.
- A family can be invited to multiple wedding events.
- Attendee counts are recorded separately for each event.
- No individual guest records are required in V1.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId` | Normal | Retrieve all wedding guests |
| `weddingId, familyName` | Normal | Search family records |

---

## 5.9 Guest Event Invitations Collection

**Collection:** `guestEventInvitations`

**Purpose:** Stores invitations and RSVP responses for individual guest family and event combinations.

This is an important collection because each family can have a different RSVP response for every wedding event.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Invitation identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `guestFamilyId` | ObjectId | Yes | Guest family reference |
| `eventId` | ObjectId | Yes | Event reference |
| `rsvpStatus` | String | Yes | RSVP status |
| `attendeeCount` | Number | Yes | Number of attendees |
| `rsvpTokenHash` | String | Yes | Hashed private RSVP token |
| `invitedByUserId` | ObjectId | Yes | User who created invitation |
| `respondedAt` | Date | No | RSVP response timestamp |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### RSVP Statuses

- `pending`
- `attending`
- `not_attending`

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "guestFamilyId": "ObjectId",
  "eventId": "ObjectId",
  "rsvpStatus": "attending",
  "attendeeCount": 4,
  "rsvpTokenHash": "hashed-rsvp-token",
  "invitedByUserId": "ObjectId",
  "respondedAt": "2027-02-01T10:00:00.000Z",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2027-02-01T10:00:00.000Z"
}
```

### RSVP Rules

| RSVP Status | Attendee Count |
|---|---|
| Pending | 0 |
| Attending | Greater than 0 |
| Not Attending | 0 |

There will be no predefined maximum attendee count.

### Important Business Rules

1. Every guest family can have only one invitation record per event.
2. A family may be invited to multiple events.
3. Each event invitation has its own RSVP status.
4. Guests can access their RSVP through the personalized link.
5. The token must not expose another family's invitation.
6. The token must be securely generated and stored as a hash.
7. RSVP links can be regenerated, invalidating the previous token.
8. The associated guest family and event must belong to the same wedding.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId, guestFamilyId, eventId` | Unique | Prevent duplicate family/event invitations |
| `rsvpTokenHash` | Unique | Secure RSVP lookup |
| `weddingId, eventId, rsvpStatus` | Normal | Retrieve event RSVP summaries |

---

## 5.10 Expenses Collection

**Collection:** `expenses`

**Purpose:** Stores wedding-related expenses.

Expenses can be associated with the entire wedding or with an individual event.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Expense identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `eventId` | ObjectId | No | Associated event |
| `title` | String | Yes | Expense title |
| `amountPaise` | Number | Yes | Total expense in paise |
| `amountPaidPaise` | Number | No | Amount already paid |
| `category` | String | Yes | Expense category |
| `paidByName` | String | Yes | Person or family that paid |
| `status` | String | Yes | Payment status |
| `createdByUserId` | ObjectId | Yes | Creator |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### Payment Statuses

- `paid`
- `pending`
- `partially_paid`

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "eventId": "ObjectId",
  "title": "Wedding Photographer",
  "amountPaise": 5000000,
  "amountPaidPaise": 2500000,
  "category": "Photography",
  "paidByName": "Rahul's Family",
  "status": "partially_paid",
  "createdByUserId": "ObjectId",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-15T10:00:00.000Z"
}
```

The example represents a total expense of ₹50,000, of which ₹25,000 has been paid.

### Design Rules

- Expenses belong to a wedding.
- Event association is optional.
- Expenses without an event association are wedding-level expenses.
- Amounts are stored in integer paise.
- `amountPaidPaise` is useful when tracking partially paid expenses.
- The paid amount must not exceed the total amount.
- A partially paid expense should have an amount paid greater than zero and less than the total.
- The application does not calculate budgets or financial forecasts.

Both Admins and Managers can access individual expense records.

The total-expenses dashboard widget is restricted to Admins.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId, createdAt` | Normal | Retrieve wedding expenses |
| `weddingId, eventId` | Normal | Retrieve event-specific expenses |
| `weddingId, category` | Normal | Filter by category |

---

## 5.11 Vendors Collection

**Collection:** `vendors`

**Purpose:** Stores the wedding vendor directory.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Vendor identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `name` | String | Yes | Vendor name |
| `category` | String | Yes | Vendor category |
| `contactNumber` | String | No | Contact number |
| `notes` | String | No | Additional information |
| `eventIds` | Array of ObjectId | No | Associated wedding events |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "name": "Royal Photography Studio",
  "category": "Photography",
  "contactNumber": "+919876543210",
  "notes": "Photography and videography services",
  "eventIds": ["ObjectId"],
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-01-15T10:00:00.000Z"
}
```

### Design Rules

- Vendors belong to a wedding.
- A vendor can be associated with multiple events.
- Vendors do not have login accounts.
- Vendor management is limited to a basic directory.
- All event references must belong to the same wedding.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId` | Normal | Retrieve wedding vendors |
| `weddingId, category` | Normal | Filter vendors by category |

---

## 5.12 Wedding Websites Collection

**Collection:** `weddingWebsites`

**Purpose:** Stores public wedding website configuration.

Each wedding will have one public website.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Website identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `slug` | String | Yes | Unique public URL identifier |
| `templateKey` | String | Yes | Selected website template |
| `isPublished` | Boolean | Yes | Website visibility |
| `coupleNames` | Object | Yes | Couple information |
| `welcomeMessage` | String | No | Welcome text |
| `storyText` | String | No | Couple story |
| `livestreamUrl` | String | No | YouTube livestream |
| `sectionVisibility` | Object | Yes | Controls visible sections |
| `publishedAt` | Date | No | Publication time |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "slug": "rahul-priya",
  "templateKey": "template-1",
  "isPublished": true,
  "coupleNames": {
    "partnerOne": "Rahul",
    "partnerTwo": "Priya"
  },
  "welcomeMessage": "We invite you to celebrate our wedding.",
  "storyText": "Our story...",
  "livestreamUrl": "https://www.youtube.com/watch?v=example",
  "sectionVisibility": {
    "events": true,
    "gallery": true,
    "story": true,
    "livestream": true
  },
  "publishedAt": "2026-02-01T10:00:00.000Z",
  "createdAt": "2026-01-15T10:00:00.000Z",
  "updatedAt": "2026-02-01T10:00:00.000Z"
}
```

### Design Rules

- One website configuration per wedding.
- Each website has a unique slug.
- Only published websites are publicly accessible.
- Only approved photos can appear in public galleries.
- Event and venue information should be retrieved from their original collections rather than duplicated unnecessarily.
- The selected template is one of the predefined V1 templates.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId` | Unique | One website per wedding |
| `slug` | Unique | Public website lookup |

---

## 5.13 Photo Albums Collection

**Collection:** `photoAlbums`

**Purpose:** Stores wedding photo album information.

Albums can be organized by event or by category.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Album identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `eventId` | ObjectId | No | Associated event |
| `name` | String | Yes | Album name |
| `category` | String | No | Album category |
| `createdByUserId` | ObjectId | Yes | Creator |
| `createdAt` | Date | Yes | Creation timestamp |
| `updatedAt` | Date | Yes | Update timestamp |

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "eventId": "ObjectId",
  "name": "Haldi Ceremony",
  "category": "Haldi",
  "createdByUserId": "ObjectId",
  "createdAt": "2027-02-13T10:00:00.000Z",
  "updatedAt": "2027-02-13T10:00:00.000Z"
}
```

### Design Rules

- Each album belongs to a wedding.
- Event associations are optional for general wedding albums.
- Guest uploads will be associated with the designated upload album for the event.
- The application must verify that the referenced event belongs to the same wedding.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId, eventId` | Normal | Retrieve event albums |
| `weddingId, category` | Normal | Filter albums by category |

---

## 5.14 Photo Upload Links Collection

**Collection:** `photoUploadLinks`

**Purpose:** Stores event-specific guest photo upload access links.

Each event can have one active QR upload link at a time. Previous links can remain recorded for reference after being disabled or regenerated.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Upload link identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `eventId` | ObjectId | Yes | Associated event |
| `albumId` | ObjectId | Yes | Destination album |
| `tokenHash` | String | Yes | Hashed upload token |
| `status` | String | Yes | Active or disabled |
| `createdByUserId` | ObjectId | Yes | Creator |
| `expiresAt` | Date | No | Optional expiry |
| `disabledAt` | Date | No | Disable timestamp |
| `createdAt` | Date | Yes | Creation timestamp |

### Link Statuses

- `active`
- `disabled`

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "eventId": "ObjectId",
  "albumId": "ObjectId",
  "tokenHash": "hashed-upload-token",
  "status": "active",
  "createdByUserId": "ObjectId",
  "expiresAt": null,
  "disabledAt": null,
  "createdAt": "2027-02-01T10:00:00.000Z"
}
```

### Design Rules

- Upload links are event-specific.
- One active link is allowed per event.
- QR codes contain the raw token in the URL, not its database hash.
- Tokens must be cryptographically random.
- Disabling a link immediately prevents new uploads.
- Regenerating a link invalidates the previous token.
- Upload links are separate from authenticated user sessions.
- Guests do not need accounts.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `tokenHash` | Unique | Secure upload link lookup |
| `weddingId, eventId` | Unique partial | Only one active link per event |

The partial unique index should apply only to documents whose status is `active`.

---

## 5.15 Photos Collection

**Collection:** `photos`

**Purpose:** Stores photograph metadata and moderation information.

The actual photograph files will be stored in Cloudflare R2.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Photo identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `albumId` | ObjectId | Yes | Associated album |
| `uploadLinkId` | ObjectId | No | Guest upload link reference |
| `uploadedByType` | String | Yes | Guest or member |
| `uploadedByUserId` | ObjectId | No | Member uploader |
| `uploaderName` | String | No | Optional uploader display name |
| `originalObjectKey` | String | Yes | Private original object key |
| `approvedObjectKey` | String | No | Approved optimized image key |
| `thumbnailObjectKey` | String | No | Thumbnail object key |
| `fileName` | String | Yes | Original filename |
| `mimeType` | String | Yes | Image content type |
| `fileSize` | Number | Yes | File size in bytes |
| `status` | String | Yes | Upload and moderation status |
| `reviewedByUserId` | ObjectId | No | Reviewer |
| `reviewedAt` | Date | No | Review timestamp |
| `createdAt` | Date | Yes | Upload creation time |
| `updatedAt` | Date | Yes | Update timestamp |

### Photo Statuses

- `uploading`
- `pending_review`
- `approved`
- `rejected`
- `deleted`

### Example Document

```json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "albumId": "ObjectId",
  "uploadLinkId": "ObjectId",
  "uploadedByType": "guest",
  "uploadedByUserId": null,
  "uploaderName": "Guest",
  "originalObjectKey": "weddings/w1/pending/photo1",
  "approvedObjectKey": null,
  "thumbnailObjectKey": null,
  "fileName": "haldi-photo.jpg",
  "mimeType": "image/jpeg",
  "fileSize": 2500000,
  "status": "pending_review",
  "reviewedByUserId": null,
  "reviewedAt": null,
  "createdAt": "2027-02-13T12:00:00.000Z",
  "updatedAt": "2027-02-13T12:00:00.000Z"
}
```

### Design Rules

- Photograph files will never be stored directly in MongoDB.
- All image objects will be stored in Cloudflare R2.
- Original guest uploads remain private.
- Guest uploads initially receive `pending_review` status after upload confirmation.
- Only approved images may appear on the public wedding website.
- Only Admins and Managers can approve, reject, or delete photographs.
- Organizer uploads may also require moderation to keep one consistent gallery publication policy.
- Approval processing creates optimized derivatives.
- Rejected images remain private until deleted.
- Deleting a photo must also schedule or perform deletion of its associated R2 objects.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `weddingId, albumId, status` | Normal | Retrieve album photos by moderation state |
| `weddingId, status, createdAt` | Normal | Retrieve pending uploads |
| `uploadLinkId` | Normal | Identify uploads made through a link |

---

## 5.16 Reminders Collection

**Collection:** `reminders`

**Purpose:** Provides a database structure for future automated guest email reminders.

Automated guest email delivery is deferred in V1. This collection is therefore not required for the initial functioning application.

### Fields

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Reminder identifier |
| `weddingId` | ObjectId | Yes | Parent wedding |
| `eventId` | ObjectId | Yes | Associated event |
| `guestFamilyId` | ObjectId | Yes | Target family |
| `reminderType` | String | Yes | Reminder category |
| `scheduledAt` | Date | Yes | Intended reminder time |
| `status` | String | Yes | Processing status |
| `sentAt` | Date | No | Successful send time |
| `createdAt` | Date | Yes | Creation timestamp |

### Reminder Statuses

- `pending`
- `processing`
- `sent`
- `failed`
- `cancelled`

### Design Rules

- Only families with Attending RSVP status are eligible.
- The intended reminder time is 24 hours before the event.
- A reminder must not be successfully sent more than once.
- RSVP status should be rechecked before delivery.
- This collection will become active when real email delivery is enabled.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| `status, scheduledAt` | Normal | Retrieve due reminders |
| `weddingId, guestFamilyId, eventId, reminderType` | Unique | Prevent duplicate reminder records |

---

# 6. Important Database Constraints

The database architecture must enforce several business rules.

## 6.1 One User, One Wedding

A user must belong to only one wedding in V1.

This will be enforced with a unique index on:

```javascript
{ userId: 1 }
```

in `weddingMemberships`.

## 6.2 Multiple Administrators

A wedding can have multiple Admins and Managers.

The system must prevent the removal or demotion of the last remaining Admin.

## 6.3 One RSVP per Family per Event

A family must have only one invitation record per event.

This will be enforced using a unique compound index:

```javascript
{
  weddingId: 1,
  guestFamilyId: 1,
  eventId: 1
}
```

## 6.4 One Active Upload Link per Event

An event can have historical upload links but only one active link at a time.

A partial unique index will enforce this rule for active documents.

## 6.5 Valid RSVP Attendee Counts

The attendee count must follow these rules:

- Pending: zero.
- Attending: greater than zero.
- Not Attending: zero.

No maximum attendee count will be imposed by the V1 product requirements.

## 6.6 Valid Expense Amounts

The total expense must be a positive integer amount in paise.

The paid amount must be non-negative and cannot exceed the total expense.

Partially paid records must represent an actual partial payment.

## 6.7 Cross-Collection Wedding Consistency

All referenced documents must belong to the same wedding.

Examples:

- An expense's `eventId` must reference an event in the same wedding.
- A guest invitation's family and event must belong to the same wedding.
- A photo's album must belong to the same wedding.
- A photo upload link's event and album must belong to the same wedding.
- A task's assigned user must be a member of the same wedding.

MongoDB does not automatically enforce these cross-document relationships. The application service layer must enforce them.

---

# 7. Indexing Strategy

## 7.1 Index Overview

The following indexes are recommended for the initial application.

| Collection | Index | Type |
|---|---|---|
| users | email | Unique |
| sessions | tokenHash | Unique |
| sessions | userId | Normal |
| sessions | expiresAt | TTL |
| weddingMemberships | userId | Unique |
| weddingMemberships | weddingId + role | Normal |
| membershipInvitations | tokenHash | Unique |
| membershipInvitations | weddingId + invitedEmail | Unique partial |
| events | weddingId + startsAt | Normal |
| events | weddingId + status | Normal |
| tasks | weddingId + status | Normal |
| tasks | weddingId + assignedToUserId | Normal |
| guestFamilies | weddingId | Normal |
| guestEventInvitations | weddingId + guestFamilyId + eventId | Unique |
| guestEventInvitations | rsvpTokenHash | Unique |
| guestEventInvitations | weddingId + eventId + rsvpStatus | Normal |
| expenses | weddingId + createdAt | Normal |
| expenses | weddingId + eventId | Normal |
| vendors | weddingId + category | Normal |
| weddingWebsites | weddingId | Unique |
| weddingWebsites | slug | Unique |
| photoAlbums | weddingId + eventId | Normal |
| photoUploadLinks | tokenHash | Unique |
| photoUploadLinks | weddingId + eventId | Unique partial |
| photos | weddingId + albumId + status | Normal |
| photos | weddingId + status + createdAt | Normal |
| reminders | status + scheduledAt | Normal |
| reminders | weddingId + guestFamilyId + eventId + reminderType | Unique |

## 7.2 Indexing Principles

1. Add indexes for commonly queried fields.
2. Use compound indexes for frequently combined filters.
3. Avoid creating unnecessary indexes.
4. Use unique indexes to enforce important business constraints.
5. Ensure tenant-scoped queries include `weddingId`.
6. Review query performance using MongoDB explain plans when required.

Indexes consume database storage and affect write performance, so additional indexes should be introduced only when justified by actual query patterns.

---

# 8. Data Access and Query Strategy

## 8.1 Wedding-Scoped Queries

Every application query for wedding-owned data must be scoped by `weddingId`.

Example:

```typescript
const tasks = await Task.find({
  weddingId: currentWeddingId
});
```

Avoid queries that retrieve wedding-owned records by document ID alone.

Prefer:

```typescript
const task = await Task.findOne({
  _id: taskId,
  weddingId: currentWeddingId
});
```

This prevents accidental cross-wedding access.

## 8.2 Authentication and Membership Lookup

After login:

1. Validate the user's credentials.
2. Retrieve the user's active session.
3. Find the user's wedding membership.
4. Retrieve the corresponding wedding.
5. Use the membership role to authorize protected operations.

## 8.3 Pagination

Pagination should be used for collections that can grow significantly.

Recommended collections:

- Guest families.
- Expenses.
- Vendors.
- Photo records.
- Tasks.

Cursor-based pagination may be introduced when datasets become larger. Simple page-based pagination is adequate for the initial application.

## 8.4 Mongoose Models

Each collection will have its own Mongoose schema and model.

Models should be organized under their respective functional modules.

Example:

```text
src/
  modules/
    guests/
      guest-family.model.ts
      guest-invitation.model.ts
      guest.service.ts
      guest.validation.ts
```

A common database connection utility should be used to avoid repeatedly creating connections in serverless function instances.

---

# 9. Data Integrity and Validation Strategy

## 9.1 Validation Responsibilities

Validation will take place at two main levels.

**API validation:**

Zod will validate incoming request data, including required fields, data types, and allowed values.

**Database validation:**

Mongoose schemas will enforce field types, required fields, enum values, and basic constraints.

## 9.2 Cross-Document Validation

Cross-document relationships will be checked by service-layer logic.

Examples:

- Confirming an event belongs to the current wedding.
- Confirming an assigned Manager is a member.
- Confirming an album belongs to the same wedding as a photograph.
- Confirming a guest invitation references the correct family and event.

## 9.3 Data Integrity Rules

The application must prevent:

- Duplicate registered email addresses.
- A user joining multiple wedding workspaces.
- Multiple invitations for the same family and event.
- Multiple active upload links for the same event.
- Negative attendee counts.
- Invalid payment amounts.
- Cross-wedding document associations.
- Publishing pending or rejected photographs.

---

# 10. Important Database Workflows

## 10.1 User Registration and Wedding Creation

```mermaid
flowchart TD
    A[User Registers] --> B[Create User Document]
    B --> C[User Creates Wedding]
    C --> D[Create Wedding Document]
    D --> E[Create Admin Membership]
    E --> F[Create Wedding Website Configuration]
    F --> G[Workspace Ready]
```

The creation of the wedding and its initial Admin membership should be treated as one logical operation.

Use a MongoDB transaction where supported. Otherwise, implement failure compensation so an incomplete workspace is not left behind.

## 10.2 Manager Invitation

```mermaid
flowchart TD
    A[Admin Creates Invitation] --> B[Generate Secure Token]
    B --> C[Store Token Hash]
    C --> D[Generate Invitation URL]
    D --> E[Admin Shares Link Manually]
    E --> F[User Creates Account or Logs In]
    F --> G[Validate Invitation]
    G --> H[Check One-Wedding Rule]
    H --> I[Create Membership]
    I --> J[Mark Invitation Accepted]
```

## 10.3 Guest RSVP

```mermaid
flowchart TD
    A[Guest Opens RSVP Link] --> B[Hash and Validate Token]
    B --> C[Retrieve Event Invitation]
    C --> D[Display Event Details]
    D --> E[Guest Submits Response]
    E --> F[Validate Attendee Count]
    F --> G[Update RSVP Record]
```

Each event invitation is updated independently.

## 10.4 Photo Upload

```mermaid
flowchart TD
    A[Guest Scans Event QR] --> B[Validate Upload Token]
    B --> C[Request Presigned URL]
    C --> D[Create Upload Record]
    D --> E[Upload Directly to R2]
    E --> F[Confirm Upload]
    F --> G[Verify Object]
    G --> H[Set Pending Review]
```

## 10.5 Photo Moderation

```mermaid
flowchart TD
    A[Pending Photograph] --> B[Admin or Manager Reviews]
    B --> C{Decision}
    C -->|Approve| D[Generate Optimized Copies]
    D --> E[Set Approved]
    E --> F[Show on Public Gallery]
    C -->|Reject| G[Set Rejected]
    G --> H[Keep Private or Delete]
```

---

# 11. Database Transactions and Consistency

MongoDB supports transactions for operations that need multiple document changes to succeed together, subject to deployment configuration and cluster capabilities.

Transactions should be used where supported and justified.

Important operations include:

- Creating a wedding and its initial membership.
- Accepting a membership invitation and creating membership.
- Creating an event invitation and associated RSVP record.
- Completing photo publication metadata changes.

For operations that involve MongoDB and Cloudflare R2, a MongoDB transaction cannot make both systems atomic.

The application will instead use a controlled workflow:

1. Perform the storage operation.
2. Confirm the storage result.
3. Update the database record.
4. Handle failures and clean up incomplete objects.

Operations should be designed to tolerate retries.

---

# 12. Data Lifecycle and Deletion

## 12.1 User Account

A user account can be deleted only after checking its wedding membership.

The application must prevent the removal of the last Admin from leaving an active workspace without an administrator.

## 12.2 Membership Removal

When an Admin removes a Manager:

- Delete or revoke the membership.
- Invalidate that user's access to the wedding.
- Preserve historical records created by the user.

## 12.3 Event Deletion

If an event has associated expenses, RSVP records, albums, or uploads, deleting the event directly could leave orphaned records.

Recommended V1 behavior:

- Allow events to be cancelled.
- Preserve associated historical records.
- Restrict hard deletion when dependent records exist.

## 12.4 Photo Deletion

When a photograph is deleted:

- Remove or schedule removal of the original R2 object.
- Remove approved derivatives and thumbnails.
- Update the photo's status or delete its metadata according to the deletion operation.

The database and storage must not retain publicly accessible copies of deleted photographs.

## 12.5 Wedding Workspace Deletion

Only Admins can delete a wedding workspace.

The deletion operation must account for all associated collections and R2 objects.

Recommended sequence:

1. Verify the requesting user is an Admin.
2. Confirm the deletion request.
3. Disable public wedding pages and guest upload links.
4. Remove wedding photographs and related R2 objects.
5. Remove dependent wedding records.
6. Remove memberships and invitation records.
7. Remove the wedding document.

For the initial learning project, a sequential deletion process is sufficient. It should be designed to be retryable in case storage or database deletion fails.

---

# 13. Cloudflare R2 and Database Separation

## 13.1 Storage Responsibility

MongoDB and Cloudflare R2 will have separate responsibilities.

| Information | Storage |
|---|---|
| User information | MongoDB |
| Wedding information | MongoDB |
| Event information | MongoDB |
| Guest and RSVP information | MongoDB |
| Expense information | MongoDB |
| Photo metadata | MongoDB |
| Original image files | Cloudflare R2 |
| Approved image files | Cloudflare R2 |
| Thumbnails | Cloudflare R2 |

## 13.2 R2 Object Key Structure

A suggested key structure:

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

MongoDB stores the object keys, while the actual image files remain in R2.

## 13.3 Access Policy

- Pending photographs remain private.
- Approved photographs can be publicly served.
- Upload authorization is provided through short-lived presigned URLs.
- Upload tokens are separate from user sessions.
- Clients must not choose arbitrary storage object keys.

---

# 14. Security Considerations

## 14.1 Database Access

The MongoDB connection string must be stored as a server-side environment variable.

It must never be exposed to frontend code.

## 14.2 Wedding Data Isolation

Every wedding-owned query must be restricted by the authenticated user's wedding membership.

The backend must not rely solely on client-provided identifiers.

## 14.3 Sensitive Data

The following must never be stored in plain text:

- User passwords.
- Session tokens.
- RSVP access tokens.
- Membership invitation tokens.
- Photo upload tokens.

Token hashes should be used for persistent token storage.

## 14.4 Access Control

Database operations must respect the application's Admin and Manager authorization rules.

Guests can only access the limited operations allowed by their secure RSVP or upload links.

---

# 15. Backup and Recovery

## 15.1 Database Backup

The application will initially use MongoDB Atlas Free.

Periodic manual database exports will be used to protect project data where automated backup features are unavailable on the selected tier.

Backup files must:

- Be stored outside the application repository.
- Be protected from unauthorized access.
- Be checked periodically for restorability.

## 15.2 Photograph Backup

R2 stores actual photograph files separately from MongoDB.

Any backup or recovery procedure must account for both:

1. MongoDB metadata.
2. R2 image objects.

Restoring MongoDB alone does not restore deleted or missing image files.

---

# 16. Future Database Enhancements

The current design is intended for V1.

Potential future improvements include:

- More detailed financial reporting.
- Multiple wedding workspaces per user.
- Individual guest records.
- Advanced event attendance analysis.
- Automated notification history.
- Real email delivery.
- More detailed photo metadata.
- Photo comments and likes.
- Advanced audit logging.
- Data export functionality.

These features can be added through additional collections or fields when their requirements become clear.

---

# 17. Final Database Design Summary

| Area | Selected Design |
|---|---|
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Programming language | TypeScript |
| Primary identifier | MongoDB ObjectId |
| Data organization | Separate collections |
| Relationship strategy | Reference-based |
| Tenant isolation | `weddingId` on wedding-owned records |
| User membership | One wedding per user |
| Authentication data | Users and sessions |
| Roles | Admin and Manager |
| Tasks | One shared wedding-level collection |
| Guest management | Family-level records |
| RSVP | Separate record per family and event |
| Expenses | Integer paise, INR |
| Vendors | Basic wedding-level directory |
| Public website | One configuration per wedding |
| Photo albums | Event/category-based |
| Photo metadata | MongoDB |
| Photo files | Cloudflare R2 |
| Photo moderation | Pending, Approved, Rejected |
| Guest access | Secure purpose-specific tokens |
| Indexing | Unique and compound indexes |
| Date handling | UTC storage, Asia/Kolkata display |
| Validation | Zod, Mongoose, service-layer checks |

---

# 18. Conclusion

The proposed database design provides a structured and maintainable foundation for the Indian Wedding Management Platform.

The collection-based architecture separates application responsibilities while maintaining clear relationships between wedding workspaces and their associated data.

The use of `weddingId` as the tenant identifier provides a consistent method for isolating wedding information.

Unique indexes enforce important business rules, particularly the one-wedding-per-user constraint and the one-RSVP-per-family-per-event constraint.

MongoDB stores the application's structured information, while Cloudflare R2 handles photograph storage.

This design is appropriate for the current V1 scope and provides a straightforward foundation for implementing Mongoose models, backend services, and REST APIs.

**End of Database Design Document**