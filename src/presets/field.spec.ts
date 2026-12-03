/**
 * Guards the `--field` background on form fields.
 *
 * shadcn-vue ships these fields with `bg-transparent`, which disappears into a
 * tinted page background. Gooey swaps in `bg-field`, so re-adding a component
 * from upstream with `--overwrite` must keep that class, or these fail.
 */
describe("slate field background", () => {
  const fields: Array<[page: string, selector: string]> = [
    ["/components/input", 'input[data-slot="input"]'],
    ["/components/textarea", "textarea"],
    ["/components/select", 'button[role="combobox"]'],
    ["/components/number", 'input[role="spinbutton"]'],
    ["/components/price", 'input[role="spinbutton"]'],
    ["/components/date-picker", 'button[aria-haspopup="dialog"]'],
  ]

  const visit = (page: string, dark: boolean) => {
    cy.visit(page)

    cy.document().then((doc) => {
      doc.documentElement.classList.toggle("dark", dark)
      doc.body.classList.remove("dark")
    })
  }

  fields.forEach(([page, selector]) => {
    it(`fills ${page} fields with the light field colour`, () => {
      visit(page, false)

      cy.get(selector).first().should("have.css", "background-color", "rgb(255, 255, 255)")
    })

    it(`fills ${page} fields with the dark field colour`, () => {
      visit(page, true)

      cy.get(selector).first().should("have.css", "background-color", "rgb(10, 18, 34)")
    })
  })

  it("left-aligns Number and Price, which have no stepper buttons", () => {
    visit("/components/number", false)

    cy.get('input[role="spinbutton"]')
      .first()
      .should("have.css", "text-align", "start")
      .and("have.css", "padding-left", "12px")
  })
})
