# PRODUCT REQUIREMENTS DOCUMENT
## Indian Wedding Management Platform

| Document Information | Details |
|---|---|
| Product | Indian Wedding Management Platform |
| Version | 1.1 – Consolidated PRD |
| Status | Final Product Scope for V1 |
| Product Type | Web Application |
| Target Market | India |
| Primary Users | Couples and their families |
| Technology Stack | MERN |
| Pricing Model | Free |
| Platform | Web only |

---

# 1. Executive Summary

## 1.1 Product Overview

The Indian Wedding Management Platform is a centralized web application designed to help couples and their families collaboratively plan, organize and manage their wedding.

Indian weddings typically involve multiple ceremonies, family members, guests, vendors, expenses and activities. Planning these activities often requires multiple disconnected tools, including spreadsheets, WhatsApp groups, phone calls and emails.

The proposed application brings these activities into one centralized wedding workspace.

The platform will allow users to:

- Create and manage a wedding.
- Organize multiple wedding events.
- Collaborate with family members through Admin and Manager accounts.
- Create and manage shared wedding tasks.
- Manage guest families and event-wise RSVPs.
- Track wedding expenses.
- Maintain a vendor directory.
- Create a shareable wedding website.
- Share YouTube livestream links.
- Create event-wise photo galleries.
- Generate QR codes allowing guests to upload photographs directly from their phones.

Guests will not need to create accounts or install an application. They will interact with the platform through personalized links and QR-code-based upload pages.

## 1.2 Product Vision

Build a single digital workspace where couples and their families can independently plan and manage their entire Indian wedding.

**Core value proposition:**

One wedding. One shared workspace. Everything organized in one place.

## 1.3 Problem Statement

Wedding planning involves coordinating multiple people, events, responsibilities and resources.

The current planning process often faces these problems:

1. Wedding-related information is scattered across multiple platforms.
2. Family members lack a centralized system for coordinating responsibilities.
3. Tasks and their completion statuses are difficult to track.
4. Guest lists and event-wise attendance are difficult to maintain.
5. Wedding expenses are recorded in different spreadsheets or manually.
6. Guests receive wedding information through disconnected communication channels.
7. Wedding photographs are scattered across the phones of different guests and are difficult to collect after the wedding.

The application aims to solve these problems through a centralized and collaborative platform.

---

# 2. Product Goals and Objectives

## 2.1 Primary Goals

- Enable couples to independently plan their wedding.
- Allow both families to collaborate through a shared workspace.
- Centralize wedding events and planning tasks.
- Simplify guest family management and RSVP collection.
- Maintain a centralized record of wedding expenses.
- Provide an easy-to-use wedding website.
- Simplify wedding photo collection through QR codes.
- Make important wedding information accessible to authorized users.

## 2.2 Success Criteria

The MVP will be considered successful when:

- An Admin can create a wedding workspace.
- Multiple Admins and Managers can access the same wedding.
- Users can create and manage wedding events.
- Users can create, assign and update wedding tasks.
- Users can manage guest families.
- Guest families can RSVP separately for individual events without registration.
- Users can record and manage wedding expenses.
- Users can maintain a vendor directory.
- An Admin or Manager can publish a wedding website using a predefined template.
- Guests can access the public wedding website.
- Guests can access YouTube livestream links.
- Organizers can create event-wise photo albums and QR codes.
- Guests can upload multiple photographs through QR-code links without creating accounts.
- Organizers can review and publish guest-uploaded photographs.

---

# 3. Core Business Rules

These rules define the fundamental architecture and behavior of the application.

| ID | Business Rule |
|---|---|
| BR-01 | One user can belong to only one wedding. |
| BR-02 | One wedding can have multiple users. |
| BR-03 | A wedding can have multiple Admins. |
| BR-04 | A wedding can have multiple Managers. |
| BR-05 | Only two authenticated roles exist: Admin and Manager. |
| BR-06 | Guests never require application accounts. |
| BR-07 | The wedding is the primary workspace around which all product functionality exists. |
| BR-08 | All wedding-related records must be associated with a wedding. |
| BR-09 | All Admins and Managers share access to the same wedding data. |
| BR-10 | There are no private tasks, private expenses or department-specific permissions. |
| BR-11 | Professional wedding planners managing multiple weddings are not supported in V1. |
| BR-12 | Each wedding can contain multiple events. |
| BR-13 | Tasks are maintained in one shared wedding-level list. |
| BR-14 | Tasks do not have due dates or deadline tracking. |
| BR-15 | Guest invitations are sent once per family. |
| BR-16 | Guest RSVPs are collected separately for individual events. |
| BR-17 | Guests provide the number of attendees for each event, not individual attendee names. |
| BR-18 | There is no maximum attendee limit per invited family in V1. |
| BR-19 | Expenses can be associated with the overall wedding or an individual event. |
| BR-20 | Photo galleries are organized by wedding event/category. |
| BR-21 | Each event can have an event-specific photo upload QR code. |
| BR-22 | Guest-uploaded photographs require approval before appearing in the published gallery. |
| BR-23 | Application-generated emails are limited to guest invitations and event reminders. |
| BR-24 | The product is free to use in V1. |

---

# 4. User Roles and Permissions

The application supports exactly two authenticated user roles.

Guests are not application users and do not receive an account or role.

## 4.1 Admin

The Admin is responsible for creating and managing the wedding workspace.

Multiple Admins are supported.

Admin permissions:

- View and edit wedding information.
- Create, edit and delete wedding events.
- Create, edit and delete tasks.
- Assign tasks to Managers.
- Change task statuses.
- Add, edit and remove guest families.
- Send guest invitations.
- View and manage RSVPs.
- Add, edit and delete expenses.
- Access the total-expenses dashboard widget.
- Add, edit and remove vendors.
- Create and manage the wedding website.
- Manage gallery albums and photographs.
- Generate and download photo upload QR codes.
- Approve or reject guest-uploaded photographs.
- Invite additional Admins and Managers.
- Change member roles.
- Remove wedding members.
- Manage wedding settings.
- Delete the wedding workspace.

