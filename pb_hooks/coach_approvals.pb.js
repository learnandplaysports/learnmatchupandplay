/// <reference path="../pb_data/types.d.ts" />

// POST /api/coach/decide - a subscribed coach approves or rejects one of their students
routerAdd(
  "POST",
  "/api/coach/decide",
  (e) => {
    try {
      const info = e.requestInfo();
      const studentId = "" + (info.body.studentId || "");
      const decision = "" + (info.body.decision || "");

      if (!studentId || (decision !== "approved" && decision !== "rejected")) {
        return e.json(400, { error: "studentId and a valid decision are required" });
      }

      const coach = e.auth;
      if (!coach || coach.getString("role") !== "coach") {
        return e.json(403, { error: "Only coaches can review students" });
      }
      if (!coach.getBool("subscriptionActive")) {
        return e.json(402, { error: "An active coaching subscription is required" });
      }

      let student;
      try {
        student = $app.findRecordById("users", studentId);
      } catch (err) {
        return e.json(404, { error: "Student not found" });
      }

      if (student.getString("coach") !== coach.id) {
        return e.json(403, { error: "This player did not select you as their coach" });
      }

      student.set("status", decision);
      $app.save(student);

      return e.json(200, { id: student.id, status: decision });
    } catch (err) {
      $app.logger().info("Coach decide error:", err);
      return e.json(500, { error: "Internal server error" });
    }
  },
  $apis.requireAuth()
);
