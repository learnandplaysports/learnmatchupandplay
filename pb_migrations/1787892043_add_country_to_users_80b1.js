migrate((app) => {
  const users = app.findCollectionByNameOrId("users")
  users.fields.add(new TextField({ name: "country", max: 100 }))
  app.save(users)
}, (app) => {
  const users = app.findCollectionByNameOrId("users")
  if (users.fields.getByName("country")) {
    users.fields.removeByName("country")
    app.save(users)
  }
})
