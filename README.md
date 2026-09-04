# BML Growth Connect — Static Functional Prototype

## Files
- `index.html` — app shell and metadata
- `styles.css` — full responsive UI
- `app.js` — role-based screens, coaching bookings, rescheduling, yearly Growth Program, HR administration and local video upload

## Main naming changes
- BML Development Hub → **BML Growth Connect**
- Provider → **Development Partner**
- Coaching → **Professional Coaching**
- Growth Mentorship → **Growth Program** (latest requested wording)
- Bookings → **Sessions**
- Accepted → **Confirmed**
- Audit Trail → **Audit & Activity Log**
- Categories & Expertise → **Topics & Expertise** (optional and HR-controlled)

## Requested UI/workflow changes included
- Removed the large Staff “Welcome back” KPI block.
- Removed “Find Support”.
- Professional Coaching shows 3 coach cards per row on desktop.
- Coach cards show name, role/details, availability, More details and Book session.
- Full coach intro is shown only after More details is opened.
- Staff request notes are optional and can be completely blank.
- Staff session table uses: Your Coach | Date | Time | Venue | Status.
- Staff can request a reschedule.
- After a staff reschedule request, the coach chooses the replacement date/time; other booking fields are locked.
- HR can enable/disable Flash Mentoring, Professional Coaching and Growth Program.
- HR can add/edit/hide coaches and upload coach photos.
- Coach categories are disabled by default. HR can optionally enable Topics & Expertise and maintain the list.
- HR can upload a Professional Coaching explainer video.
- Growth Program is yearly, not batch/cohort based.
- HR assigns selected staff to coaches for a programme year.
- When a coach completes a Growth Program meeting, the next session scheduler is compulsory. The current meeting cannot be completed without creating the next session.
- Audit & Activity Log included.

## Running it
Open the folder with VS Code Live Server, or serve the folder through any static web server. The prototype stores demo data in `localStorage`; the coaching video is stored locally in the browser with IndexedDB.

For production, replace browser storage with the application API/database and store uploaded media in your approved server/cloud storage.
