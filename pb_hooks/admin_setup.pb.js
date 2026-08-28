/// <reference path="../pb_data/types.d.ts" />

// POST /api/admin/setup — promotes the calling user to admin, but only if no admin exists yet
routerAdd(
  "POST",
  "/api/admin/setup",
  (e) => {
    try {
      const existing = $app.findRecordsByFilter("users", "isAdmin = true", "", 1, 0, {});
      if (existing.length > 0) {
        return e.json(403, { error: "An administrator is already configured." });
      }
      const auth = e.auth;
      auth.set("isAdmin", true);
      $app.save(auth);
      return e.json(200, { ok: true });
    } catch (err) {
      $app.logger().info("Admin setup error:", err);
      return e.json(500, { error: "Internal server error" });
    }
  },
  $apis.requireAuth()
);
