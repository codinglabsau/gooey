const openFilter = (label: string) => {
  cy.get('[data-cy="filter-bar"] [data-slot="filter-menu-trigger"]').click()
  cy.contains('[data-slot="filter-menu"] button', label).click()
}

describe("FilterBar", () => {
  beforeEach(() => {
    cy.viewport(1280, 900)
    cy.visit("/components/filter-bar")
  })

  it("applies a select option and clears it from the chip", () => {
    cy.contains('[data-cy="filter-bar"] button', "Status").click()
    cy.contains('[role="dialog"] button', "Open").click()

    cy.get('[data-cy="filters-value"]').should("have.text", '{"status":"open"}')

    cy.get('[data-cy="filter-bar"] button[aria-label="Clear Status"]').click()

    cy.get('[data-cy="filters-value"]').should("have.text", "{}")
  })

  it("keeps unpinned filters in the menu until they have a value", () => {
    cy.get('[data-cy="filter-bar"] [data-slot="filter-chip"]:visible')
      .should("have.length", 1)
      .and("contain.text", "Status")

    openFilter("Price")
    cy.get('[role="dialog"] input[placeholder="Min"]').type("10")
    cy.contains('[role="dialog"] button', "Apply").click()

    cy.get('[data-cy="filter-bar"] [data-slot="filter-chip"][data-state="active"]').should(
      "contain.text",
      "Price",
    )

    cy.get('[data-cy="filter-bar"] button[aria-label="Clear Price"]').click()

    cy.get('[data-cy="filter-bar"] [data-slot="filter-chip"]:visible').should("have.length", 1)
  })

  it("applies a date range", () => {
    openFilter("Created")
    cy.get('[role="dialog"] input[type="date"]').first().type("2026-01-01")
    cy.get('[role="dialog"] input[type="date"]').last().type("2026-01-31")
    cy.contains('[role="dialog"] button', "Apply").click()

    cy.get('[data-cy="filters-value"]').should(
      "have.text",
      '{"created":{"from":"2026-01-01","to":"2026-01-31"}}',
    )
  })

  it("drops the blank end of a range", () => {
    openFilter("Price")
    cy.get('[role="dialog"] input[placeholder="Min"]').type("10")
    cy.contains('[role="dialog"] button', "Apply").click()

    cy.get('[data-cy="filters-value"]').should("have.text", '{"price":{"from":"10"}}')
    cy.get('[data-cy="filter-bar"] [data-state="active"]').should("contain.text", "≥ 10")
  })

  it("renders a custom filter through its slot", () => {
    openFilter("Tag")
    cy.get('[data-cy="tag-input"]').first().type("sale")
    cy.get('[data-cy="tag-apply"]').first().click()

    cy.get('[data-cy="filters-value"]').should("have.text", '{"tag":"sale"}')
    cy.get('[data-cy="filter-bar"] [data-state="active"]').should("contain.text", "#sale")
  })

  it("updates the search only on submit, and immediately when emptied", () => {
    cy.get('[data-cy="filter-bar"] [data-slot="filter-search"] input').first().type("chair")
    cy.get('[data-cy="search-value"]').should("have.text", '""')

    cy.get('[data-cy="filter-bar"] [data-slot="filter-search"] input').first().type("{enter}")
    cy.get('[data-cy="search-value"]').should("have.text", '"chair"')

    cy.get('[data-cy="filter-bar"] [data-slot="filter-search"] input').first().clear()
    cy.get('[data-cy="search-value"]').should("have.text", '""')
  })

  it("clears every filter but keeps the search, then emits clear", () => {
    cy.contains('[data-cy="filter-bar"] button', "Status").click()
    cy.contains('[role="dialog"] button', "Closed").click()
    cy.get('[data-cy="filter-bar"] [data-slot="filter-search"] input').first().type("lamp{enter}")

    cy.contains('[data-cy="filter-bar"] button', "Clear all").click()

    cy.get('[data-cy="filters-value"]').should("have.text", "{}")
    cy.get('[data-cy="search-value"]').should("have.text", '"lamp"')
    cy.get('[data-cy="cleared"]').should("have.text", "1")
  })

  it("moves every filter into the menu on small screens", () => {
    cy.viewport(390, 844)
    cy.get('[data-cy="filter-bar"] [data-slot="filter-chip"]').should("not.be.visible")

    openFilter("Status")
    cy.contains('[role="dialog"] button', "Open").click()

    cy.get('[data-cy="filters-value"]').should("have.text", '{"status":"open"}')
    cy.get('[data-cy="filter-bar"] [data-slot="filter-menu-count"]').should("have.text", "1")

    cy.get('[data-cy="filter-bar"] [data-slot="filter-menu-trigger"]').click()
    cy.contains('[data-slot="filter-menu"] button', "Clear all").click()

    cy.get('[data-cy="filters-value"]').should("have.text", "{}")
  })

  it("clears one select filter from the menu on small screens", () => {
    cy.viewport(390, 844)
    openFilter("Status")
    cy.contains('[role="dialog"] button', "Open").click()
    openFilter("Price")
    cy.get('[role="dialog"] input[placeholder="Min"]').type("10")
    cy.contains('[role="dialog"] button', "Apply").click()

    openFilter("Status")
    cy.contains('[role="dialog"] button', "All").click()

    cy.get('[data-cy="filters-value"]').should("have.text", '{"price":{"from":"10"}}')
  })

  it("keeps the count badge and clear all for the chips on wide screens", () => {
    openFilter("Price")
    cy.get('[role="dialog"] input[placeholder="Min"]').type("10")
    cy.contains('[role="dialog"] button', "Apply").click()

    cy.get('[data-cy="filter-bar"] [data-slot="filter-menu-count"]').should("not.be.visible")

    cy.get('[data-cy="filter-bar"] [data-slot="filter-menu-trigger"]').click()
    cy.contains('[data-slot="filter-menu"] button', "Status").should("not.be.visible")
    cy.contains('[data-slot="filter-menu"] button', "Clear all").should("not.be.visible")
  })

  it("lists every filter in the menu when the layout has no chips", () => {
    cy.get('[data-cy="custom-filter-bar"] [data-slot="filter-menu-trigger"]').click()
    cy.contains('[data-slot="filter-menu"] button', "Status").click()
    cy.contains('[role="dialog"] button', "Closed").click()

    cy.get('[data-cy="custom-filters-value"]').should("have.text", '{"status":"closed"}')
    cy.get('[data-cy="custom-filter-bar"] [data-slot="filter-chip"]').should("not.exist")
    cy.get('[data-cy="custom-filter-bar"] [data-slot="filter-menu-count"]')
      .should("be.visible")
      .and("have.text", "1")
  })

  it("works as a standalone chip", () => {
    cy.get('[data-cy="chip"] [data-slot="filter-chip"]')
      .should("have.attr", "data-state", "inactive")
      .click()
    cy.get('[data-cy="chip-option"]').click()

    cy.get('[data-cy="chip"] [data-slot="filter-chip"]')
      .should("have.attr", "data-state", "active")
      .and("contain.text", "Me")
  })
})
