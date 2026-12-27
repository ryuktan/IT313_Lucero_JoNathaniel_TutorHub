# IT313_Lucero_JoNathaniel_TutorHub

<<<<<<< HEAD
TutorHub is a campus peer tutoring app where a student can sign in, browse and search peer tutoring sessions, book a session with a short form, check in within 200 meters of the room, set a local reminder, and manage a profile photo.

- **Course:** IT 313 – Mobile Programming
- **Campus:** USTP CDO Campus
- **Name:** Jo Nathaniel Lucero
- **Navigation choice:** React Navigation 7 (native stack + bottom tabs). `App.tsx` holds only the providers and the root navigator.
=======
TutorHub is a campus peer tutoring app where a student can sign in, browse and search peer tutoring sessions, book a session with a short form, check in within 200 meters of the room, set a reminder, and manage a profile photo.

- **Course:** IT 313 – Mobile Programming
- **Campus:** USTP CDO Campus
- **Student:** Jo Nathaniel Lucero
- **Navigation choice:** React Navigation 7 (native stack + bottom tabs). `App.tsx` holds only providers and the root navigator.
>>>>>>> 39e7331ffce9ccdae186897f0daec55c1e625a0e

---

## Screenshots

### Login
![Login](screenshots/login.png)

### Sessions list with search, category chips, and tabs
![Sessions](screenshots/sessions.png)

### Session Details for a booked session (Check in, Remind me, Cancel booking)
![Session Details](screenshots/details.png)

### My Bookings grouped by weekday
![My Bookings](screenshots/bookings.png)

---

## Features from the user's point of view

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
- **Persistence:** Filter state and profile photo persist after restart with Zustand persist + AsyncStorage using versioned keys (`tutorhub:filter:v1`, `tutorhub:profile:v1`).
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
<<<<<<< HEAD

```

Typed `ParamList`s are in `src/navigation/types.ts`. `SessionDetails` and `BookSession` receive only `{ sessionId: number }`.

---

## Where each kind of state lives and why

- **Filter state (`query`, `category`):** `src/store/useFilterStore.ts` — Zustand store read through selectors, persisted with key `tutorhub:filter:v1`.
- **Profile photo:** `src/store/useProfileStore.ts` — Zustand persisted with key `tutorhub:profile:v1`.
- **Auth session and loading:** `src/context/AuthContext.tsx` — `AuthProvider` shares `session` and `loading`; `useAuth` throws a clear error outside the provider. Navigator follows the session automatically; query cache clears on sign-in/sign-out.
- **Sessions and bookings:** TanStack Query hooks (`useSessions`, `useBookings`, `useBookSession`, `useCancelBooking`, `useCheckIn`). Mutations invalidate `['bookings']` so the badge, card, and My Bookings update automatically.
- **Reminder notification IDs:** `src/store/useReminderStore.ts` — in-memory store so a second tap cancels the reminder.

---

## Conflict rule (F21) and own enhancement (F22)

### F21 – Schedule Conflict Check
Pure function `hasConflict(candidate, bookedSessions)` in `src/utils/hasConflict.ts`.

- Two sessions conflict only on the **same day** when `candidate.start < booked.end && candidate.end > booked.start`.
- Touching times (e.g., 13:00–14:30 and 14:30–16:00) do **not** conflict.
- Returns the first conflicting session or `null`.
- Used in `BookSessionScreen` (warning + **Book anyway**) and `SessionsScreen` (**Conflict** label).
- Unit tests cover overlap, touching times, different days, and an empty list.

### F22 – Own enhancement
**My Bookings grouped by weekday using `SectionList`** in `src/screens/MyBookingsScreen.tsx`.

- Groups bookings by day in weekday order (`Mon`–`Sat`).
- Section headers show the full day name.
- Reuses `SessionCard` and shows Checked-in status.

---

## How to run the app

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Supabase project values:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```
3. Run `supabase/schema.sql` in the Supabase SQL Editor (creates `sessions`, `bookings`, RLS policies, and starter data).
4. Start Expo:
   ```bash
   npx expo start
   ```
5. Sign in with the demo account or register a new one:
   - **Demo email:** `user@ustp.com`
   - **Demo password:** `12345678`
   - *(Email confirmation is disabled in Supabase Auth for testing so login works immediately.)*

---

## How to run the tests and type check

```bash
npm test
npx tsc --noEmit
```

- `npm test` passes 3 suites / 13 tests: unit tests (`filterSessions`, `hasConflict`, `distanceM`), component tests (`SessionCard`), and a mocked `SessionsScreen` test for data and error with Retry.
- `npx tsc --noEmit` reports no errors.

---

## Debugging story (F19 – reproduce, locate, explain, fix)

- **Reproduce:** On the Book Session form, a 10-digit Student ID still showed “A student ID has 10 digits.” after tapping Book.
- **Locate:** `src/screens/BookSessionScreen.tsx` ran `STUDENT_ID_PATTERN` against `studentId` before trimming.
- **Explain:** Pasted/typed input can include leading or trailing whitespace, so `/^\d{10}$/` failed even with 10 visible digits.
- **Fix:** Validate `studentId.trim()` and submit the trimmed value; verified with `npx tsc --noEmit` and manual testing.

---

## Row Level Security (F17)

SQL is in `supabase/schema.sql`:

- `sessions`: readable by anyone.
- `bookings`: four policies so authenticated users can select, insert, update, and delete only rows where `user_id = auth.uid()`.
- The app query has no user filter; RLS restricts rows per account.

---

## EAS preview build link

- **APK:** https://expo.dev/artifacts/eas/5WHcZk6lVpeKSZnIgF6Dq7DzFLpO4RqMpIc-5wOWIzY.apk
- **Build page:** https://expo.dev/accounts/kuroror/projects/tutorhub/builds/75513765-e7d5-4eb4-908a-6a8ae854c942

---

## GitHub repository

https://github.com/ryuktan/IT313_Lucero_JoNathaniel_TutorHub
=======
>>>>>>> 39e7331ffce9ccdae186897f0daec55c1e625a0e
