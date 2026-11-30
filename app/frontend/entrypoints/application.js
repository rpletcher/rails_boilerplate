import "@hotwired/turbo-rails"
import { Application } from "@hotwired/stimulus"
import "../stylesheets/application.css"

const application = Application.start()
application.debug = false
window.Stimulus = application

// Auto-register every app/frontend/controllers/**/*_controller.js
// e.g. controllers/hello_controller.js  -> data-controller="hello"
//      controllers/admin/user_controller.js -> data-controller="admin--user"
const controllers = import.meta.glob("../controllers/**/*_controller.js", { eager: true })
for (const path in controllers) {
  const name = path
    .replace("../controllers/", "")
    .replace(/_controller\.js$/, "")
    .replace(/\//g, "--")
    .replace(/_/g, "-")
  application.register(name, controllers[path].default)
}
