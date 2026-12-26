ANANYA FURNITURE — ENTERPRISE v3.0
=================================

WHAT THIS PACKAGE DOES
- Responsive furniture showcase with 51 design inspiration entries and category/search filters.
- Website booking form now POSTs to the Node.js API. Enquiries are stored in the shared SQLite database, not browser localStorage.
- Admin button now uses server-side email/password authentication and JWT sessions (no default local PIN).
- Owner/Admin/Staff can view shared bookings and update enquiry status, estimate and internal note.
- Owner can create and disable Admin/Staff accounts from the dashboard.
- API includes customer registration/login, product catalogue management, order management, cash/UPI/bank payment records, payment voiding, inventory records, reports and audit log.
- Payment records are accounting entries only. They do not collect or verify money.

REQUIREMENTS
- Node.js 20+ and npm.

LOCAL INSTALLATION
1. Extract this ZIP.
2. Open a terminal in the Ananya_Furniture_Website folder.
3. Run: npm install
4. Copy .env.example to .env.
5. Generate a long random secret (for example with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) and put it in JWT_SECRET.
6. Set OWNER_NAME, OWNER_EMAIL and a unique OWNER_PASSWORD (12+ characters) in .env.
7. Run: npm run create-owner
8. Run: npm start
9. Open http://localhost:3000 and use the Admin button to sign in.
10. Check http://localhost:3000/api/health for API health.

IMPORTANT
- The first Owner account is created by the setup command; there is no built-in default password.
- Do not upload .env or the SQLite database to a public repository.
- The dashboard login token is stored in the current browser's localStorage. Use HTTPS in production and log out on shared devices.
- The WhatsApp contact number in the website is +91 95589 70528. Verify ownership and consent before publishing.
- The website booking form stores data on the server. It opens WhatsApp as an optional follow-up; WhatsApp messages are not an authoritative booking record.
- Customer registration is available through POST /api/customers/register. Customer sign-in uses POST /api/auth/login. Customer self-profile and order endpoints require a customer token.

API QUICK REFERENCE
GET    /api/health
POST   /api/auth/login                         { email, password }
GET    /api/auth/me                            Bearer token
POST   /api/customers/register                 { name, phone, email?, password, address? }
GET    /api/customer/me                        customer token
GET    /api/customer/orders                    customer token
GET    /api/products
POST   /api/products                           owner/admin
PATCH  /api/products/:id                       owner/admin
POST   /api/bookings                           public enquiry { name, phone, address, furniture, details?, visitDate? }
GET    /api/bookings                            owner/admin/staff
PATCH  /api/bookings/:id                       owner/admin/staff
POST   /api/orders                             owner/admin/staff { booking_id?, customer_id?, subtotal, tax_rate?, notes? }
GET    /api/orders                             owner/admin/staff
PATCH  /api/orders/:id                         owner/admin/staff
POST   /api/orders/:id/payments                owner/admin/staff { amount, method: cash|upi|bank_transfer, reference? }
GET    /api/payments                           owner/admin/staff
POST   /api/payments/:id/void                  owner/admin
GET    /api/inventory                          owner/admin/staff
POST   /api/inventory                          owner/admin
PATCH  /api/inventory/:id                      owner/admin
GET    /api/team                               owner/admin
POST   /api/team                               owner only { name,email,password,role: admin|staff }
PATCH  /api/team/:id                           owner only { active: boolean }
GET    /api/audit                              owner/admin
GET    /api/reports/overview                   owner/admin

All protected routes require: Authorization: Bearer <token>

NOT YET CONNECTED / PRODUCTION WORK REQUIRED
- No live payment gateway is configured. Integrate a provider (such as Razorpay) and verify signed server webhooks before marking online payments as paid.
- WhatsApp Business API and SMS provider are not configured. The current enquiry flow opens a WhatsApp chat only.
- GST invoice/PDF generation and tax calculation compliance are not implemented. A CA must confirm GST registration, HSN/SAC, rates, place of supply and invoice fields.
- Product image upload, customer-facing account UI, delivery partner integration, password reset/email verification and automated stock deduction are not yet connected to the public UI.
- Configure domain, HTTPS, production environment secrets, firewall, monitoring and encrypted off-site backups before launch.
- SQLite is intended for a single-server/small deployment. For multiple app instances, migrate to managed PostgreSQL.
- Run npm install and test in the target Node environment; this archive is source code and is not a hosted/live website.


OWNER ACCOUNT SETUP (IMPORTANT)
This package includes a private .env file preconfigured with the initial owner email. Run npm run create-owner once before npm start. The initial password is supplied separately in the ChatGPT conversation; do not share this ZIP or .env file publicly. Change the initial password after first access if your deployment provides a password-change workflow, and rotate JWT_SECRET before production deployment.