## 4.2 Manager

Managers help the couple coordinate wedding activities.

Multiple Managers are supported.

Manager permissions:

- View and edit wedding information.
- Create, edit and delete events.
- Create, edit and delete tasks.
- Assign tasks to Managers.
- Update task statuses.
- Add, edit and manage guest families.
- Send guest invitations.
- View and manage RSVPs.
- Add, edit and delete expenses.
- View individual expense records.
- Add, edit and delete vendors.
- Create and edit the wedding website.
- Manage gallery albums.
- Upload photographs.
- Generate and download photo upload QR codes.
- Approve or reject guest-uploaded photographs.

Manager restrictions:

- Cannot invite additional Admins or Managers.
- Cannot change member roles.
- Cannot remove wedding members.
- Cannot delete the wedding workspace.
- Cannot access the total-expenses dashboard widget.

**Important:** Managers can access the same individual expense records as Admins. Only the total-expenses dashboard summary is restricted to Admins.

## 4.3 Guest

Guests do not require registration or login.

Guest permissions:

- View the public wedding website.
- View published wedding photographs.
- Open personalized RSVP links.
- RSVP for invited events.
- Enter attendance counts.
- Upload photographs using event-specific QR codes.

Guests cannot access wedding administration features.

---

# 5. Functional Requirements

## MODULE 1: Authentication and User Management

### 1.1 User Registration

Users should be able to create an application account.

Required functionality:

- Register using name, email and password.
- Log in.
- Log out.
- Maintain an authenticated session.
- Secure password storage.
- Account recovery functionality.

### 1.2 Wedding Creation and Membership

The first user who creates a wedding automatically becomes its first Admin.

An Admin can generate a secure membership invitation link for another user.

The invitation process:

1. Admin opens Team Management.
2. Admin selects Invite Member.
3. Admin selects the role: Admin or Manager.
4. System generates a unique invitation link.
5. Admin copies and shares the link.
6. The invited user opens the link.
7. The user registers or logs in.
8. The backend checks whether the user already belongs to another wedding.
9. If eligible, the user joins the wedding with the assigned role.

Membership invitations will use shareable links rather than automated emails.

### 1.3 Membership Rules

- One user can belong to only one wedding.
- Multiple users can belong to the same wedding.
- Multiple Admins are permitted.
- Multiple Managers are permitted.
- An Admin can invite other Admins and Managers.
- Managers cannot invite or remove members.
- A wedding must always have at least one Admin.
- The last Admin cannot be removed or demoted.

### Acceptance Criteria

- Users can register and authenticate.
- A user can create only one wedding.
- A user cannot join a second wedding.
- Multiple Admins and Managers can belong to the same wedding.
- Role-based permissions are enforced by the backend.

---

## MODULE 2: Wedding Creation and Configuration

### 2.1 Create Wedding

After registering, a user should be able to create a wedding workspace.

Required fields:

- Wedding name.
- Bride's name.
- Groom's name.
- Primary wedding date.
- Wedding location.
- Description (optional).

The user who creates the wedding becomes its first Admin.

### 2.2 Wedding Settings

Admins and Managers can view and update:

- Couple's names.
- Wedding name.
- Primary wedding date.
- Wedding location.
- Wedding description.
- Main wedding photograph.
- Contact information.

### 2.3 Workspace Structure

Each wedding workspace contains:

- Admins and Managers.
- Wedding events.
- Shared tasks.
- Guest families.
- Event-wise RSVP records.
- Wedding expenses.
- Vendors.
- Wedding website.
- Event-wise photo albums.
- Photo upload links and QR codes.

Every record must be associated with its wedding.

### Acceptance Criteria

- A wedding can be created successfully.
- The creator becomes an Admin.
- Members can join using valid invitation links.
- The wedding acts as the parent workspace for all modules.
- One wedding cannot access another wedding's records.

---

## MODULE 3: Wedding Dashboard

The dashboard is the primary landing page after authentication.

It should display only the following core information.

### 3.1 Wedding Countdown

Display the number of days remaining until the primary wedding date.

Example:

"45 Days Until the Wedding"

The countdown should be calculated automatically from the wedding date.

### 3.2 Upcoming Events

Display upcoming wedding events chronologically.

Each event card should contain:

- Event name.
- Date.
- Start time.
- Location.

Users should be able to open an event to see its details.

### 3.3 Pending Tasks

Display the list of tasks that have not been completed.

Each task should show:

- Task title.
- Assigned Manager.
- Current status.

The list should exclude completed tasks.

### 3.4 Total Expenses

Display the total recorded wedding expenses.

Visibility:

- Admin: Visible.
- Manager: Hidden.

Managers can still access individual expense records and amounts through the Expenses module.

The dashboard total is the sum of recorded expense amounts, irrespective of payment status. It is an informational aggregate, not a budget calculation.

### Dashboard Exclusions

The dashboard will not display:

- Budget forecasts.
- Budget-versus-actual charts.
- Deadline tracking.
- Overdue task indicators.
- Task deadline reminders.
- Guest RSVP analytics.
- Vendor analytics.
- Recent activity feeds.
- Advanced wedding analytics.

### Acceptance Criteria

- Wedding countdown reflects the configured date.
- Upcoming events are sorted by date.
- Pending tasks exclude completed tasks.
- Task title, assigned Manager and status are visible.
- Total expenses are displayed to Admins only.

---

## MODULE 4: Wedding Event Management

Each wedding can contain multiple independent events.

### 4.1 Create Event

An Admin or Manager can create a wedding event.

