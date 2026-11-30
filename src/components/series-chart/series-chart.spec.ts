describe("SeriesChart", () => {
  beforeEach(() => {
    cy.visit("/components/series-chart")
  })

  it("keys each series and the estimate in its legend", () => {
    cy.get('[data-cy="line"] [data-slot="series-chart-legend"]', { timeout: 10000 })
      .should("contain.text", "Sales")
      .and("contain.text", "Previous period")
      .and("contain.text", "Estimate")
  })

  it("toggles a series from the legend", () => {
    cy.get('[data-cy="line"] button', { timeout: 10000 })
      .contains("Previous period")
      .as("previous")
      .should("have.attr", "aria-pressed", "true")
    cy.get("@previous").click().should("have.attr", "aria-pressed", "false")
    cy.get("@previous").click().should("have.attr", "aria-pressed", "true")
  })

  it("shows the still-filling period's value so far and its estimate in the tooltip", () => {
    // Unovis tracks the pointer across moves, so glide in as a person would rather than jump
    cy.get('[data-cy="line"] [data-vis-xy-container] > svg', { timeout: 10000 })
      .first()
      .then(($svg) => {
        const { width, height } = $svg[0].getBoundingClientRect()

        for (const share of [0.5, 0.8, 0.97]) {
          cy.wrap($svg).trigger("mousemove", width * share, height / 2, { force: true })
        }
      })

    cy.get('[data-cy="line"] [class*="tooltip"]', { timeout: 10000 })
      .should("contain.text", "30 Nov")
      .and("contain.text", "Sales (so far)")
      .and("contain.text", "Sales (estimate)")
  })

  it("gives a stacked chart's totals in the tooltip", () => {
    cy.get('[data-cy="stacked"]').scrollIntoView()

    // Unovis renders the crosshair on the next animation frame, so move in steps as a pointer would
    for (const share of [0.4, 0.7, 0.9]) {
      cy.get('[data-cy="stacked"] [data-vis-xy-container] > svg', { timeout: 10000 })
        .first()
        .trigger("mousemove", { force: true, position: "center" })
        .then(($svg) => {
          const { width, height } = $svg[0].getBoundingClientRect()
          cy.wrap($svg).trigger("mousemove", width * share, height * 0.6, { force: true })
        })
      cy.wait(100)
    }

    // the tooltip renders inside the chart, so the chart's own text carries it
    cy.get('[data-cy="stacked"]', { timeout: 10000 })
      .should("contain.text", "Total (so far)")
      .and("contain.text", "Total (estimate)")
  })

  it("draws a sparkline without axes or a legend", () => {
    cy.get('[data-cy="sparkline"] [data-vis-xy-container]', { timeout: 10000 }).should("exist")
    cy.get('[data-cy="sparkline"] [data-slot="series-chart-legend"]').should("not.exist")
    cy.get('[data-cy="sparkline"] .tick').should("not.exist")
  })

  it("needs no legend for a single complete series", () => {
    cy.get('[data-cy="complete"] [data-vis-xy-container]', { timeout: 10000 }).should("exist")
    cy.get('[data-cy="complete"] [data-slot="series-chart-legend"]').should("not.exist")
  })
})
