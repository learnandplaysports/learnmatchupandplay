migrate((app) => {
	let settings = app.settings()
	settings.meta.appName = "Coderick AI"
	settings.meta.appURL = "https://vc913217166784.coderick.net"
	settings.meta.senderAddress = "admin@vc913217166784.coderick.net"

	settings.smtp.enabled = true
	settings.smtp.host = "localhost"
	settings.smtp.port = 465
	settings.smtp.username = "admin@vc913217166784.coderick.net"
	settings.smtp.password = "6997aa7ec37a0b5cd36e893fb2ab2301"
	settings.smtp.tls = true

	app.save(settings)
})