Event fields:

- Event name.
- Event description.
- Event date.
- Start time.
- End time (optional).
- Venue name.
- Venue address.
- Event photograph (optional).
- YouTube livestream URL (optional).

### 4.2 Event Types

Users can create any event they need.

Examples:

- Roka.
- Engagement.
- Mehendi.
- Haldi.
- Sangeet.
- Wedding Ceremony.
- Reception.
- Custom events.

The application will not force users to select from a fixed list of Indian wedding ceremonies.

### 4.3 Event Management Operations

Users can:

- Create events.
- Edit events.
- Delete events.
- View all events.
- View individual event details.
- Associate guests with events.
- Associate expenses with events.
- Associate vendors with events.
- Access the event photo album.
- Generate the event photo upload QR code.

### 4.4 YouTube Livestream Integration

The application will support YouTube livestream links only.

Requirements:

- An Admin or Manager can add a YouTube URL to an event.
- The event can display the livestream link on the wedding website.
- Guests can open the livestream through the link.
- The application will not host video or implement its own streaming infrastructure.
- Invalid URLs should be rejected.

### Acceptance Criteria

- Multiple events can exist within one wedding.
- Events can have different dates and venues.
- Events can be edited and deleted.
- Each event can have independent guest associations.
- Expenses and vendors can be associated with events.
- Each event can have a YouTube link and photo album.

---

## MODULE 5: Task Management

Task management is one of the primary features of the application.

Tasks will exist at the overall wedding level.

There will be one shared task list for the entire wedding.

Tasks will not be created separately inside individual events.

### 5.1 Create Task

Task fields:

| Field | Description |
|---|---|
| Title | Name of the task |
| Assigned Manager | Manager responsible for the task |
| Status | Current task status |

### 5.2 Task Status

The initial status options will be:

- To Do.
- In Progress.
- Completed.

New tasks will default to To Do.

### 5.3 Task Operations

Admins and Managers can:

- Create tasks.
- View all tasks.
- Edit task titles.
- Assign tasks to Managers.
- Change task status.
- Delete tasks.
- Filter tasks by status.
- Filter tasks by assigned Manager.

All wedding members see the same task data.

### 5.4 Task Exclusions

The application will not include:

- Due dates.
- Deadline tracking.
- Overdue task indicators.
- Priority levels.
- Automated task reminders.
- Task dependency management.
- Event-specific task lists.
- Private tasks.

### Acceptance Criteria

- All tasks belong to a wedding.
- Tasks contain title, assigned Manager and status.
- Admins and Managers share the same task list.
- Task statuses can be updated.
- Dashboard displays pending tasks.
- No deadline-tracking functionality is available.

---

## MODULE 6: Guest Management and RSVP

Guest management follows a family-based invitation model.

One family receives one invitation, and the family can bring as many people as it wants.

Individual guest accounts are not required.

### 6.1 Add Guest Family

Admins and Managers can add a guest family.

Fields:

- Family name.
- Primary contact name (optional).
- Contact email.
- Invited events.
- Invitation status.

Example:

Sharma Family:
- mehendi@example.com
- Invited to Mehendi.
- Invited to Sangeet.
- Invited to Wedding.
- Invited to Reception.

Each family receives one personalized invitation link.

### 6.2 Event-wise Guest Associations

A family can be invited to one or multiple events.

Example:

| Family | Mehendi | Sangeet | Wedding | Reception |
|---|---|---|---|---|
| Sharma Family | Yes | Yes | Yes | Yes |
| Verma Family | No | Yes | Yes | No |
| Patel Family | Yes | No | Yes | Yes |

The system must maintain event-specific guest associations.

### 6.3 RSVP Functionality

RSVP must be collected separately for each event.

When a family opens its personalized RSVP link, it should see all events it has been invited to.

For each event, the family can:

- Confirm attendance.
- Decline attendance.
- Enter the number of people attending.

No individual attendee names are collected.

There is no maximum attendee limit.

### 6.4 RSVP Status

Each family-event combination has one of the following statuses:

| Status | Meaning |
|---|---|
| Pending | No RSVP response received |
| Attending | RSVP submitted with attendee count greater than zero |
| Not Attending | RSVP submitted with attendee count equal to zero |

The RSVP should be editable through the personalized link.

### 6.5 Guest Management Dashboard

Organizers can view the following information for individual events:

- Total invited families.
- Families that have submitted an RSVP.
- Families with pending responses.
- Families attending.
- Families not attending.
- Total confirmed attendee count.

The total confirmed attendee count is calculated by summing attendee counts for families that have confirmed attendance.

### 6.6 Guest Management Operations

Admins and Managers can:

- Add guest families.
- Edit family details.
- Remove guest families.
- Select invited events.
- Send invitations.
- Resend invitations.
- View invitation status.
- View event-wise RSVP responses.
- View total attendee counts.

### Acceptance Criteria

- Each family receives one invitation.
- Guests do not need accounts.
- RSVP is separate for each event.
- Guests enter attendee counts rather than individual names.
- There is no enforced attendee limit.
- Organizers can view RSVP information by event.
- Guests cannot RSVP for events to which they were not invited.

---

## MODULE 7: Email Notifications

The application will support only two categories of automated emails.

### 7.1 Guest Invitation Email

When an organizer sends a guest invitation:

The family contact receives an email containing:

- Couple's names.
- Wedding information.
- Invitation details.
- Invited events.
- Personalized RSVP link.

The invitation status should be recorded in the system.

### 7.2 Event Reminder Email

Guests who have submitted an RSVP confirming attendance should receive an event reminder.

The reminder should contain:

- Wedding name.
- Event name.
- Event date.
- Event time.
- Event venue.
- Venue address.
- YouTube livestream link, if available.

The reminder should be event-specific.

It should not be sent to families that have not responded or declined attendance.

