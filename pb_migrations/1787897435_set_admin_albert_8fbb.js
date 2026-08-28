migrate((app) => {
  try {
    const user = app.findAuthRecordByEmail("users", "albert@laps.com.sg")
    user.set("isAdmin", true)
    app.save(user)
    app.logger().info("Admin granted to albert@laps.com.sg")
  } catch (err) {
    app.logger().error("Could not find albert@laps.com.sg — account may not exist yet", err)
  }
}, (app) => {
  try {
    const user = app.findAuthRecordByEmail("users", "albert@laps.com.sg")
    user.set("isAdmin", false)
    app.save(user)
  } catch (err) { /* noop */ }
})
