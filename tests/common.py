"""Shared by the browser checks."""
import json


def sign_in(page, name="Tester"):
    """Get past the start screen as this name."""
    page.wait_for_selector("#who-input")
    page.fill("#who-input", name)
    page.locator("#who-go").click()
    page.wait_for_selector("body:not(.is-gate) #main > *")


def state(page):
    """The saved progress of whoever is studying in this tab."""
    return json.loads(page.evaluate("localStorage.getItem('njdt.u.' + sessionStorage.getItem('njdt.who'))"))