### 7.3 Reminder Scheduling

Proposed V1 default:

- Send one event reminder 24 hours before the event.
- Send only to families with an RSVP status of Attending.
- Send only once per family per event.
- Do not send reminders to Pending or Not Attending families.

The reminder timing should be configurable during implementation.

### 7.4 Email Exclusions

No automated emails will be sent for:

- Task assignments.
- Task completion.
- Expense updates.
- Vendor updates.
- New member invitations.
- General activity notifications.
- RSVP confirmation.

The only automated application emails are guest invitations and event reminders.

---

## MODULE 8: Expense Tracker

The application will provide a simple wedding expense tracker.

It will not be a budget calculator or financial forecasting tool.

### 8.1 Create Expense

Expense fields:

| Field | Description |
|---|---|
| Title | Expense name |
| Amount | Expense amount in INR |
| Category | Expense category |
| Paid By | Person or family who paid |
| Status | Payment status |
| Event | Optional associated event |

An expense can be associated with:

- The overall wedding.
- A particular wedding event.

### 8.2 Expense Status

Initial status options:

- Paid.
- Pending.
- Partially Paid.

### 8.3 Expense Operations

Admins and Managers can:

- Add expenses.
- Edit expenses.
- Delete expenses.
- View expense records.
- Filter expenses by category.
- Filter expenses by payment status.
- View event-specific expenses.
- View wedding-level expenses.

### 8.4 Expense Summary

The application calculates total recorded expenses.

The total-expenses dashboard widget is visible only to Admins.

Managers can access individual expense records and amounts.

### 8.5 Expense Exclusions

- Budget planning.
- Budget allocation.
- Budget forecasts.
- Contribution splitting.
- Financial reporting.
- Payment gateway integration.
- Payment reminders.

### Acceptance Criteria

- Every expense has a title, amount, category, payer and status.
- Expenses can belong to an event or the entire wedding.
- Expense records are shared between Admins and Managers.
- Only Admins see the dashboard total.

---

## MODULE 9: Vendor Management

The MVP will provide a basic vendor directory.

### 9.1 Add Vendor

Vendor fields:

- Vendor name.
- Vendor category.
- Contact number.
- Notes.
- Associated events.

Suggested vendor categories:

- Photography.
- Videography.
- Catering.
- Decoration.
- Venue.
- Makeup.
- Entertainment.
- Transportation.
- Other.

### 9.2 Vendor Operations

Admins and Managers can:

- Add vendors.
- Edit vendor information.
- Delete vendors.
- View all vendors.
- Search vendors by name.
- Filter vendors by category.
- Associate vendors with one or multiple events.

All vendor records are shared within the wedding workspace.

### 9.3 Vendor Exclusions

The MVP does not include:

- Vendor login portal.
- Vendor marketplace.
- Online quotations.
- Contract management.
- Vendor booking workflows.
- Automated vendor communication.
- Vendor payment processing.

---

## MODULE 10: Wedding Website Builder

The application will provide a built-in wedding website builder.

The MVP will offer 2–3 predefined website templates.

### 10.1 Website Creation

Admins and Managers can:

- Preview available templates.
- Select a template.
- Configure wedding information.
- Add couple photographs.
- Add a wedding introduction.
- Display event details.
- Add venue information.
- Add contact information.
- Configure gallery visibility.
- Preview the website.
- Publish the website.

### 10.2 Website Content

The website should contain:

- Bride and groom names.
- Couple photographs.
- Wedding introduction.
- Wedding date.
- Event list.
- Event dates and schedules.
- Event venues.
- Venue directions or map links.
- Contact information.
- YouTube livestream links, where available.
- Published photo gallery, where enabled.
- RSVP access.

### 10.3 Website Visibility

The wedding website is publicly accessible through a unique URL.

Guests do not need an account to browse it.

However, personalized RSVP pages must be accessed through secure invitation links.

The public website must not expose private RSVP information.

The photo gallery must have a separate publication setting. Unapproved photographs must never be displayed publicly.

### 10.4 Website Template Requirements

- Minimum two predefined templates.
- Target of three predefined templates.
- Responsive layouts.
- Consistent content structure.
- Simple customization.
- Unique public URL per wedding.

Drag-and-drop website design is not required in V1.

### Acceptance Criteria

- Admins and Managers can configure the website.
- At least two templates are available.
- Users can preview the website.
- Users can publish the website.
- The website is publicly accessible.
- RSVP links remain personalized.
- Only approved and published photographs are displayed.

---

## MODULE 11: Wedding Memories and Photo Gallery

### 11.1 Objective

Provide a centralized wedding photo-sharing experience where organizers and guests can collect photographs from different wedding events.

The module should simplify photo collection through event-specific QR codes.

Guests must not need to register, log in or download an application.

### 11.2 Photo Gallery Structure

The gallery will be organized by wedding event categories.

Example categories:

- Mehendi.
- Haldi.
- Sangeet.
- Wedding Ceremony.
- Reception.

Each wedding event will have a corresponding photo album.

The gallery should provide:

- All Photos view.
- Event-wise album view.
- Photo thumbnail grid.
- Full-size image preview.
- Upload statistics.
- Album management.

Photos uploaded through an event-specific QR code must automatically belong to the corresponding event album.

### 11.3 Album Management

Admins and Managers can:

- View all albums.
- View event-specific albums.
- Upload photographs directly.
- View pending photographs.
- Approve photographs.
- Reject photographs.
- Delete photographs.
- Publish approved photographs.
- Download photographs.
- Manage album publication settings.

All Admins and Managers have access to the same gallery data.

### 11.4 QR Code Generation

The application must generate a unique QR code for each wedding event.

Examples:

- Mehendi Photo Upload QR.
- Haldi Photo Upload QR.
- Sangeet Photo Upload QR.
- Wedding Photo Upload QR.

