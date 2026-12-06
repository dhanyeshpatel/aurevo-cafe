# AUREVO CAFE — Global Single-Estate Roastery & Patisserie

Full-stack, real-world coffee shop e-commerce, POS, UPI/Razorpay billing, and customer engagement platform built for **AUREVO CAFE**.

## Tech Stack
- **Frontend:** Next.js 15 (React 19, JavaScript), Bootstrap 5, Custom Editorial CSS, `lucide-react`, `qrcode`
- **Backend:** Spring Boot 3.5 (Java 21), Spring Security (JWT + BCrypt), Hibernate / JPA, JDBC, Spring Mail
- **Database:** PostgreSQL 18 (Normalized schema, atomic PostgreSQL sequences for Customer IDs, Order Codes, Sequential Tax Invoices & Reservations)

## Features Included
1. **Customer ID System (`AUR-CUST-XXXXX`):** Full registration, login, loyalty points, and instant checkout Customer ID creation.
2. **Global Coffees, Whole Beans & Food Pairings (24 Seeded Items):**
   - Indian Single-Estate Filter Kaapi, Ethiopian Yirgacheffe, Italian Ristretto/Cappuccino/Affogato, Melbourne Flat White, Spanish Cortado, Turkish Sand-Brewed Kahvesi, Vietnamese Cà Phê Sữa Đá, Kyoto 14-Hour Cold Drip, Colombian Latte, Royal Saffron Qahwa.
   - Whole & Ground Bean Packs (Ethiopia, Chikmagalur, Colombia, Jamaica Blue Mountain, Kenya AA, Sumatra Mandheling).
   - Artisanal Food & Bakery Pairings (Croissants, Pain au Chocolat, Tiramisu, Basque Cheesecake, Truffle Brioche Melt, Pistachio Biscotti).
   - **Full Ingredient & Allergen Transparency** on every single card and detail page.
3. **Real UPI QR & Razorpay Checkout + Official Sequential GST Billing (`AUR-INV-YYYY-XXXXX`):**
   - Server-side price, CGST (2.5%), SGST (2.5%), delivery fee, and atomic stock deduction.
   - Real dynamic UPI QR generated from your Merchant UPI ID (`upi://pay?...`) + 12-digit UTR verification + printable/PDF GST Tax Invoice.
   - Ready for Razorpay HMAC-SHA256 verification when keys are configured.
4. **Automated Customer Email & Mobile SMS Greetings + Feedback Flow:**
   - Welcome greeting on Customer ID creation & thank-you greeting + invoice link + `/feedback?order=...` link on verified payment, logged in `notification_logs`.
5. **Protected Owner/Admin Console (`/admin`):**
   - Live KPIs, Barista order queue, 1-click UPI UTR verification, Menu & Stock manager, Notification logs, and live Cafe + UPI Settings.

---

## Local Setup & Run

### 1. Database (PostgreSQL)
Ensure PostgreSQL is running and run `database/schema.sql`:
```powershell
psql -h localhost -p 5432 -U aurevo_app -d aurevo_cafe -f database\schema.sql
```

### 2. Environment Variables (`.env`)
Copy `.env.example` to `.env` and fill your real values:
- **`AUREVO_UPI_ID`**: Your real Merchant UPI ID (e.g. `yourname@okaxis` or configure it inside `/admin` -> *Real UPI & Cafe Settings*).
- **`RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`** *(Optional for Card/Netbanking)*: Create a free account at [dashboard.razorpay.com](https://dashboard.razorpay.com) -> Settings -> API Keys -> Generate Test/Live Key.
- **`SMTP_USERNAME` / `SMTP_PASSWORD`** *(For real customer Email receipts & greetings)*: Enable 2-Step Verification on your Gmail account -> Google Account -> Security -> App Passwords -> Generate a 16-character App Password.
- **`FAST2SMS_API_KEY`** *(For real customer Mobile SMS greetings)*: Create an account at [fast2sms.com](https://www.fast2sms.com) -> Dev API -> copy Authorization key.

### 3. Start Spring Boot Backend (`http://localhost:8080`)
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.12.1"
.\mvnw.cmd spring-boot:run
```
Default seeded Owner/Admin login (change via `.env` `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD`):
- Email: `owner@aurevocafe.com`
- Password: `ChangeMe@Aurevo2026`

### 4. Start Next.js Frontend (`http://localhost:3000`)
```powershell
cd frontend
npm run dev
```

---

## Testing
```powershell
cd backend
.\mvnw.cmd test
```
```powershell
cd frontend
npm run build
```
