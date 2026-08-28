migrate((app) => {
  const users = app.findCollectionByNameOrId("users")
  users.fields.add(new SelectField({
    name: "matchPreference",
    values: ["opposite", "same", "any"],
    maxSelect: 1,
  }))
  app.save(users)

  // Default all existing players to "opposite"
  const existing = app.findRecordsByFilter("users", "role = 'player'", "", 0, 0, {})
  for (const r of existing) {
    r.set("matchPreference", "opposite")
    app.save(r)
  }
}, (app) => {
  const users = app.findCollectionByNameOrId("users")
  if (users.fields.getByName("matchPreference")) {
    users.fields.removeByName("matchPreference")
    app.save(users)
  }
})
