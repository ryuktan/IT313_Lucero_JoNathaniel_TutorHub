# TutorHub — Campus Peer Tutoring App (CDO Campus)

IT 313 Mobile Programming PIT. Built with Expo + TypeScript (strict), React Navigation 7, Zustand, TanStack Query, Supabase, and device features.

## Navigation choice
This project uses **React Navigation 7** with `App.tsx` holding providers and the root navigator only.

## Setup
1. Copy `.env.example` to `.env` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. `npm install`
4. `npm test` and `npx tsc --noEmit`
5. `npx expo start`

## F19 — One real bug found and fixed (4 steps)
- **Reproduce:** On the Book screen, entering a 10-digit ID still showed the error after tapping Book.
- **Locate:** `src/screens/BookSessionScreen.tsx`, the `STUDENT_ID_PATTERN` check ran against `studentId` instead of `studentId.trim()`.
- **Explain:** `TextInput` can include accidental spaces/pasting whitespace, so `/^\d{10}$/` failed even when 10 digits were visible.
- **Fix:** Validate `studentId.trim()` and submit the trimmed value.

## F21 — Schedule conflict check
Implemented in `src/utils/hasConflict.ts` and used in `SessionsScreen` (Conflict label) and `BookSessionScreen` (warning + “Book anyway” button). Unit tests cover overlap, touching times, different days, and an empty booked list.

## F22 — Own enhancement
**My Bookings grouped by day using `SectionList`** in weekday order (`Mon`–`Sat`). Each section header shows the full day name, and bookings appear under their scheduled day. Implemented in `src/screens/MyBookingsScreen.tsx`.

## Commands
- `npm test`
- `npx tsc --noEmit`
- `eas build -p android --profile preview`