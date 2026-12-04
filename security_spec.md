# Security Specification & Hardened Rules Audit

## Data Invariants
1. **Owner-Only Private Account (`/users/{userId}`)**: Only the verified owner (`request.auth.uid == userId` and `email_verified == true`) may read, create, or update their private account document. `uid` and `createdAt` are immutable.
2. **Master-Gated Cloud Saves (`/users/{userId}/saves/{saveId}`)**: Every save slot requires `get(/databases/$(database)/documents/users/$(userId)).data.uid == request.auth.uid`. `ownerUid` and `createdAt` are immutable, `slotIndex` must be in `[1, 2, 3]`, and `playerName` must be 3–9 chars.
3. **Public Non-PII Trainer Profiles (`/trainers/{trainerId}`)**: Contains zero PII (no email/phone/address). Readable by authenticated players (`isPublic == true` on list queries), writable only by the matching `trainerId == request.auth.uid`. `pvpRating` is bounded `[0, 5000]`, `teamCount` in `[1, 6]`, and `wins`/`losses` non-negative integers.
4. **Strict Timestamps & Keys**: Every create/update validates `createdAt == request.time` / `updatedAt == request.time`, forbids shadow fields via `hasOnly()`, and enforces `isValidId()` on document path parameters.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1` -> Denied (not signed in).
2. Unverified email write to `/users/u1` -> Denied (`email_verified != true`).
3. Cross-user read of `/users/u2` by `u1` -> Denied (not owner).
4. Cross-user write of `/users/u2/saves/slot_1` by `u1` -> Denied (not owner / Master Gate).
5. Shadow field injection `{ ...validTrainer, isAdmin: true }` -> Denied (`hasOnly` rejects ghost key).
6. Identity spoofing `{ uid: "other_uid", ... }` in `/trainers/u1` -> Denied (`uid == request.auth.uid`).
7. Oversized document ID `/trainers/${"a".repeat(200)}` -> Denied (`isValidId` size <= 128).
8. Invalid ID characters `/trainers/bad$id` -> Denied (`isValidId` regex).
9. Client-forged timestamp `{ createdAt: new Date(0) }` -> Denied (`== request.time`).
10. Rating overflow `{ pvpRating: 999999 }` -> Denied (`<= 5000`).
11. Mutating immutable `createdAt` on `/trainers/u1` update -> Denied (`affectedKeys().hasOnly` + immutability check).
12. Blanket `list` on `/users` or `/trainers` without `resource.data.isPublic == true` -> Denied.
