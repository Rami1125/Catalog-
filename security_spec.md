# Security Specification — Saban Signage Studio & Enrichment Firestore

## 1. Data Invariants

1. `signage_config/{configId}` holds strictly non-PII public display configuration. Only verified admins may create or update it, and `createdAt` is immutable once set while `updatedAt` must equal `request.time`.
2. `signage_media/{mediaId}` tracks Google Drive uploaded videos and product images. Only verified admins may create, update, or delete media records, and `uploadedByUid` is bound strictly to `request.auth.uid`.
3. `admins/{adminUid}` stores administrator access records without PII exposure; only existing verified admins may read or mutate it.
4. `product_enrichment/{sku}` stores structured technical/sales enrichment state, official manufacturer doc URLs, and approval workflow status (`DRAFT` / `PENDING_APPROVAL` / `APPROVED` / `REJECTED`). Only verified admins (`isAdmin()`) may read, create, or update records; deletes are blocked (`allow delete: if false`) to preserve knowledge state, and `updatedByUid == request.auth.uid` is enforced on every write.
5. `product_relationships/{relId}` stores verified `BASE` / `REQUIRED` / `COMPLEMENTARY` relationships between existing `מילון_לוגיסט` SKUs. Only verified admins may read, create, update, or delete relationships, with strict validation on `confidence_score` (0..100), `verification_status`, and `relationship_type`.
6. `enrichment_history/{historyId}` is an immutable audit log recording `previousSnapshot` and `newSnapshot` for every save, approval, rejection, or rollback. Only verified admins may read (`get`, `list`) or `create` (`actorUid == request.auth.uid`, `createdAt == request.time`); updates and deletes are strictly forbidden (`allow update, delete: if false`).
7. All document IDs (`configId`, `mediaId`, `adminUid`, `sku`, `relId`, `historyId`) must match `^[a-zA-Z0-9_\-]+$` and be <= 128 characters.

## 2. Adversarial Payloads ("Dirty Dozen+")

1. Unauthenticated `setDoc` on `signage_config/main` -> `PERMISSION_DENIED`.
2. Signed-in user with `email_verified: false` spoofing admin email -> `PERMISSION_DENIED`.
3. Non-admin verified user attempting to create or update `product_enrichment/10701` -> `PERMISSION_DENIED`.
4. Admin attempting to inject a shadow field (`isSuperAdmin: true`) into `product_enrichment/10701` -> `PERMISSION_DENIED` (`hasOnly`).
5. Admin attempting to tamper with `enrichment_history/{historyId}` via `updateDoc` or `deleteDoc` -> `PERMISSION_DENIED` (`allow update, delete: if false`).
6. Admin attempting to pass a forged client timestamp for `updatedAt` or `createdAt` -> `PERMISSION_DENIED`.
7. Attacker attempting `getDocs(collection(db, 'product_enrichment'))` without admin auth -> `PERMISSION_DENIED`.
8. Non-admin or unauthenticated user attempting to read `product_relationships` -> `PERMISSION_DENIED`.
9. Admin attempting to forge `actorUid` in `enrichment_history/{historyId}` -> `PERMISSION_DENIED`.
10. Invalid `verificationStatus` (`"FAKE_VERIFIED"`) or `confidence_score > 100` in `product_relationships` -> `PERMISSION_DENIED`.
11. Oversized `enrichedText` (> 8000 chars) -> `PERMISSION_DENIED`.
12. Path poisoning with invalid ID (`main/../secret` or > 128 chars) -> `PERMISSION_DENIED`.
