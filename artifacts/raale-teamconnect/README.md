# RAALE TeamConnect

RAALE TeamConnect is a standalone prototype proposing a smart team-formation
enhancement for RAALE.

## Problem

RAALE already supports hackathon registration and team formation, but students
can still struggle to find teammates with the complementary skills their team
needs.

## Solution

TeamConnect makes a team's skill gap visible, ranks suitable students with a
simple explainable score, and lets a student send a connection request without
turning the experience into a social network.

## Core feature

The primary flow is:

Hackathons → team details → detected missing skills → ranked matches →
compatibility explanation → connection request.

## Tech stack

- React
- Vite
- TypeScript
- Tailwind CSS
- Lucide icons
- Local demo data and client-side state

## How matching works

The matching logic is deterministic and intentionally transparent:

- Missing skill coverage: 60%
- Complementary role: 20%
- Availability: 10%
- Hackathon interest: 10%

Skill comparison normalizes capitalization, whitespace, and duplicate values.
The prototype does not use AI APIs or machine learning.

## Demo flow

1. Open **Hackathons**.
2. Open **#05 IT Happens @ RAALE**.
3. Choose **View My Team**.
4. Review the **Innovators** team and its detected Frontend / UI/UX gap.
5. Choose **Find Missing Teammate**.
6. Review **Anusha Karki** as the 96% match and read why.
7. Choose **Connect**.
8. Return to the team after the connection confirmation.

## How to run

From the workspace root:

```bash
pnpm --filter @workspace/raale-teamconnect run dev
```

The app uses only local data for this prototype and does not require Firebase,
API keys, or environment-specific application setup.

## Future scope

These are intentionally not implemented in this prototype:

- Firebase / Firestore persistence
- RAALE Microsoft authentication
- RAALE Skill Passport integration
- Real RAALE Hackathon API integration
- Real-time student availability
- Chat
- Skill verification
- ML-assisted recommendations