# Supabase setup (about 10 minutes)

## 1. Create the project
1. Go to supabase.com, sign in, click **New project**. Pick a name, set a database password (save it) and a region close to Nigeria.
2. When it finishes, open **Project Settings -> API Keys**. Copy the **Project URL** and the **Publishable key** (starts with `sb_publishable_`).

## 2. Add the keys to the app (only one person, once)
Open `src/lib/supabase-config.ts`, paste the Project URL and the Publishable key between the quotes, then commit and push that file.
Everyone who pulls the code gets the connection automatically, with no `.env` file needed.
(The publishable key is designed to be public. Never paste the secret key or the database password.)

## 3. Create the tables
Supabase dashboard -> **SQL Editor -> New query**. Paste everything from `supabase/schema.sql` and click **Run**.
This creates profiles, addresses, suppliers, products and orders with security rules, plus 3 sample suppliers.

## 4. Make the OTP email show the code
The OTP screen needs the 6-digit code in the sign-up email.
Dashboard -> **Authentication -> Email Templates -> Confirm signup**. Change the body to include `{{ .Token }}`, for example:
```
<h2>Your AquaConnect code</h2>
<p>Enter this code in the app: <b>{{ .Token }}</b></p>
```
Keep **Authentication -> Sign In / Providers -> Email -> Confirm email** turned ON.
Note: Supabase's built-in email sender has a low hourly limit, which is fine for testing. For real users, set up a custom SMTP provider.

## 5. Install the new packages (once)
In the project folder:
```
npx expo install @supabase/supabase-js expo-sqlite
npx expo start -c
```
This changes `package.json` and `package-lock.json`: commit both files with the rest.

## What is wired up
| Screen | Supabase |
|---|---|
| Create Account | `auth.signUp` (name, phone, role saved in the `profiles` table) |
| Verify Your Account | `auth.verifyOtp` / `auth.resend` (code sent by email) |
| Log-in | `auth.signInWithPassword` (session stays after closing the app) |
| Address Manager | inserts into `addresses` |
| Suppliers / products / orders | `getSuppliers`, `getProducts`, `createOrder`, `getOrders` in `src/lib/api.ts` |

Your friend can call `api.createOrder(...)`, `api.getProducts(supplierId)` and `api.getOrders()` from his screens.
Google and Apple buttons are still not connected, since they need extra setup in Supabase.
