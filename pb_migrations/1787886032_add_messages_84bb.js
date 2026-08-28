migrate((app) => {
  const usersId = app.findCollectionByNameOrId("users").id
  const matchesId = app.findCollectionByNameOrId("matches").id

  const messages = new Collection({
    type: "base",
    name: "messages",
    listRule: "match.userA = @request.auth.id || match.userB = @request.auth.id",
    viewRule: "match.userA = @request.auth.id || match.userB = @request.auth.id",
    createRule: "@request.auth.id != '' && @request.body.sender = @request.auth.id && (match.userA = @request.auth.id || match.userB = @request.auth.id)",
    updateRule: null,
    deleteRule: "sender = @request.auth.id",
    fields: [
      { type: "relation", name: "match", required: true, collectionId: matchesId, maxSelect: 1, cascadeDelete: true },
      { type: "relation", name: "sender", required: true, collectionId: usersId, maxSelect: 1, cascadeDelete: true },
      { type: "text", name: "text", required: true, max: 1000 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })
  app.save(messages)
}, (app) => {
  const messages = app.findCollectionByNameOrId("messages")
  app.delete(messages)
})
