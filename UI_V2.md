# BizStock interface revision 2

Design direction: professional light workspace, retained logo and violet brand family, dark ink feature surfaces, consistent type scale, compact semantic status colours, spacious layout without oversized headings in operational screens. All operational data remains live Firestore data; public illustrative workspace is labelled as sample data.

Scope: homepage (feature sections, onboarding, FAQs, footer), business login and separate admin login, not-found route, navigation shell, dashboard, catalogue and product detail/new forms, POS and cart, sales and purchase histories, purchases, reports, team, settings, platform admin, shared controls, dialogs, notifications, responsive layouts and empty states. No auth/rules/transaction engine changes in this visual release. Owner-only controls remain guarded.

Dependency compatibility: retain the jose workaround, pin 4.15.9 and align the existing lockfile's jose entry. Firebase issue https://github.com/firebase/firebase-admin-node/issues/3181 and upstream https://github.com/auth0/node-jwks-rsa/issues/507 document the CommonJS/ESM runtime failure. This is a compatibility pin, not a claim that the older dependency has no security issues; follow upstream fixes. The previous CI run failed at npm ci because the lockfile resolved 6.2.4 instead of 4.15.9.

Verification: check CI (clean install, domain tests and TypeScript) and Vercel deployment. Authenticated visual and end-to-end Firebase testing still requires authorised demo accounts and test data. Check desktop, tablet, 320/375/390px phones, keyboard dialog behaviour, custom business colours, product image layouts and real transaction results.
