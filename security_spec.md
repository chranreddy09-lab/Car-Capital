# Car Capital Kompally — Firestore Security Specification

## 1. Data Invariants
1. **Master Source of Truth**: Only verified dealership admins may create, update, or delete documents in `/vehicles/{vehicleId}` and `/admins/{adminUid}`.
2. **Public Catalog Readability**: `/vehicles/{vehicleId}` is intentionally readable (`get`, `list`) by public visitors so buyers and search engines can browse live pre-owned inventory without creating an account. No PII (`email`, `phone`, `address`) is stored in `/vehicles`.
3. **Admin Identity**: An admin is either:
   - Signed in via Google with `request.auth.token.email == 'chranreddy09@gmail.com'` AND `request.auth.token.email_verified == true`, OR
   - Signed in with `email_verified == true` AND an existing record at `/admins/$(request.auth.uid)`.
4. **Immutable Audit Fields**: `id`, `createdBy`, and `createdAt` cannot be altered after creation. Timestamps must equal `request.time`.
5. **Bounded Payloads**: Every string enforces `.size()` limits matching `firebase-blueprint.json`. `highlights` list is strictly bounded to `<= 12` entries and validates index 0 is a string when non-empty. Document IDs match `^[a-zA-Z0-9_\-]+$` and `<= 100` characters.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated `create` on `/vehicles/evil-car`
2. Unverified-email spoofed admin `create` (`email: "chranreddy09@gmail.com"`, `email_verified: false`)
3. Non-admin authenticated user `create` on `/vehicles/unauthorized-car`
4. Non-admin authenticated user `delete` on `/vehicles/2022-hyundai-creta-sx`
5. Self-assignment attack: non-admin `create` on `/admins/{ownUid}` with `{ role: "admin" }`
6. Shadow field injection on `/vehicles` create (`isVerified: true` ghost key)
7. Type/value poisoning on `/vehicles` update (`priceInr: "free"` or `priceInr: -500`)
8. Oversized string DoS on `/vehicles` create (`summary` > 600 chars)
9. Unbounded array attack on `/vehicles` create (`highlights` with 25 items)
10. ID poisoning on `/vehicles/{badId}` (`bad$id!@#` or > 100 chars)
11. Timestamp spoofing on `/vehicles` create (`createdAt` != `request.time`)
12. Immutable field overwrite on `/vehicles` update (changing `createdBy` or `createdAt`)

## 3. Collection Security Matrix
| Path | `get` | `list` | `create` | `update` | `delete` |
| --- | --- | --- | --- | --- | --- |
| `/vehicles/{vehicleId}` | Public (`isValidId`) | Public (`resource.data.status in ['Available','Reserved','Sold']`) | Verified Admin + `isValidVehicle` + `createdBy == uid` + `request.time` | Verified Admin + `isValidVehicle` + `affectedKeys().hasOnly(...)` + immutable checks | Verified Admin (`isValidId`) |
| `/admins/{adminUid}` | Verified Admin or self (`uid == adminUid`) | Verified Admin | Verified Admin + `isValidAdminUser` + `request.time` | Denied (immutable role record) | Verified Admin |
| `/{document=**}` | Denied | Denied | Denied | Denied | Denied |
