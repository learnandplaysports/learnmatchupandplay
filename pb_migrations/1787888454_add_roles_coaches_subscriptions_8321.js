migrate((app) => {
  const users = app.findCollectionByNameOrId("users")

  // ---- New user fields for roles / approval / coach profile / subscription ----
  users.fields.add(new SelectField({ name: "role", values: ["player", "coach"], maxSelect: 1 }))
  users.fields.add(new SelectField({ name: "status", values: ["pending", "approved", "rejected"], maxSelect: 1 }))
  users.fields.add(new RelationField({ name: "coach", collectionId: users.id, maxSelect: 1 }))
  users.fields.add(new TextField({ name: "headline", max: 120 }))
  users.fields.add(new TextField({ name: "credentials", max: 400 }))
  users.fields.add(new NumberField({ name: "rate", min: 0 }))
  users.fields.add(new BoolField({ name: "subscriptionActive" }))
  users.fields.add(new TextField({ name: "stripeCustomerId", max: 255, hidden: true }))
  users.fields.add(new TextField({ name: "stripeSubscriptionId", max: 255, hidden: true }))

  // Users can create accounts (signup) but cannot grant themselves a subscription or approval.
  users.createRule = "@request.body.subscriptionActive:isset = false && @request.body.status:isset = false"
  // Self-updates only; cannot flip subscription/role/stripe ids, and can only ever set status to 'pending'.
  users.updateRule = "id = @request.auth.id && @request.body.subscriptionActive:isset = false && @request.body.role:isset = false && @request.body.stripeCustomerId:isset = false && @request.body.stripeSubscriptionId:isset = false && (@request.body.status:isset = false || @request.body.status = 'pending')"

  app.save(users)

  // ---- Existing demo players become approved players ----
  const demoPlayers = ["maya@demo.court", "priya@demo.court", "elena@demo.court", "diego@demo.court", "sam@demo.court", "marcus@demo.court"]
  for (const email of demoPlayers) {
    try {
      const r = app.findAuthRecordByEmail("users", email)
      r.set("role", "player")
      r.set("status", "approved")
      app.save(r)
    } catch (err) { /* noop */ }
  }

  // ---- Subscription plans (coach membership) ----
  const plans = new Collection({
    type: "base",
    name: "subscription_plans",
    listRule: "",
    viewRule: "",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      { type: "text", name: "name", required: true, max: 100 },
      { type: "number", name: "amount", required: true, min: 1 },
      { type: "text", name: "currency", required: true, max: 10 },
      { type: "select", name: "interval", required: true, values: ["month", "year"], maxSelect: 1 },
      { type: "text", name: "description", max: 300 },
      { type: "bool", name: "active" },
    ],
  })
  app.save(plans)

  const plan = new Record(plans)
  plan.set("name", "Coach Pro")
  plan.set("amount", 29)
  plan.set("currency", "usd")
  plan.set("interval", "month")
  plan.set("description", "Full coaching membership \u2014 approve your students, get a professional profile, and be linked from every player you coach.")
  plan.set("active", true)
  app.save(plan)

  // ---- Seed two active demo coaches ----
  const coaches = [
    { email: "sofia@demo.court", name: "Sofia Marin", city: "Austin", headline: "USPTA Elite Performance Coach", credentials: "USPTA Elite Professional \u00b7 Former D1 player \u00b7 15 years coaching juniors and adults", rate: 65, bio: "I build confident, tactical players and love watching them find partners to keep the game alive. Lessons should be hard work and a lot of fun.", availability: ["Weekday mornings", "Weekday evenings", "Weekends"], photo: "/generated_e32a09b2.webp" },
    { email: "ray@demo.court", name: "Ray Okafor", city: "Austin", headline: "PTR Certified \u00b7 20 yrs on court", credentials: "PTR Certified Professional \u00b7 High-performance & cardio tennis \u00b7 Two decades of experience", rate: 55, bio: "Big serves, bigger fundamentals. I coach all levels and believe a good hitting partner is half the game.", availability: ["Weekday evenings", "Weekends"], photo: "/generated_eeebb496.webp" },
  ]
  for (const c of coaches) {
    const r = new Record(users)
    r.set("email", c.email)
    r.set("password", "playtennis123")
    r.set("verified", true)
    r.set("role", "coach")
    r.set("name", c.name)
    r.set("city", c.city)
    r.set("headline", c.headline)
    r.set("credentials", c.credentials)
    r.set("rate", c.rate)
    r.set("bio", c.bio)
    r.set("availability", c.availability)
    r.set("photo", c.photo)
    r.set("subscriptionActive", true)
    r.set("onboarded", true)
    app.save(r)
  }
}, (app) => {
  const emails = ["sofia@demo.court", "ray@demo.court"]
  for (const e of emails) {
    try { app.delete(app.findAuthRecordByEmail("users", e)) } catch (err) { /* noop */ }
  }

  try {
    const plans = app.findCollectionByNameOrId("subscription_plans")
    app.delete(plans)
  } catch (err) { /* noop */ }

  const users = app.findCollectionByNameOrId("users")
  for (const f of ["role", "status", "coach", "headline", "credentials", "rate", "subscriptionActive", "stripeCustomerId", "stripeSubscriptionId"]) {
    if (users.fields.getByName(f)) users.fields.removeByName(f)
  }
  users.updateRule = "id = @request.auth.id"
  users.createRule = ""
  app.save(users)
})
