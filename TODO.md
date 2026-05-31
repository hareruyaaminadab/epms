# TODO (blackboxai)

## Step 1: Add dashboard route + redirect after login
- [ ] Update `frontend/src/App.jsx` to add `/dashboard` route
- [ ] Change login success navigation from `/employees` to `/dashboard`
- [ ] Ensure navbar/menu routes remain protected with `RequireAuth`
- [ ] Make `/` render dashboard (or redirect)

## Step 2: Login/session reliability (only if still failing)
- [ ] If login still fails after dashboard redirect, adjust backend session/CORS settings in `backend/src/index.js`
- [ ] If still failing, add post-login `me()` check in frontend

