migrate((app) => {
  const users = app.findCollectionByNameOrId("users")

  // isAdmin field — hidden so it never leaks in API responses
  users.fields.add(new BoolField({ name: "isAdmin", hidden: true }))

  // Admins bypass all restrictions; normal rules remain for everyone else
  users.createRule = "(@request.auth.isAdmin = true) || (@request.body.subscriptionActive:isset = false && @request.body.status:isset = false)"
  users.updateRule = "(@request.auth.isAdmin = true) || (id = @request.auth.id && @request.body.subscriptionActive:isset = false && @request.body.role:isset = false && @request.body.stripeCustomerId:isset = false && @request.body.stripeSubscriptionId:isset = false && @request.body.isAdmin:isset = false && (@request.body.status:isset = false || @request.body.status = 'pending'))"
  users.deleteRule = "@request.auth.isAdmin = true"

  app.save(users)

  // Allow admins to create/update subscription plans
  const plans = app.findCollectionByNameOrId("subscription_plans")
  plans.createRule = "@request.auth.isAdmin = true"
  plans.updateRule = "@request.auth.isAdmin = true"
  plans.deleteRule = null
  app.save(plans)
}, (app) => {
  const users = app.findCollectionByNameOrId("users")
  if (users.fields.getByName("isAdmin")) users.fields.removeByName("isAdmin")
  users.createRule = "(@request.body.subscriptionActive:isset = false && @request.body.status:isset = false)"
  users.updateRule = "id = @request.auth.id && @request.body.subscriptionActive:isset = false && @request.body.role:isset = false && @request.body.stripeCustomerId:isset = false && @request.body.stripeSubscriptionId:isset = false && (@request.body.status:isset = false || @request.body.status = 'pending')"
  users.deleteRule = "id = @request.auth.id"
  app.save(users)

  const plans = app.findCollectionByNameOrId("subscription_plans")
  plans.createRule = null
  plans.updateRule = null
  app.save(plans)
})
