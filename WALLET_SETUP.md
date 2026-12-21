# SUNNET Wallet Setup

The wallet code is on the `firebase-vercel-foundation` branch. It is not live until this branch is deployed and the server credentials below are configured.

## Required Vercel environment variables

Add these to the SUNNET Vercel project. Use **Secret** for credentials and **Config** for the site URL. Apply them to Preview first while testing.

| Variable | Type | Value |
|---|---|---|
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Secret | Full service-account JSON for Firebase project `sunnet-6` |
| `SUNNET_ADMIN_UID` | Secret | Firebase Authentication UID of the SUNNET admin |
| `FLUTTERWAVE_SECRET_KEY` | Secret | Flutterwave secret key |
| `FLUTTERWAVE_WEBHOOK_SECRET` | Secret | The webhook secret hash configured in Flutterwave |
| `APP_URL` | Config | The exact HTTPS URL used for this deployment |

The existing `SUNNET_ADMIN_UID` variable was found in Vercel but its value is currently blank. The backend accepts that existing variable name.

Never put these values in a `VITE_` variable, source file, or Git commit. Do not send service-account JSON or payment keys in chat.

## Firebase

1. Use the Firebase project whose ID is `sunnet-6` (the project configured in `src/lib/firebase.ts`).
2. Enable Cloud Firestore if it is not already enabled.
3. Create a Firebase service account with access to Firestore, generate its JSON key, and save the complete JSON as `FIREBASE_SERVICE_ACCOUNT_JSON` in Vercel.
4. Set `SUNNET_ADMIN_UID` to the administrator's Firebase Authentication UID, not their email address.
5. Review and publish the repository's `firestore.rules` to the same Firebase project. Wallet collections are server-managed; browser clients are denied direct access.

## Flutterwave

1. Add the Flutterwave secret key to Vercel as `FLUTTERWAVE_SECRET_KEY`.
2. Choose a webhook secret hash in Flutterwave and set the exact same value in Vercel as `FLUTTERWAVE_WEBHOOK_SECRET`.
3. Configure the Flutterwave webhook URL as `https://YOUR-SUNNET-DOMAIN/api/webhooks/flutterwave` and enable the successful charge event.
4. Set `APP_URL` to the exact HTTPS site origin.

## Withdrawal processing

Withdrawals are manual bank transfers in this first version. The admin reviews the request, sends the bank transfer outside SUNNET, then enters the transfer reference and selects **Mark paid**. If rejected, the reserved amount is returned to the user's available balance.

## Current scope

- Unified NGN wallet and transaction history.
- Flutterwave deposits, credited only after server-side transaction verification.
- Withdrawal requests with atomic balance reservation.
- Admin-only review, rejection, and manual-paid confirmation.
- Firestore client rules deny direct wallet balance changes.

Ad-posting charges and seller-sale earnings must be connected to their respective posting and completed-order workflows before those activities can debit or credit the wallet. Those workflows are not present in this current frontend foundation yet.


## Server-side marketplace integration

Use `api/_lib/walletLedger.ts` from trusted Vercel API routes only:

- `debitWallet(db, entry)` atomically deducts an available balance and writes an idempotent ledger entry. Use it for a validated ad package or a buyer checkout.
- `creditWallet(db, entry)` atomically credits a wallet and writes an idempotent ledger entry. Use it only after a verified refund or completed seller order.
- Each call requires a unique, stable reference. Retrying the same user/reference/direction will not apply the balance change twice.
- Never expose a generic credit endpoint to the browser. The browser must not choose its own credit amount or claim that an order is completed.

The helpers are prepared, but they are not wired to ad creation or order completion yet. The current app has no functioning posting or checkout workflow to call them from. When those workflows are implemented, validate the listing/order and payment state first, then call the helper in the trusted server route.
