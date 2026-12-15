/**
 * Guards the soft Badge variants.
 *
 * `success-soft`, `destructive-soft` and `warning-soft` are Gooey additions to
 * the shadcn-vue Badge. Re-adding the component from upstream with
 * `--overwrite` drops them, and the badges fall back to a transparent
 * background with the plain foreground colour, so these fail.
 */
describe("badge soft variants", () => {
  const variants = ["success-soft", "destructive-soft", "warning-soft"]

  const visit = (dark: boolean) => {
    cy.visit("/components/badge")

    cy.document().then((doc) => {
      doc.documentElement.classList.toggle("dark", dark)
      doc.body.classList.remove("dark")
    })
  }

  ;[false, true].forEach((dark) => {
    const theme = dark ? "dark" : "light"
    const foreground = dark ? "rgb(248, 250, 252)" : "rgb(2, 8, 23)"

    variants.forEach((variant) => {
      it(`tints ${variant} in the ${theme} theme`, () => {
        visit(dark)

        cy.get(`[data-cy="badge-${variant}"]`, { timeout: 60000 })
          .should("not.have.css", "background-color", "rgba(0, 0, 0, 0)")
          .and("not.have.css", "color", foreground)
      })
    })
  })
})
