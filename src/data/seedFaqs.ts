import type { FAQItem, KnowledgeGap } from '../types/faq';

export const SEED_FAQS: FAQItem[] = [
  {
    id: 'FAQ-8928',
    question: 'How do I migrate team workspace data to another region and keep billing uninterrupted?',
    summary:
      'Use zero-downtime cross-region migration in the Organization Admin console while preserving seat tiers, usage meters, and active credits.',
    answer:
      'You can execute zero-downtime cross-region migration directly from your Organization Admin console without cancelling your subscription or recreating team workspaces.',
    steps: [
      {
        title: 'Automated Storage Rehydration',
        description:
          'Blob storage partitions synchronize in the background across the target region without revoking active team session tokens.',
      },
      {
        title: 'Zero-Loss Billing Sync',
        description:
          'Current seat tier, usage meters, and pending invoice credits remain bonded to the master parent subscription automatically.',
      },
      {
        title: 'DNS Cutover Guarantee',
        description:
          'Regional endpoint propagation resolves within 120 seconds with automatic edge failover fallback during the transition window.',
      },
    ],
    category: 'Data & Backups',
    intent: 'data_migration',
    keywords: ['migrate', 'region', 'workspace', 'billing', 'zero-downtime', 'dns', 'cutover', 'transfer'],
    updatedAt: '2 days ago',
    reads: 1840,
    helpfulCount: 162,
    notHelpfulCount: 6,
  },
  {
    id: 'FAQ-3312',
    question: 'How do I rotate production API keys without breaking webhooks?',
    summary:
      'Use dual-key active phasing in Developer Settings so both primary and secondary signing secrets remain valid during your deployment rollout.',
    answer:
      'Use dual-key active phasing when rotating production credentials. Creating a secondary key keeps both signing secrets authorized for 48 hours so incoming and outgoing webhooks experience zero downtime.',
    steps: [
      {
        title: 'Generate Secondary Token in Console',
        description:
          'Navigate to Developer Settings > API & Webhooks and click Add Grace Key. Your active production key remains authoritative.',
      },
      {
        title: 'Configure Signature Header Verification',
        description:
          'Update your webhook validation middleware to accept either the primary or secondary HMAC-SHA256 signature header.',
      },
      {
        title: 'Promote and Revoke Legacy Signature',
        description:
          'Once telemetry logs confirm zero webhook drops over a 24-hour window, click Promote to Primary to retire the old secret.',
      },
    ],
    codeSnippet: {
      language: 'typescript',
      label: 'HTTP / Node Middleware',
      code: `// Accept dual signing keys during rotation
const signature = req.headers['x-webhook-signature'];
const isValid =
  verifyHmac(payload, signature, process.env.PRIMARY_SECRET) ||
  verifyHmac(payload, signature, process.env.GRACE_PERIOD_SECRET);`,
    },
    category: 'API & Webhooks',
    intent: 'api_integration',
    keywords: ['rotate', 'api', 'key', 'webhook', 'secret', 'hmac', 'dual-key', 'grace'],
    updatedAt: '2 days ago',
    reads: 2410,
    helpfulCount: 229,
    notHelpfulCount: 4,
  },
  {
    id: 'FAQ-3318',
    question: 'Can I set automated failover triggers for API keys?',
    summary:
      'Configure active health probes via the CLI or Governance SDK to fail over automatically on 429 rate-limit spikes or latency anomalies.',
    answer:
      'Yes. Configure active health probes via the CLI or Governance SDK. When an active API key encounters sustained latency anomalies or HTTP 429 rate-limit bursts, secondary credentials activate automatically.',
    codeSnippet: {
      language: 'json',
      label: 'failover-policy.json',
      code: `{
  "failover": true,
  "triggers": ["429_surge", "p99_latency_spike"],
  "secondary_key_ref": "sec_live_us_east_vault"
}`,
    },
    category: 'API & Webhooks',
    intent: 'api_integration',
    keywords: ['failover', 'api', 'key', 'trigger', 'automated', '429', 'rate limit', 'cli'],
    updatedAt: '4 days ago',
    reads: 980,
    helpfulCount: 88,
    notHelpfulCount: 5,
  },
  {
    id: 'FAQ-1104',
    question: 'Where can I download VAT tax invoices?',
    summary:
      'Billing Administrators can export itemized PDF invoices with VAT and tax IDs directly from Organization Billing > Statements.',
    answer:
      'Itemized VAT and GST tax invoices are generated automatically on every billing cycle. Go to Organization Settings > Billing > Statements, verify your company Tax ID under Billing Profile, and click Download PDF next to any settled statement.',
    steps: [
      {
        title: 'Add Your Tax or VAT ID',
        description:
          'Open Billing Profile and enter your registered VAT number so it appears retroactively on upcoming statements.',
      },
      {
        title: 'Export Monthly or Annual PDFs',
        description:
          'Select any paid invoice row and click Download PDF or Export CSV Ledger for accounting reconciliation.',
      },
    ],
    category: 'Billing & Subscriptions',
    intent: 'billing_pricing',
    keywords: ['vat', 'tax', 'invoice', 'receipt', 'download', 'pdf', 'billing', 'statement'],
    updatedAt: '5 days ago',
    reads: 1520,
    helpfulCount: 141,
    notHelpfulCount: 3,
  },
  {
    id: 'FAQ-4021',
    question: 'Is multi-region database failover automatic in Enterprise plans?',
    summary:
      'Enterprise workspaces include synchronous cross-AZ replication and automated regional failover with a sub-30 second RTO.',
    answer:
      'Yes. Enterprise workspaces provision warm standby replicas across at least two geographic availability regions. If the primary cluster fails health checks for 15 consecutive seconds, DNS and connection poolers route traffic to the promoted replica automatically.',
    steps: [
      {
        title: 'Health Probe Consensus',
        description:
          'Three independent quorum monitors verify primary unavailability before initiating promotion to avoid split-brain writes.',
      },
      {
        title: 'Zero-Config Connection Pooling',
        description:
          'Applications using the unified cluster hostname reconnect seamlessly without updating environment variables.',
      },
    ],
    category: 'Data & Backups',
    intent: 'data_migration',
    keywords: ['multi-region', 'database', 'failover', 'automatic', 'enterprise', 'replica', 'rto'],
    updatedAt: '1 week ago',
    reads: 1120,
    helpfulCount: 103,
    notHelpfulCount: 2,
  },
  {
    id: 'FAQ-2019',
    question: 'How do I set up SSO via Okta or Azure AD?',
    summary:
      'Connect your SAML 2.0 or OIDC identity provider under Security > Single Sign-On and verify domain ownership via TXT record.',
    answer:
      'Single Sign-On (SSO) supports both SAML 2.0 and OpenID Connect for Okta, Microsoft Entra ID (Azure AD), and Google Workspace. Administrators can enforce SSO for all domain-verified members and map identity groups directly to workspace roles.',
    steps: [
      {
        title: 'Verify Your Corporate Domain',
        description:
          'Add the generated DNS TXT verification record in Security > Domains to claim your organization email domain.',
      },
      {
        title: 'Exchange Metadata XML or OIDC Client',
        description:
          'Paste your Identity Provider Metadata URL (or upload the XML descriptor) and copy the ACS Callback URL into Okta or Azure AD.',
      },
      {
        title: 'Test & Enforce Domain Policy',
        description:
          'Run a test login with a non-admin account before toggling Require SSO for all workspace members.',
      },
    ],
    category: 'Account & Security',
    intent: 'security_auth',
    keywords: ['sso', 'okta', 'azure', 'entra', 'saml', 'oidc', 'single sign on', 'login', 'authentication'],
    updatedAt: '3 days ago',
    reads: 3440,
    helpfulCount: 331,
    notHelpfulCount: 7,
  },
  {
    id: 'FAQ-2045',
    question: 'How do I invite team members and assign role permissions?',
    summary:
      'Invite colleagues by email or SCIM directory sync under Team > Members and assign Admin, Editor, or Viewer roles.',
    answer:
      'Workspace Admins can invite individual users from Team > Members using their corporate email address or bulk-import via CSV. You can assign granular permissions—Owner, Admin, Developer, Analyst, or Read-Only Viewer—either at invitation time or later without interrupting active sessions.',
    steps: [
      {
        title: 'Send Invitations',
        description:
          'Click Invite Members, enter one or more email addresses, and select the default workspace role.',
      },
      {
        title: 'Configure Project-Level Scopes',
        description:
          'Optionally restrict Developers or Analysts to specific production or staging environments.',
      },
    ],
    category: 'Account & Security',
    intent: 'account_access',
    keywords: ['invite', 'team', 'member', 'user', 'role', 'permission', 'admin', 'scim', 'access'],
    updatedAt: '6 days ago',
    reads: 2300,
    helpfulCount: 215,
    notHelpfulCount: 5,
  },
  {
    id: 'FAQ-3390',
    question: 'How does webhook delivery retry logic and backoff work?',
    summary:
      'Failed webhook deliveries retry automatically up to 8 times over 24 hours using exponential backoff with jitter.',
    answer:
      'If your endpoint returns a non-2xx HTTP status code or times out after 10 seconds, the delivery worker queues an automatic retry using exponential backoff (1m, 5m, 15m, 30m, 1h, 3h, 6h, 12h). After 8 consecutive failures, the event moves to the Dead Letter Queue where you can replay it manually.',
    category: 'API & Webhooks',
    intent: 'troubleshooting',
    keywords: ['webhook', 'retry', 'backoff', 'delivery', 'failed', 'timeout', 'dead letter', '2xx'],
    updatedAt: '1 week ago',
    reads: 1860,
    helpfulCount: 174,
    notHelpfulCount: 6,
  },
  {
    id: 'FAQ-1188',
    question: 'What is the refund policy for annual prepaid enterprise seats?',
    summary:
      'Unused annual seat allocations can be credited toward future invoices or refunded within 30 days of initial contract activation.',
    answer:
      'Annual prepaid subscriptions include a 30-day full refund window on initial activation. After 30 days, removed seats convert into prorated account credits applicable toward add-on usage or your next renewal term. Custom Enterprise MSA contracts follow the cancellation notice period specified in your order form.',
    category: 'Billing & Subscriptions',
    intent: 'billing_pricing',
    keywords: ['refund', 'annual', 'prepaid', 'enterprise', 'seat', 'cancel', 'prorated', 'credit'],
    updatedAt: '4 days ago',
    reads: 890,
    helpfulCount: 72,
    notHelpfulCount: 9,
  },
  {
    id: 'FAQ-4102',
    question: 'How long are automated database backups retained and how do I restore?',
    summary:
      'Continuous point-in-time recovery (PITR) is retained for 30 days on Pro and 90 days on Enterprise plans.',
    answer:
      'Automated snapshots run daily and write-ahead logs stream continuously to encrypted object storage. You can restore any workspace to a specific second within your retention window (7 days Starter, 30 days Pro, 90 days Enterprise) into a new staging clone before promoting it.',
    steps: [
      {
        title: 'Select Recovery Timestamp',
        description:
          'Open Data & Backups > Point-in-Time Recovery and pick an exact UTC timestamp or daily snapshot.',
      },
      {
        title: 'Restore to Isolated Clone',
        description:
          'Verify data integrity in the restored clone environment before swapping traffic to avoid overwriting recent changes.',
      },
    ],
    category: 'Data & Backups',
    intent: 'procedural_howto',
    keywords: ['backup', 'restore', 'retention', 'pitr', 'snapshot', 'recovery', 'point in time'],
    updatedAt: '2 weeks ago',
    reads: 1340,
    helpfulCount: 126,
    notHelpfulCount: 4,
  },
  {
    id: 'FAQ-2110',
    question: 'How do I enforce two-factor authentication (2FA) for all users?',
    summary:
      'Enable mandatory TOTP or hardware WebAuthn passkeys for all workspace members under Security > Authentication Policy.',
    answer:
      'Organization Owners can enforce two-factor authentication across every non-SSO user in Security > Authentication Policy. Once enabled, members without 2FA configured are prompted to enroll an authenticator app (TOTP) or hardware security key (WebAuthn) on their next login.',
    category: 'Account & Security',
    intent: 'security_auth',
    keywords: ['2fa', 'mfa', 'two-factor', 'totp', 'passkey', 'webauthn', 'enforce', 'security'],
    updatedAt: '1 week ago',
    reads: 1620,
    helpfulCount: 155,
    notHelpfulCount: 3,
  },
  {
    id: 'FAQ-3455',
    question: 'How do I handle HTTP 429 API rate limit errors?',
    summary:
      'Respect the Retry-After response header, batch bulk queries, and use exponential backoff when exceeding workspace burst quotas.',
    answer:
      'Every API response includes X-RateLimit-Remaining and X-RateLimit-Reset headers. When an endpoint returns HTTP 429 Too Many Requests, pause requests for the duration specified in Retry-After (in seconds) and implement exponential backoff with jitter. Enterprise plans can request higher burst ceilings per key.',
    codeSnippet: {
      language: 'typescript',
      label: 'Retry-After Handler',
      code: `if (res.status === 429) {
  const retryAfter = Number(res.headers.get('retry-after') ?? 2);
  await new Promise((r) => setTimeout(r, retryAfter * 1000));
}`,
    },
    category: 'API & Webhooks',
    intent: 'troubleshooting',
    keywords: ['429', 'rate limit', 'throttle', 'retry-after', 'quota', 'burst', 'api', 'error'],
    updatedAt: '5 days ago',
    reads: 1490,
    helpfulCount: 138,
    notHelpfulCount: 4,
  },
];

export const SEED_KNOWLEDGE_GAPS: KnowledgeGap[] = [
  {
    id: 'GAP-101',
    query: 'How to configure custom TLS certificates for private egress endpoints',
    topScore: 0.19,
    closestFaqQuestion: 'How do I rotate production API keys without breaking webhooks?',
    askedAt: '2 hours ago',
    occurrences: 14,
    resolved: false,
  },
  {
    id: 'GAP-102',
    query: 'Can we export audit logs directly to Amazon S3 or Datadog SIEM?',
    topScore: 0.16,
    closestFaqQuestion: 'How long are automated database backups retained and how do I restore?',
    askedAt: 'Yesterday',
    occurrences: 9,
    resolved: false,
  },
];

export const SUGGESTED_QUESTIONS: string[] = [
  'How do I migrate team workspace data to another region?',
  'How can I rotate production API keys without breaking webhooks?',
  'Where can I download VAT tax invoices?',
  'How do I set up SSO with Okta or Azure AD?',
  'Why am I getting HTTP 429 rate limit errors?',
];