QR code requirements:

- Each QR code opens a mobile-friendly photo upload page.
- Each QR code is associated with a specific wedding and event.
- The corresponding event album is selected automatically.
- Admins and Managers can download the QR code.
- The QR code should be suitable for printing.
- Organizers can copy the associated upload URL.
- Organizers can disable or regenerate an upload link if required.

### 11.5 Guest Photo Upload

Guests can scan the QR code using their smartphone camera.

The workflow:

1. Guest scans the QR code.
2. Mobile browser opens the photo upload page.
3. System identifies the wedding and event.
4. The guest can select photographs from the phone gallery.
5. The guest can select multiple photographs.
6. Where supported, the guest can capture a photograph using the phone camera.
7. Guest submits the selected photographs.
8. System uploads photographs to cloud storage.
9. Photos are automatically associated with the correct event album.
10. The guest receives upload success or failure feedback.

The upload interface must be mobile-friendly.

The system must display upload progress and provide the ability to retry unsuccessful uploads.

Organizers can also upload photos from their computers or other devices.

### 11.6 Photo Moderation

Guest-uploaded photographs must initially have the status Pending Approval.

Available statuses:

- Pending Approval.
- Approved.
- Rejected.

Admins and Managers can:

- Preview uploaded photographs.
- Approve photographs.
- Reject photographs.
- Delete photographs.
- View approved photographs.

Only approved photographs can be included in the published guest-facing gallery.

Photographs directly uploaded by Admins or Managers may be published through the organizer upload workflow.

### 11.7 Guest-facing Photo Gallery

Guests can browse the published gallery without registering.

The gallery should contain:

- All published photos.
- Event-wise categories.
- Photo thumbnails.
- Full-size previews.
- Download option, where enabled.

The gallery should be available through the wedding website when enabled by an organizer.

The gallery publication setting should be independent of the general website publication setting.

### 11.8 QR Code and Album Dashboard

Each event album should display:

- Event name.
- Total uploaded photographs.
- Pending approval count.
- Approved photographs count.
- Rejected photographs count.
- QR code preview.
- Download QR code option.
- Copy upload link option.
- QR activation status.

### 11.9 Photo Upload Security

- QR links must use secure, unguessable tokens.
- Upload endpoints must validate the wedding and event.
- Organizers must be able to disable upload links.
- Upload endpoints must apply rate limits.
- File formats and file sizes must be validated.
- Upload abuse protection must be implemented.
- Guest uploads must not expose administrative APIs.
- Guests must not be able to delete other guests' photographs.

Guests should be asked to confirm that they have permission to share uploaded photographs.

### 11.10 Supported Formats

The initial version should support common image formats:

- JPEG/JPG.
- PNG.
- WebP.

Additional formats such as HEIC may be supported where the storage and image-processing infrastructure permits.

Video uploads are not included in V1.

### 11.11 Photo Gallery Exclusions

- AI-based photo categorization.
- Facial recognition.
- Automatic guest identification.
- Photo editing tools.
- Video uploads.
- Comments and likes.
- Social media integrations.
- Advanced album design.
- Livestream recording.

### Acceptance Criteria

- Admins and Managers can access the gallery.
- Each event has an associated album.
- Users can view photographs by category/event.
- Event-specific QR codes can be generated.
- QR codes can be downloaded.
- Guests can scan QR codes using smartphones.
- Guests can upload multiple photographs.
- Guests do not need accounts.
- Guests can select photos from their phone gallery.
- Camera capture works on supported mobile browsers.
- Photos automatically appear in the corresponding event's pending uploads.
- Admins and Managers can approve or reject uploads.
- Only approved and published photos appear in the public gallery.
- Organizers can disable or regenerate upload links.
- The gallery respects wedding-level data isolation.

---

# 6. Application Navigation and Information Architecture

## 6.1 Authenticated Application

The primary sidebar navigation should contain:

1. Dashboard
2. Events
3. Tasks
4. Guests
5. Expenses
6. Vendors
7. Photo Gallery
8. Wedding Website
9. Team Management
10. Wedding Settings

### Module Navigation

**Dashboard**
- Wedding countdown.
- Upcoming events.
- Pending tasks with status.
- Admin-only total expenses.

**Events**
- All events.
- Create event.
- Event details.
- Event guests.
- Event expenses.
- Event vendors.
- Event photo album.
- YouTube livestream configuration.

**Tasks**
- All tasks.
- Create task.
- Status filters.
- Assigned Manager filters.

**Guests**
- Guest families.
- Add guest family.
- Invitations.
- RSVP overview.
- Event-wise RSVP records.

**Expenses**
- All expenses.
- Create expense.
- Category filters.
- Payment status filters.
- Event-specific expenses.

**Vendors**
- Vendor directory.
- Add vendor.
- Vendor details.
- Event associations.

**Photo Gallery**
- All photos.
- Event albums.
- Pending approvals.
- Approved photos.
- QR code management.

**Wedding Website**
- Template selection.
- Website editor.
- Website preview.
- Publish website.

**Team Management**
- Members.
- Member roles.
- Invitation links.

**Wedding Settings**
- Wedding information.
- Workspace settings.
- Account settings.

## 6.2 Guest-facing Application

Guest-facing pages should include:

1. Public wedding website.
2. Personalized RSVP page.
3. Event-specific photo upload page.
4. Published photo gallery.

Guests must never see internal administrative navigation.

---

# 7. Key User Journeys

## 7.1 Create Wedding

1. User registers.
2. User logs in.
3. User selects Create Wedding.
4. User provides wedding details.
5. System creates the wedding workspace.
6. User becomes the first Admin.
7. Dashboard opens.

## 7.2 Invite Family Members

