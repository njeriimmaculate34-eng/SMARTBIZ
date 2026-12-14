# SMARTBIZ — Business Management Web Application

SMARTBIZ is a classroom business-management web application built with React and Vite on the frontend, Django REST Framework on the backend, and SQLite for persistent records.

## Main features

- Product registration and product list
- Inventory view with stock status and low-stock threshold
- Customer registration and records
- Supplier registration and records
- Sales recording with server-side selling-price calculation and automatic stock deduction
- Expense recording and expense summaries
- Dashboard summaries and recent transactions
- Reports for sales, inventory and expenses
- Editable business profile and browser-local system preferences
- Safaricom Daraja M-Pesa STK Push sandbox integration, payment callback handling and payment-status lookup

## Technology stack

- React 19
- Vite 8
- Django 6.1
- Django REST Framework
- django-cors-headers
- SQLite

## Project structure

```text
SMARTBIZ/
  frontend/
    src/App.jsx
    src/App.css
    src/index.css
    src/main.jsx
    package.json
    package-lock.json
  backend/
    api/models.py
    api/serializers.py
    api/views.py
    api/urls.py
    api/migrations/
    smartbiz_backend/settings.py
    db.sqlite3
    manage.py
    requirements.txt
    .env.example
  docs/
  screenshots/
```

## Run on Windows

### 1. Start the Django backend

Open a PowerShell terminal and run:

```powershell
cd Desktop\SMARTBIZ\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py check
python manage.py runserver
```

Keep this terminal open. The API normally runs at `http://127.0.0.1:8000/`.

If the `venv` folder already exists and works, activate it instead of creating another one:

```powershell
.\venv\Scripts\Activate.ps1
```

### 2. Start the React frontend

Open a second PowerShell terminal:

```powershell
cd Desktop\SMARTBIZ\frontend
npm install
npm.cmd run dev
```

Open the exact local address printed by Vite, normally `http://localhost:5173/`.

## API endpoints

- `GET/POST /api/products/`
- `GET/POST /api/customers/`
- `GET/POST /api/suppliers/`
- `GET/POST /api/sales/`
- `GET/POST /api/expenses/`
- `POST /api/mpesa/stk-push/`
- `POST /api/mpesa/callback/`
- `GET /api/mpesa/status/<checkout_request_id>/`

## M-Pesa sandbox setup

The M-Pesa feature is configured for the Safaricom Daraja **Sandbox only**. It must not be used to collect real payments.

1. Have the lecturer or an appropriate adult supervisor assist with the Daraja Sandbox app credentials.
2. Copy `backend/.env.example` to `backend/.env`.
3. Put the sandbox Consumer Key, Consumer Secret and STK Passkey in `backend/.env` only. Do not put credentials in React code, screenshots, uploaded project source or chat messages.
4. Set `MPESA_CALLBACK_URL` to a public HTTPS URL that reaches this backend's `/api/mpesa/callback/` endpoint. A `localhost` address cannot receive Safaricom's callback.
5. Add the callback hostname to `DJANGO_ALLOWED_HOSTS` if it is not already included.
6. Restart Django after editing `.env`.
7. Test using sandbox data only.

An STK Push acknowledgement means Daraja accepted the request; it is **not proof that the payment succeeded**. The final state is updated after the callback is received. If credentials or a public HTTPS callback have not been configured, the STK Push endpoint will return a configuration error instead of pretending a payment was made.

Official developer portal: https://developer.safaricom.co.ke/

## Data and safety notes

- The included `backend/db.sqlite3` preserves the demo data from the uploaded project.
- Existing migrations `0001` through `0005` are retained. Migration `0006_mpesapayment.py` adds M-Pesa payment records.
- `.env` is intentionally not included. Only `.env.example` is included.
- This is a local classroom/demo project. The API currently allows unauthenticated access for demonstration. Before public deployment, add authentication, authorization, secure production settings, HTTPS, secret management, audit logging, backups and stronger callback verification.
- Do not switch the application to live-money M-Pesa processing as part of this classroom demonstration.
