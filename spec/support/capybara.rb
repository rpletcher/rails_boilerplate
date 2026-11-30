require "capybara/rspec"

RSpec.configure do |config|
  # Fast, JS-less system specs by default
  config.before(:each, type: :system) do
    driven_by :rack_test
  end

  # Tag a spec with `js: true` to run it in headless Chrome
  config.before(:each, type: :system, js: true) do
    driven_by :selenium, using: :headless_chrome, screen_size: [ 1400, 1000 ]
  end
end