1. Admin opens Team Management.
2. Admin selects Invite Member.
3. Admin selects Admin or Manager.
4. System generates a secure membership invitation link.
5. Admin shares the link.
6. Invitee registers or logs in.
7. System validates one-wedding membership eligibility.
8. Invitee joins the workspace.

## 7.3 Create Events and Tasks

1. User opens Events.
2. User creates multiple wedding events.
3. User enters event details.
4. User opens Tasks.
5. User creates a shared wedding task.
6. User assigns it to a Manager.
7. Manager updates task status.
8. Dashboard reflects the updated status.

## 7.4 Invite a Guest Family

1. User opens Guest Management.
2. User adds family details and email.
3. User selects invited events.
4. System generates a personalized RSVP link.
5. User sends the invitation.
6. Guest family receives an email.
7. Guest family opens the link.
8. Guest family reviews invited events.
9. Guest family enters the number of attendees for each event.
10. System stores event-wise RSVPs.

## 7.5 Manage Wedding Expenses

1. User opens Expenses.
2. User creates an expense.
3. User enters title, amount, category, payer and payment status.
4. User optionally associates the expense with an event.
5. System saves the record.
6. Admin sees the updated total on the dashboard.

## 7.6 Publish Wedding Website

1. Admin or Manager opens Wedding Website.
2. User selects a template.
3. User configures wedding content.
4. User configures event information.
5. User previews the website.
6. User publishes the website.
7. System generates a public URL.
8. Guests access the website.

## 7.7 Guest Photo Upload through QR Code

1. Organizer opens the event photo album.
2. Organizer generates the event QR code.
3. Organizer downloads and prints the QR code.
4. QR code is displayed at the wedding venue.
5. Guest scans the QR code.
6. Mobile upload page opens.
7. Guest selects photographs or captures photographs using the phone camera.
8. Guest uploads multiple images.
9. System associates the images with the event album.
10. Organizer reviews pending photographs.
11. Organizer approves suitable images.
12. Approved photographs appear in the published gallery.

---

# 8. Database Architecture

MongoDB will be used as the primary database.

Every wedding-related record must contain a `weddingId`.

## 8.1 User

Stores authenticated users.

Suggested fields:

- `_id`
- `name`
- `email`
- `passwordHash`
- `createdAt`
- `updatedAt`

## 8.2 Wedding

Stores the primary wedding workspace.

Suggested fields:

- `_id`
- `name`
- `brideName`
- `groomName`
- `primaryWeddingDate`
- `location`
- `description`
- `mainImage`
- `createdBy`
- `createdAt`
- `updatedAt`

## 8.3 WeddingMembership

Stores wedding membership and roles.

Suggested fields:

- `_id`
- `weddingId`
- `userId`
- `role` (ADMIN / MANAGER)
- `joinedAt`
- `status`

A unique index on `userId` enforces one-wedding membership.

## 8.4 MembershipInvitation

Stores invitations for new Admins and Managers.

Suggested fields:

- `_id`
- `weddingId`
- `invitedRole`
- `tokenHash`
- `createdBy`
- `expiresAt`
- `usedAt`
- `status`

## 8.5 WeddingEvent

Stores wedding events.

Suggested fields:

- `_id`
- `weddingId`
- `name`
- `description`
- `eventDate`
- `startTime`
- `endTime`
- `venueName`
- `venueAddress`
- `image`
- `youtubeLiveUrl`
- `createdAt`
- `updatedAt`

## 8.6 Task

Stores wedding-level tasks.

Suggested fields:

- `_id`
- `weddingId`
- `title`
- `assignedManagerId`
- `status`
- `createdAt`
- `updatedAt`

## 8.7 GuestFamily

Stores family-level guest information.

Suggested fields:

- `_id`
- `weddingId`
- `familyName`
- `primaryContactName`
- `email`
- `invitationTokenHash`
- `invitationStatus`
- `createdAt`
- `updatedAt`

## 8.8 GuestEventInvitation

Stores event-specific invitation and RSVP information.

Suggested fields:

- `_id`
- `weddingId`
- `guestFamilyId`
- `eventId`
- `invitationStatus`
- `rsvpStatus`
- `attendeeCount`
- `respondedAt`
- `reminderSentAt`

A unique index on `guestFamilyId` and `eventId` prevents duplicate RSVP records for the same family and event.

## 8.9 Expense

Stores wedding expenses.

Suggested fields:

- `_id`
- `weddingId`
- `eventId` (optional)
- `title`
- `amount`
- `category`
- `paidBy`
- `status`
- `createdAt`
- `updatedAt`

## 8.10 Vendor

Stores vendor information.

Suggested fields:

- `_id`
- `weddingId`
- `name`
- `category`
- `contactNumber`
- `notes`
- `eventIds`
- `createdAt`
- `updatedAt`

## 8.11 WeddingWebsite

Stores website configuration.

Suggested fields:

- `_id`
- `weddingId`
- `templateId`
- `slug`
- `content`
- `isPublished`
- `galleryPublished`
- `createdAt`
- `updatedAt`

## 8.12 PhotoAlbum

Stores event-specific photo albums.

Suggested fields:

- `_id`
- `weddingId`
- `eventId`
- `name`
- `description`
- `isPublished`
- `createdAt`
- `updatedAt`

Each event should have one primary photo album in V1.

## 8.13 Photo

Stores photograph metadata.

Suggested fields:

- `_id`
- `weddingId`
- `albumId`
- `eventId`
- `uploadedByType` (GUEST / MEMBER)
- `storageUrl`
- `thumbnailUrl`
- `fileName`
- `fileSize`
- `approvalStatus`
- `uploadedAt`
- `reviewedBy`
- `reviewedAt`

Image files themselves must be stored in cloud storage, not directly inside MongoDB.

## 8.14 PhotoUploadLink

Stores QR upload links.

Suggested fields:

