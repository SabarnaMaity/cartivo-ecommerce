# ShopNest — Super Admin Workflow (Gap Analysis)

## Status: NOT FOUND

ShopNest does **not** have a Super Admin role, nor does it have tiered admin permissions.

---

## Evidence from Actual Source Code

- [User.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/User.js#L7) defines only two roles: `'user'` and `'admin'`.
- [adminMiddleware.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/middleware/adminMiddleware.js) performs a single binary check: `req.user && req.user.role === 'admin'`.
- There are **zero** endpoints, models, controllers, or frontend views for:
  - Creating, promoting, demoting, or removing Admin accounts
  - Role-Based Access Control (RBAC) matrices or granular permissions
  - System-wide marketplace configuration or feature flags
  - Commission settings or platform fee configuration
  - Payment gateway configuration UI (managed strictly via `.env` / hardcoded dummy key)
  - Security policy settings or IP/session management
  - Audit logs of admin actions
  - Global/exportable marketplace reports

---

## Requested Workflow 6 (Checklist Comparison)

> *Super Admin → Manages admins → Controls platform configuration → Monitors the entire marketplace.*

| Step | Status |
| :--- | :--- |
| Super Admin login / separate dashboard | **Not Found** |
| Manage Admin accounts | **Not Found** |
| Control platform configuration | **Not Found** |
| Monitor marketplace / audit logs | **Not Found** |

> **Note:** In the current implementation, every `'admin'` account has identical full access to all `/api/auth/users`, `/api/products` write, `/api/orders` admin, and `/api/analytics` endpoints.
