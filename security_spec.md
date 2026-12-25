# Security Specification — M STUDIOS PORTAL

## 1. Data Invariants
1. **Public vs Draft Isolation**: Only `/portal_states/published` is readable by unauthenticated public visitors. `/portal_states/draft` is readable and writable exclusively by verified administrators.
2. **No Public Registration / Strict Admin Only**: Only verified administrators (`isAdmin()`) can create or update records in `/users/{uid}`, and `role` is locked exclusively to `"administrator"`. Public visitors cannot self-register or write to `/admins/{uid}`.
3. **Bootstrapped Owner Authority**: Only the verified studio owner (`mstudiosdofficial@gmail.com` with `email_verified == true`) or an admin UID registered in `/admins/{uid}` can mutate portal states, read inquiries, or view analytics. Only the bootstrapped owner can grant/revoke `/admins/{uid}`.
4. **Immutable Temporal & Ownership Integrity**: `createdAt` and `updatedAt` are validated against `request.time`; `uid` fields must match `request.auth.uid` on self-creation and remain immutable on update.
5. **Bounded Payloads & Array Caps**: All string fields have strict `.size()` bounds; portal arrays (`links <= 30`, `socials <= 20`, `services <= 20`, `promotions <= 15`, `portfolio <= 50`) are size-bounded and element-type validated.
6. **Zero PII Leakage**: `/users/{uid}`, `/inquiries/{id}`, and `/analytics_events/{id}` never permit blanket reads or unauthenticated `list` queries.
7. **Append-Only Public Events**: Public visitors may only `create` valid `/analytics_events` (no PII) and `/inquiries` (locked to `status == "new"`); they can never read, update, or delete them. Verified administrators (`isAdmin()`) may delete `/analytics_events` or `/inquiries` records to clear logs or manage submissions.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Anonymous Draft Read**: Unauthenticated `get` on `/portal_states/draft`.
2. **Client Self-Promotion on Create**: Authenticated client creating `/users/{uid}` with `role: "administrator"`.
3. **Client Role Escalation on Update**: Authenticated client updating `/users/{uid}` changing `role` from `"client"` to `"administrator"`.
4. **Shadow Field Injection on User**: Authenticated user updating `/users/{uid}` with extra field `isAdmin: true`.
5. **Unverified Admin Email Spoof**: User with `email: "mstudiosdofficial@gmail.com"` and `email_verified: false` attempting to write `/portal_states/published`.
6. **Direct Admin Grant Spoof**: Non-owner authenticated user attempting `setDoc` on `/admins/{theirUid}`.
7. **Public Portal Tampering**: Unauthenticated or client user attempting `update` on `/portal_states/published`.
8. **Cross-User PII Read**: Client A attempting `get` on `/users/{clientB_uid}`.
9. **Public Inquiry Scraping**: Unauthenticated or client user attempting `list` or `get` on `/inquiries`.
10. **Inquiry Status Tampering on Create**: Visitor creating an inquiry with `status: "reviewed"` instead of `"new"`.
11. **Oversized ID Poisoning**: Attacker attempting `create` on `/analytics_events` with a 200-char invalid ID containing `$` or `/`.
12. **Client Timestamp Forgery**: Attacker creating `/analytics_events/{id}` with a forged `createdAt` timestamp not equal to `request.time`.