- `_id`
- `weddingId`
- `eventId`
- `albumId`
- `tokenHash`
- `isActive`
- `createdAt`
- `updatedAt`

The QR code image can be generated dynamically from the secure upload URL.

---

# 9. Technical Architecture

## 9.1 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Styling | Tailwind CSS |
| Backend | Node.js |
| API Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT or secure session-based authentication |
| Image Storage | Cloud object storage |
| Image Processing | Image optimization and thumbnail generation |
| Email | Transactional email provider |
| QR Generation | QR code generation library |
| Deployment | Frontend and backend hosting providers |

## 9.2 Application Architecture

The application follows a client-server architecture.

### Frontend

Responsible for:

- Authentication.
- Wedding dashboard.
- Event management.
- Task management.
- Guest management.
- Expense management.
- Vendor management.
- Wedding website editing.
- Photo gallery.
- QR code management.
- Guest-facing RSVP.
- Guest photo upload.

### Backend

Responsible for:

- Authentication.
- Wedding membership validation.
- Role-based authorization.
- Wedding management.
- Event APIs.
- Task APIs.
- Guest and RSVP APIs.
- Expense APIs.
- Vendor APIs.
- Website APIs.
- Photo upload APIs.
- Photo approval workflows.
- QR upload-token validation.
- Email notifications.

### Database

MongoDB stores:

- User accounts.
- Wedding workspaces.
- Memberships.
- Events.
- Tasks.
- Guest families.
- RSVPs.
- Expenses.
- Vendors.
- Website configuration.
- Photo metadata.
- Upload links.

### Cloud Storage

Cloud object storage will be used for:

- Couple photographs.
- Wedding event images.
- Wedding website images.
- Uploaded wedding photographs.
- Generated thumbnails.

## 9.3 Multi-tenant Architecture

The wedding is the main tenant of the application.

Every wedding-related API must validate that the authenticated user belongs to the requested wedding.

The backend must not trust a wedding ID sent by the frontend without checking membership.

Guest-facing public endpoints must validate personalized invitation or QR upload tokens and expose only the required wedding information.

---

# 10. Non-Functional Requirements

## 10.1 Security

- Passwords must be securely hashed.
- Authentication sessions must be protected.
- API endpoints must validate user permissions.
- Wedding data must be isolated.
- Guest invitation links must use secure tokens.
- Photo upload links must use unguessable tokens.
- Upload endpoints must implement rate limiting.
- Upload file types and sizes must be validated.
- Unapproved photos must not be publicly accessible.
- Storage URLs and gallery visibility must respect publication settings.

## 10.2 Performance

- Dashboard should load efficiently.
- Lists should support pagination when required.
- MongoDB queries should be indexed by `weddingId`.
- Photo albums should load thumbnails rather than full-resolution images initially.
- Upload progress should be displayed.
- Image optimization should be implemented.
- Public wedding websites should load efficiently.

## 10.3 Usability

- Application must have a clean and intuitive interface.
- Web application must be responsive.
- Guest upload experience must be mobile-first.
- Guest RSVP should require minimal steps.
- QR code upload should work in common mobile browsers.
- Users should receive clear feedback after actions.

## 10.4 Data Integrity

- Every wedding record must belong to a valid wedding.
- A user cannot belong to multiple weddings.
- A wedding cannot have zero Admins.
- Tasks must reference valid wedding members with the Manager role.
- RSVP records must reference valid guest families and events.
- Families cannot RSVP for events to which they were not invited.
- Photo uploads must be associated with the correct event.
- Guest-uploaded photographs must follow the moderation workflow.

## 10.5 Localization

The initial target market is India.

Default settings:

- Currency: INR (₹).
- Timezone: Asia/Kolkata.
- Date and time display: Indian locale conventions.
- Wedding event times must be interpreted in the wedding's configured timezone, initially defaulting to Asia/Kolkata.

---

# 11. Out of Scope for V1

The following capabilities are not included in the first version.

## Planning

- Task deadlines.
- Overdue task management.
- Task priority.
- Task dependency management.
- AI wedding assistant.
- Advanced project analytics.

## Financial Management

- Budget calculator.
- Budget forecasting.
- Budget allocation.
- Expense splitting.
- Family contribution calculations.
- Payment gateway.
- Financial analytics.

## Guest Logistics

- Hotel management.
- Transportation coordination.
- Seating arrangements.
- QR guest check-in.
- Individual guest accounts.
- Individual attendee names.

## Communication

- WhatsApp integration.
- SMS notifications.
- Task notification emails.
- Expense notification emails.
- Vendor communication emails.
- General activity emails.

## Vendor Management

- Vendor login accounts.
- Vendor marketplace.
- Online quotations.
- Contract management.
- Vendor booking automation.

## Photography

- Video uploads.
- AI photo categorization.
- Facial recognition.
- Guest identification.
- Photo editing.
- Photo comments and likes.
- Social media integrations.

## Other

- Native mobile applications.
- Professional wedding planner multi-wedding management.
- Advanced regional wedding templates.
- Drag-and-drop website editor.
- Custom livestreaming infrastructure.
- AI-based planning recommendations.

---

# 12. Development Roadmap

Development should happen in the following sequence.

## Phase 1: Foundation and Authentication

- Project setup.
- React frontend.
- Express backend.
- MongoDB integration.
- Authentication.
- Wedding creation.
- Wedding membership.
- Admin and Manager roles.
- Multi-tenant access control.

## Phase 2: Core Wedding Management

- Wedding dashboard.
- Event management.
- Task management.
- Shared task lists.
- Admin-only total-expenses widget.

## Phase 3: Guests and RSVP

- Guest family management.
- Event-wise guest associations.
- Personalized invitation links.
- Guest invitation emails.
- Event-wise RSVP.
- RSVP summary.

