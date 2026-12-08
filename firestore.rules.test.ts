// Security rules verification test specification (Dirty Dozen adversarial scenarios)
// Run against Firestore Emulator or verify statically against firestore.rules invariants.

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Identity Spoofing on Order',
    collection: '/orders/ord_spoof_1',
    payload: { userId: 'victim_uid', orderNumber: 'FH-1001', total: 2499 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Shadow Field Injection on Profile',
    collection: '/users/user_1',
    payload: { uid: 'user_1', displayName: 'Alice', email: 'a@example.com', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Unverified Admin Email Spoof',
    collection: '/newsletter/sub_1',
    auth: { uid: 'spoof', email: 'badboylucifer62@gmail.com', email_verified: false },
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. PII Blanket Read on Users',
    collection: '/users',
    auth: { uid: 'attacker_uid', email_verified: true },
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Path ID Poisoning (>128 chars)',
    collection: `/orders/${'a'.repeat(160)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Immutable Timestamp Forgery',
    collection: '/orders/ord_time_1',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Terminal State Override on Delivered Order',
    collection: '/orders/ord_delivered_1',
    existingStatus: 'delivered',
    updatePayload: { status: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Unbounded Array Exhaustion (>30 items)',
    collection: '/orders/ord_array_1',
    itemsCount: 35,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Value Poisoning on Cancel Action',
    collection: '/orders/ord_cancel_1',
    updatePayload: { status: 'cancelled', total: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Cross-Owner Review Tampering',
    collection: '/reviews/rev_other_1',
    auth: { uid: 'attacker_uid', email_verified: true },
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Newsletter PII Scraping',
    collection: '/newsletter',
    auth: { uid: 'customer_uid', email_verified: true },
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Cart Quantity Overflow',
    collection: '/users/user_1/cart/item_1',
    payload: { quantity: 500 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '13. Unauthorized Catalog Price Manipulation',
    collection: '/catalog_products/prod_1',
    auth: { uid: 'customer_uid', email_verified: true },
    payload: { price: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '14. Unauthorized Coupon Injection',
    collection: '/catalog_coupons/FREE100',
    auth: { uid: 'customer_uid', email_verified: true },
    payload: { code: 'FREE100', type: 'percent', value: 100, active: true },
    expected: 'PERMISSION_DENIED',
  },
];

