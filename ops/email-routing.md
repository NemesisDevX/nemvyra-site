# Nemvyra communications routing (Spacemail)

**Current working addresses (reported by the owner):**
- `contact@nemvyra.com` — corporate inquiries, partnerships, contracts, general messages.
- `elveyra@nemvyra.com` — ELVEYRA Windows Beta, developer feedback, product questions.
- `support@nemvyra.com` — website/application technical support and account issues.

**No DNS or mailbox settings were changed in this code update.**

## Aliases versus independent mailboxes
Spaceship Spacemail aliases deliver to their parent mailbox. They do **not** create separate login accounts or isolate staff permissions. An alias can still be used to send and receive mail.

Official reference: https://www.spaceship.com/en-GB/knowledgebase/setup-email-aliases-spacemail/

If these three addresses are aliases of `contact@`, start by separating folders and filters. If the team later requires access isolation, distinct retention/access policies, or different support personnel, provision genuinely separate mailboxes (not just aliases), with explicit owner approval.

## Setup checklist for the mail administrator
1. Confirm which addresses are aliases and which are standalone mailboxes under Spaceship Launchpad → Spacemail Manager. Do not infer separation from the existence of an address.
2. In Spacemail Webmail, create folders: `Business`, `ELVEYRA Beta`, `Support`, `Privacy Requests`.
3. Under **Settings → Filters → Manage filters**, create recipient-address rules:
   - Recipient/To is exactly `contact@nemvyra.com` → move to `Business`.
   - Recipient/To is exactly `elveyra@nemvyra.com` → move to `ELVEYRA Beta`.
   - Recipient/To is exactly `support@nemvyra.com` → move to `Support`.
   - Subject contains `privacy` or `waitlist removal` → flag or move to `Privacy Requests`, before general rules.
4. Test from an independent mailbox to each address with unique subjects; confirm arrival, correct folder, reply-from identity, DKIM/SPF/DMARC status, and no loop/duplication.
5. Use three separate email signatures, each matching its purpose. Don't promise a response SLA without staff coverage.
6. Keep account verification and password-reset emails **separate** from these human-facing support aliases when the real identity provider is deployed. Transactional senders must be authorized and auditable, not improvised from client-side JavaScript.
7. Only a mail administrator should change aliases, mailboxes, forwarding or DNS after owner approval.

Official filtering reference: https://www.spaceship.com/en-GB/knowledgebase/create-email-filters-spacemail/

## Public contact website routing
The site uses plain `mailto:` links to the three **already existing** addresses. It does not invent a form handler, helpdesk integration, new mailbox, or email API.