## Phase 4: Expenses and Vendors

- Expense creation.
- Expense status management.
- Event-level and wedding-level expenses.
- Vendor directory.
- Vendor-event associations.

## Phase 5: Wedding Website

- Template selection.
- Website customization.
- Event information.
- Public wedding URL.
- Personalized RSVP links.
- YouTube links.

## Phase 6: Photo Gallery and QR Uploads

- Event-wise photo albums.
- Photo gallery.
- Photo upload service.
- QR code generation.
- Mobile guest upload page.
- Multi-photo upload.
- Photo approval workflow.
- Public gallery.

## Phase 7: Testing and Deployment

- Role-based authorization testing.
- Wedding data isolation testing.
- Guest RSVP testing.
- Email testing.
- QR upload testing on mobile devices.
- Image upload security testing.
- Responsive UI testing.
- Final deployment.

---

# 13. Final MVP Acceptance Checklist

## Authentication and Membership

- [ ] Users can register and log in.
- [ ] Users can create one wedding.
- [ ] Wedding creator automatically becomes Admin.
- [ ] Multiple Admins can join a wedding.
- [ ] Multiple Managers can join a wedding.
- [ ] One user cannot join multiple weddings.
- [ ] Admins can invite members.
- [ ] Managers cannot invite members.
- [ ] Only authorized roles can manage membership.
- [ ] A wedding cannot be left without an Admin.

## Dashboard

- [ ] Wedding countdown is displayed.
- [ ] Upcoming events are displayed.
- [ ] Pending tasks are displayed.
- [ ] Task statuses are visible.
- [ ] Total expenses are displayed to Admins only.
- [ ] Managers cannot see the total-expenses widget.

## Events

- [ ] Multiple events can be created.
- [ ] Events can be edited and deleted.
- [ ] Events contain dates, times and venues.
- [ ] Guests can be associated with individual events.
- [ ] Expenses can be associated with individual events.
- [ ] Vendors can be associated with events.
- [ ] YouTube links can be configured.

## Tasks

- [ ] Shared wedding-level tasks can be created.
- [ ] Tasks can be assigned to Managers.
- [ ] Tasks can be edited and deleted.
- [ ] Task statuses can be updated.
- [ ] Task lists are shared across all members.
- [ ] No deadline tracking exists.

## Guests and RSVPs

- [ ] Family-based guests can be created.
- [ ] One invitation is sent per family.
- [ ] Invitation emails contain personalized links.
- [ ] Guests do not require accounts.
- [ ] Guests can RSVP separately for each event.
- [ ] Guests can enter attendee counts.
- [ ] Individual guest names are not required.
- [ ] No maximum attendee limit is enforced.
- [ ] RSVP records are associated with the correct event.

## Expenses

- [ ] Expenses can be created and updated.
- [ ] Expenses have title, amount, category, payer and status.
- [ ] Expenses can be wedding-level or event-level.
- [ ] Admins and Managers share expense records.
- [ ] Only Admins see the total expense summary on the dashboard.

## Vendors

- [ ] Vendors can be added.
- [ ] Vendor information can be edited.
- [ ] Vendor categories can be selected.
- [ ] Vendors can be associated with events.
- [ ] Vendor directory is shared across members.

## Wedding Website

- [ ] At least two predefined templates are available.
- [ ] Website content can be customized.
- [ ] Website can be published.
- [ ] Public wedding URL is generated.
- [ ] Guests can access the wedding website without registering.
- [ ] RSVP pages require personalized links.
- [ ] YouTube livestream links are accessible.

## Photo Gallery

- [ ] Photo Gallery is available in the main application.
- [ ] Event-wise photo albums are available.
- [ ] Guests can upload multiple photographs.
- [ ] Organizers can upload photographs.
- [ ] Event-specific QR codes can be generated.
- [ ] QR codes can be downloaded and printed.
- [ ] Guests can scan QR codes using smartphones.
- [ ] Guests can upload without registration.
- [ ] Guests can select photos from their phone gallery.
- [ ] Guests can capture photos using supported mobile browsers.
- [ ] Photographs are automatically associated with the corresponding event.
- [ ] Guest-uploaded photos enter Pending Approval.
- [ ] Admins and Managers can approve and reject photographs.
- [ ] Only approved and published photographs are publicly visible.
- [ ] Photo upload links can be disabled or regenerated.
- [ ] Photo access respects wedding-level data isolation.

## Notifications

- [ ] Guest invitation emails work.
- [ ] Event reminder emails work for attending families.
- [ ] Event reminders are sent only once per family per event by default.
- [ ] No automated task or expense emails are sent.

---

# 14. Product Scope Summary

The Indian Wedding Management Platform is a wedding-centric collaborative web application built for couples and their families.

The application has two authenticated roles: Admin and Manager.

A wedding is the central workspace and can contain multiple users, events, shared tasks, guest families, RSVP records, expenses, vendors, a wedding website and event-wise photo albums.

Guests do not require accounts. They interact with the application through personalized invitation links and event-specific photo upload QR codes.

The MVP focuses on solving three major challenges:

1. **Wedding Planning:** Organizing multiple wedding events and coordinating tasks between family members.
2. **Wedding Management:** Managing guests, RSVPs, expenses and vendors in one shared workspace.
3. **Wedding Experience:** Providing a wedding website, YouTube livestream links and a centralized photo gallery where guests can contribute photographs using QR codes.

The product deliberately avoids unnecessary complexity such as financial forecasting, task deadlines, vendor logins, professional planner accounts and custom livestream infrastructure.

## Final Product Vision

Build an application through which a couple can independently plan, organize and manage their entire wedding, while giving both families a shared platform to collaborate and giving guests a simple digital experience for invitations, RSVPs and sharing wedding memories.

**One Wedding. One Workspace. Two Roles. Every Detail Organized.**