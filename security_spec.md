# Security Specification — Saban Signage Studio Firestore

## 1. Data Invariants

1. `signage_config/{configId}` holds strictly non-PII public display configuration (timings, animation IDs, Drive media URLs, promo headlines). Only verified admins may create or update it, and `createdAt` is immutable once set while `updatedAt` must equal `request.time`.
2. `signage_media/{mediaId}` tracks Google Drive uploaded videos and product images. Only verified admins may create, update, or delete media records, and `uploadedByUid` is bound strictly to `request.auth.uid`.
3. `admins/{adminUid}` stores administrator access records without PII exposure; only existing verified admins may read or mutate it.
4. All document IDs (`configId`, `mediaId`, `adminUid`) must match `^[a-zA-Z0-9_\-]+$` and be <= 128 characters.

## 2. Adversarial Payloads ("Dirty Dozen")

1. Unauthenticated `setDoc` on `signage_config/main` -> `PERMISSION_DENIED`.
2. Signed-in user with `email_verified: false` spoofing admin email -> `PERMISSION_DENIED`.
3. Non-admin verified user attempting to create or update `signage_config/main` -> `PERMISSION_DENIED`.
4. Admin attempting to inject a shadow field (`isSuperAdmin: true`) into `signage_config/main` -> `PERMISSION_DENIED` (`hasOnly`).
5. Admin attempting to tamper with immutable `createdAt` on `signage_config/main` update -> `PERMISSION_DENIED`.
6. Admin attempting to pass a forged client timestamp for `updatedAt` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
7. Attacker attempting `getDocs(collection(db, 'signage_config'))` list scraping -> `PERMISSION_DENIED` (`allow list: if false`).
8. Oversized string (> 160 chars) in `updatedByEmail` or > 100 items in `videos` -> `PERMISSION_DENIED`.
9. Non-admin attempting to forge `uploadedByUid` on `signage_media/{mediaId}` -> `PERMISSION_DENIED`.
10. Admin attempting to update `uploadedByUid` on `signage_media/{mediaId}` -> `PERMISSION_DENIED`.
11. Attacker attempting to query private `signage_media` items (`isPublic == false`) via unfiltered list query -> `PERMISSION_DENIED` (`resource.data.isPublic == true`).
12. Path poisoning with invalid ID (`main/../secret` or > 128 chars) -> `PERMISSION_DENIED`.
