migrate((app) => {
  // ---- Extend users collection with tennis profile fields ----
  const users = app.findCollectionByNameOrId("users")

  users.listRule = "@request.auth.id != ''"
  users.viewRule = "@request.auth.id != ''"
  users.createRule = ""
  users.updateRule = "id = @request.auth.id"
  users.deleteRule = "id = @request.auth.id"

  users.fields.add(new TextField({ name: "name", max: 80 }))
  users.fields.add(new SelectField({ name: "gender", values: ["woman", "man"], maxSelect: 1 }))
  users.fields.add(new DateField({ name: "birthdate" }))
  users.fields.add(new TextField({ name: "city", max: 80 }))
  users.fields.add(new TextField({ name: "bio", max: 500 }))
  users.fields.add(new SelectField({ name: "ntrp", values: ["2.0", "2.5", "3.0", "3.5", "4.0", "4.5", "5.0"], maxSelect: 1 }))
  users.fields.add(new SelectField({ name: "playStyle", values: ["Singles", "Doubles", "Casual rallies"], maxSelect: 3 }))
  users.fields.add(new SelectField({ name: "availability", values: ["Weekday mornings", "Weekday evenings", "Weekends"], maxSelect: 3 }))
  users.fields.add(new SelectField({ name: "goal", values: ["Just tennis", "Open to romance", "Both"], maxSelect: 1 }))
  users.fields.add(new FileField({ name: "avatar", maxSelect: 1, mimeTypes: ["image/jpeg", "image/png", "image/webp"] }))
  users.fields.add(new TextField({ name: "photo", max: 300 }))
  users.fields.add(new BoolField({ name: "onboarded" }))

  app.save(users)

  const usersId = users.id

  // ---- swipes collection ----
  const swipes = new Collection({
    type: "base",
    name: "swipes",
    listRule: "swiper = @request.auth.id || swiped = @request.auth.id",
    viewRule: "swiper = @request.auth.id || swiped = @request.auth.id",
    createRule: "@request.auth.id != '' && @request.body.swiper = @request.auth.id",
    updateRule: "swiper = @request.auth.id",
    deleteRule: "swiper = @request.auth.id",
    fields: [
      { type: "relation", name: "swiper", required: true, collectionId: usersId, maxSelect: 1, cascadeDelete: true },
      { type: "relation", name: "swiped", required: true, collectionId: usersId, maxSelect: 1, cascadeDelete: true },
      { type: "bool", name: "liked" },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })
  app.save(swipes)

  // ---- matches collection ----
  const matches = new Collection({
    type: "base",
    name: "matches",
    listRule: "userA = @request.auth.id || userB = @request.auth.id",
    viewRule: "userA = @request.auth.id || userB = @request.auth.id",
    createRule: "@request.auth.id != '' && (@request.body.userA = @request.auth.id || @request.body.userB = @request.auth.id)",
    updateRule: null,
    deleteRule: "userA = @request.auth.id || userB = @request.auth.id",
    fields: [
      { type: "relation", name: "userA", required: true, collectionId: usersId, maxSelect: 1, cascadeDelete: true },
      { type: "relation", name: "userB", required: true, collectionId: usersId, maxSelect: 1, cascadeDelete: true },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })
  app.save(matches)

  // ---- Seed demo players ----
  const demo = [
    { email: "maya@demo.court", name: "Maya", gender: "woman", birthdate: "1996-03-14 00:00:00.000Z", city: "Austin", ntrp: "3.5", bio: "Grew up on clay, love a long baseline rally. Looking for a steady hitting partner (and good post-match tacos).", playStyle: ["Singles", "Casual rallies"], availability: ["Weekday evenings", "Weekends"], goal: "Both", photo: "/generated_e205c9c4.webp" },
    { email: "priya@demo.court", name: "Priya", gender: "woman", birthdate: "1993-07-22 00:00:00.000Z", city: "Austin", ntrp: "4.0", bio: "Competitive but friendly. I'll push your forehand and buy the smoothies. Doubles on weekends is my happy place.", playStyle: ["Doubles", "Singles"], availability: ["Weekday mornings", "Weekends"], goal: "Both", photo: "/generated_f0016532.webp" },
    { email: "elena@demo.court", name: "Elena", gender: "woman", birthdate: "1990-11-02 00:00:00.000Z", city: "Round Rock", ntrp: "3.0", bio: "Returning to the game after a few years off. Patient rallies, big laughs, zero ego. Let's have fun out there.", playStyle: ["Casual rallies", "Doubles"], availability: ["Weekends"], goal: "Open to romance", photo: "/generated_2fc93172.webp" },
    { email: "diego@demo.court", name: "Diego", gender: "man", birthdate: "1992-01-19 00:00:00.000Z", city: "Austin", ntrp: "3.5", bio: "Lefty with a sneaky slice. I play three evenings a week and I'm always up for a friendly singles set.", playStyle: ["Singles", "Casual rallies"], availability: ["Weekday evenings", "Weekends"], goal: "Both", photo: "/generated_23a58f7b.webp" },
    { email: "sam@demo.court", name: "Sam", gender: "man", birthdate: "1989-09-30 00:00:00.000Z", city: "Austin", ntrp: "4.0", bio: "Early bird — 7am doubles before work is the dream. Big serve, bigger coffee habit. Let's rally.", playStyle: ["Doubles"], availability: ["Weekday mornings", "Weekends"], goal: "Both", photo: "/generated_71cc763e.webp" },
    { email: "marcus@demo.court", name: "Marcus", gender: "man", birthdate: "1995-06-08 00:00:00.000Z", city: "Cedar Park", ntrp: "3.0", bio: "More about the vibes than the score. Casual hits, playlists on, and maybe dinner after if we click.", playStyle: ["Casual rallies", "Doubles"], availability: ["Weekday evenings"], goal: "Both", photo: "/generated_29984f1b.webp" },
  ]

  for (const d of demo) {
    const r = new Record(users)
    r.set("email", d.email)
    r.set("password", "playtennis123")
    r.set("verified", true)
    r.set("name", d.name)
    r.set("gender", d.gender)
    r.set("birthdate", d.birthdate)
    r.set("city", d.city)
    r.set("ntrp", d.ntrp)
    r.set("bio", d.bio)
    r.set("playStyle", d.playStyle)
    r.set("availability", d.availability)
    r.set("goal", d.goal)
    r.set("photo", d.photo)
    r.set("onboarded", true)
    app.save(r)
  }
}, (app) => {
  const matches = app.findCollectionByNameOrId("matches")
  app.delete(matches)
  const swipes = app.findCollectionByNameOrId("swipes")
  app.delete(swipes)

  const emails = ["maya@demo.court", "priya@demo.court", "elena@demo.court", "diego@demo.court", "sam@demo.court", "marcus@demo.court"]
  for (const e of emails) {
    try { app.delete(app.findAuthRecordByEmail("users", e)) } catch (err) { /* noop */ }
  }

  const users = app.findCollectionByNameOrId("users")
  for (const f of ["name", "gender", "birthdate", "city", "bio", "ntrp", "playStyle", "availability", "goal", "avatar", "photo", "onboarded"]) {
    const field = users.fields.getByName(f)
    if (field) users.fields.removeByName(f)
  }
  app.save(users)
})
