# SMARTBIZ — Lecturer Requirements Map

| Requirement | Where it is implemented | Evidence to capture during demonstration |
|---|---|---|
| React frontend | `frontend/src/App.jsx` | Dashboard and module navigation |
| Django backend | `backend/smartbiz_backend/` and `backend/api/` | Django runserver and API pages |
| Database | `backend/db.sqlite3`, Django models and migrations | Product/customer/supplier/sale/expense records persist after refresh |
| API integration | React `fetch` calls to `/api/.../` endpoints | Create a record in React and verify it in the Django API |
| Product and inventory management | Products and Inventory pages | Product table and changing stock |
| Sales processing | `SaleListCreateAPIView` | Record a sale and show automatic stock deduction |
| Expenses | `ExpenseListCreateAPIView` and React Expenses page | Create an expense and show it after refresh |
| M-Pesa integration | Daraja Sandbox STK Push, callback and status endpoints | Sandbox STK request and callback/status result, only after sandbox configuration |
| User interface | `App.jsx`, `App.css`, `index.css` | Dashboard and each module page |

The M-Pesa feature is a sandbox integration. A live transaction was not executed as part of package preparation because it requires the user's own Daraja credentials and a publicly reachable HTTPS callback URL.
