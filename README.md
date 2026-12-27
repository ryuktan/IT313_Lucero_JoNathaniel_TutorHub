# IT313_Lucero_JoNathaniel_TutorHub

TutorHub is a campus peer tutoring app where a student can sign in, browse and search tutoring sessions, book a session with a short form, check in within 200 meters of the room, set a reminder, and manage a profile photo.

- **Course:** IT 313 – Mobile Programming
- **Campus:** USTP CDO Campus
- **Name:** Jo Nathaniel Lucero
- **Navigation choice:** React Navigation 7 (native stack + bottom tabs). `App.tsx` holds only providers and the root navigator.

---

## Screenshots

### Login
![Login](screenshots/login.png)

### Sessions list with search, category chips, and tabs
![Sessions](screenshots/sessions.png)

### Session Details for a booked session (Check in, Remind me, Cancel booking)
![Session Details](screenshots/details.png)

### My Bookings grouped by weekday (SectionList – F22 enhancement)
![My Bookings](screenshots/bookings.png)

---

## Features (from the user's point of view)

- **Accounts:** Register, log in, and log out with Supabase Auth. Friendly validation messages, disabled buttons while loading, session survives restart, and the navigator switches automatically between Splash, Auth stack, and App tabs.
- **Browse sessions:** See peer tutoring sessions in a `FlatList` with a count header, empty message, and pull-to-refresh.
- **Search and filter:** Type in the search box to match subject or tutor (case-insensitive), and tap category chips (All, Programming, Math, Science, Languages, Business). A Clear button resets both.
- **Session details:** Open a session to see tutor, schedule, room, seats, and description. The screen title is the subject.
- **Booking form:** Book a session in a modal using a 10-digit Student ID and a topic of at least 5 characters. Inline errors appear under each field, and the keyboard never covers the button.
- **Conflict check (F21):** Before saving a booking, the app compares the new session against already-booked sessions. Overlapping sessions on the same day trigger a warning naming the other session and time, and the button changes to **Book anyway**. Conflicting sessions on the list show a small **Conflict** label.
- **My Bookings:** Shows only the signed-in user's bookings, grouped by weekday using a `SectionList` (F22 enhancement). The Bookings tab badge shows the count and is hidden at zero.
- **Cancel booking:** Deletes a booking after a confirmation alert.
- **Check-in:** On a booked session, **Check in** reads the current position and succeeds only within 200 meters of the room using a tested haversine function (`distanceM`). Otherwise it shows the distance and a clear message. A successful check-in updates `checked_in` and shows a **Checked in** badge.
- **Reminder:** **Remind me** schedules a local notification naming the subject and room. A second tap cancels the reminder.
- **Profile photo:** Choose from library or take with camera using a square crop; handles denied and blocked permissions with **Open Settings**.
- **Persistence:** Filter state and profile photo persist after restart with Zustand persist + AsyncStorage using versioned keys.
- **Resilience:** Loading, error with Retry, and empty states; ErrorBoundary with Try again; memoized card and filtered list.

---

## Tools used and what each one does

- **Expo + TypeScript (strict):** React Native tooling and strict type safety with the `@/` alias.
- **React Navigation 7:** Root native stack, Auth stack, bottom tabs, and modal booking form.
- **Zustand (+ persist):** Client state for search/category filter and profile photo; persisted with AsyncStorage.
- **TanStack Query:** Server state for sessions and bookings with clear query keys, `staleTime`, `useMutation`, and query invalidation.
- **Supabase:** PostgreSQL database (`sessions`, `bookings`), Supabase Auth, and Row Level Security.
- **AsyncStorage:** Persisted storage for Zustand stores and Supabase auth session.
- **expo-image-picker:** Choose from library and take a photo with camera permissions.
- **expo-location:** Read current coordinates for the 200 m check-in.
- **expo-notifications:** Schedule and cancel local session reminders.
- **Jest + jest-expo + React Native Testing Library:** Unit, component, and mocked screen tests.
- **EAS Build:** Cloud Android preview APK build.
- **Git + GitHub:** Version control and commit history.

---

## Navigation structure and route params

```text
RootNavigator
├── Splash (until auth session and persisted stores are ready)
├── Auth stack (signed out)
│   ├── Login
│   └── Register
└── App tabs (signed in)
    ├── Sessions tab → SessionsStack
    │   ├── Sessions
    │   ├── SessionDetails: { sessionId: number }
    │   └── BookSession: { sessionId: number } (modal)
    ├── Bookings tab → MyBookings
    └── Profile tab → Profile
