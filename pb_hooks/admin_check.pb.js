/// <reference path="../pb_data/types.d.ts" />

// GET /api/admin/check — returns the authenticated user's admin status from the database
routerAdd(
  "GET",
  "/api/admin/check",
  (e) => {
    try {
      const user = $app.findRecordById("users", e.auth.id);
      return e.json(200, { isAdmin: user.getBool("isAdmin") });
    } catch (err) {
      return e.json(200, { isAdmin: false });
    }
  },
  $apis.requireAuth()
);
