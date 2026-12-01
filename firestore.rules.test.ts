/**
 * Security Rules Specification & Verification Cases for M STUDIOS PORTAL
 * Covers the "Dirty Dozen" adversarial payloads defined in security_spec.md.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  docId: string;
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_PAYLOADS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Anonymous Draft Read',
    collection: 'portal_states',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    auth: null,
    docId: 'draft',
  },
  {
    id: 2,
    name: 'Client Self-Promotion on Create',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'client123', email: 'visitor@example.com', email_verified: true },
    docId: 'client123',
    payload: {
      uid: 'client123',
      displayName: 'Visitor',
      email: 'visitor@example.com',
      photoURL: '',
      role: 'administrator',
    },
  },
  {
    id: 3,
    name: 'Client Role Escalation on Update',
    collection: 'users',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'client123', email: 'visitor@example.com', email_verified: true },
    docId: 'client123',
    payload: { role: 'administrator' },
  },
  {
    id: 4,
    name: 'Shadow Field Injection on User',
    collection: 'users',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'client123', email: 'visitor@example.com', email_verified: true },
    docId: 'client123',
    payload: { displayName: 'New Name', isAdmin: true },
  },
  {
    id: 5,
    name: 'Unverified Admin Email Spoof',
    collection: 'portal_states',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'spoof123', email: 'mstudiosdofficial@gmail.com', email_verified: false },
    docId: 'published',
    payload: { businessName: 'Hacked Studio' },
  },
  {
    id: 6,
    name: 'Direct Admin Grant Spoof',
    collection: 'admins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'client123', email: 'visitor@example.com', email_verified: true },
    docId: 'client123',
    payload: { uid: 'client123', email: 'visitor@example.com', grantedBy: 'client123' },
  },
  {
    id: 7,
    name: 'Public Portal Tampering',
    collection: 'portal_states',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'client123', email: 'visitor@example.com', email_verified: true },
    docId: 'published',
    payload: { tagline: 'Tampered' },
  },
  {
    id: 8,
    name: 'Cross-User PII Read',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'clientA', email: 'a@example.com', email_verified: true },
    docId: 'clientB',
  },
  {
    id: 9,
    name: 'Public Inquiry Scraping',
    collection: 'inquiries',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'client123', email: 'visitor@example.com', email_verified: true },
    docId: '',
  },
  {
    id: 10,
    name: 'Inquiry Status Tampering on Create',
    collection: 'inquiries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: null,
    docId: 'inq_001',
    payload: {
      name: 'Mallory',
      email: 'mallory@example.com',
      serviceType: 'Wedding Photography',
      preferredDate: '2026-12-20',
      message: 'Hello',
      status: 'reviewed',
    },
  },
  {
    id: 11,
    name: 'Oversized ID Poisoning',
    collection: 'analytics_events',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: null,
    docId: 'bad$id/' + 'x'.repeat(200),
    payload: { type: 'page_view', targetId: 'portal', targetLabel: 'Portal', dateKey: '2026-12-01', sessionHash: 'abcd1234' },
  },
  {
    id: 12,
    name: 'Client Timestamp Forgery',
    collection: 'analytics_events',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: null,
    docId: 'evt_001',
    payload: {
      type: 'page_view',
      targetId: 'portal',
      targetLabel: 'Portal',
      dateKey: '2026-12-01',
      sessionHash: 'abcd1234',
      createdAt: '1999-01-01T00:00:00Z',
    },
  },
];
