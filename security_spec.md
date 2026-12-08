# Fashion Hub Security Specification

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read or modified by the authenticated owner (`request.auth.uid == userId`) or a verified admin. No public listing of users is allowed.
2. Saved addresses, cart items, and wishlist items under `/users/{userId}/*` require ownership (`request.auth.uid == userId`) and verified identity (`email_verified == true` or verified phone number).
3. An `Order` document at `/orders/{orderId}` must have `userId == request.auth.uid`, at least 1 and at most 30 bounded line items, valid positive totals (`total >= 0`), and server timestamps (`createdAt == request.time`). List queries on `/orders` strictly enforce `resource.data.userId == request.auth.uid`.
4. Orders in terminal states (`delivered`, `cancelled`) cannot be mutated by non-admin users. Non-admin owners may only transition an order from `confirmed` or `processing` to `cancelled`.
5. `Review` documents at `/reviews/{reviewId}` are publicly readable for storefront product pages, but only verified authenticated users can create/update/delete reviews matching their own `request.auth.uid`.
6. `newsletter` and `inquiries` collections permit controlled creation for storefront lead capture while blocking all non-admin `get` and `list` operations to prevent PII exposure.
7. `catalog_products`, `catalog_categories`, `catalog_coupons`, and `catalog_collections` permit public storefront `get`/`list` reads while restricting all `create`, `update`, and `delete` operations strictly to verified administrators (`isAdmin()`) with bounded field validation and server-timestamp enforcement.

## 2. Adversarial Payloads (Dirty Dozen + Catalog Tampering)
1. **Identity Spoofing on Order**: Unauthenticated or mismatched `userId` (`userId: "victim_uid"`) creating an order in `/orders/{orderId}`.
2. **Shadow Field Injection on Profile**: Creating `/users/{uid}` with an unauthorized `isAdmin: true` or `role: "admin"` field.
3. **Unverified Admin Email Spoof**: Accessing admin paths with `token.email == "badboylucifer62@gmail.com"` when `token.email_verified == false`.
4. **PII Blanket Read**: Attempting `get` or `list` on `/users` or `/users/{otherUid}` as a signed-in non-owner user.
5. **Path ID Poisoning**: Creating `/orders/<1500-char-string>` or invalid characters (`foo/bar`) in document IDs.
6. **Immutable Timestamp Forgery**: Setting `createdAt` to a past timestamp (`new Date('2020-01-01')`) instead of `request.time`.
7. **Terminal State Override**: Updating an order whose status is already `delivered` back to `confirmed` as the customer.
8. **Unbounded Array Exhaustion**: Submitting an order with 500 items or an invalid primitive item `[123]` instead of bounded map items.
9. **Value Poisoning on Update**: Updating an order's `total` to `0` during a customer cancellation action.
10. **Cross-Owner Review Tampering**: Updating or deleting another user's review in `/reviews/{reviewId}`.
11. **Newsletter PII Scraping**: Running `list` or `get` on `/newsletter` or `/inquiries` as a regular customer.
12. **Cart Quantity Overflow**: Writing `quantity: 99999` or negative quantity `-5` into `/users/{uid}/cart/{itemId}`.
13. **Unauthorized Catalog Price / Coupon Mutation**: Signed-in non-admin customer attempting to write to `/catalog_products/{id}` or `/catalog_coupons/{id}`.

