const openFilter = (label: string) => {
  cy.get('[data-cy="filter-bar"] [data-slot="filter-menu-trigger"]').click()
  cy.contains('[data-slot="filter-menu"] button', label).click()
}

describe("DataTable", () => {
  beforeEach(() => {
    cy.viewport(1280, 900)
    cy.visit("/components/data-table")
  })

  it("renders the first page with the pinned columns marked", () => {
    cy.get('[data-cy="row"]').should("have.length", 10)
    cy.get('[data-cy="data-table"] thead').should("have.css", "position", "sticky")
    cy.get('[data-cy="row"]').first().find('td[data-pinned="left"]').should("exist")
    cy.get('[data-cy="row"]')
      .first()
      .find('td[data-pinned="right"]')
      .should("have.css", "position", "sticky")
  })

  it("sorts ascending first, then toggles to descending", () => {
    cy.get('[data-cy="sort-price"] button').click()
    cy.get('[data-cy="last-request"]').should("have.text", "sort=price")
    cy.get('[data-cy="sort-price"]').should("have.attr", "aria-sort", "ascending")
    cy.get('[data-cy="price"]').first().should("have.text", "$40")

    cy.get('[data-cy="sort-price"] button').click()
    cy.get('[data-cy="last-request"]').should("have.text", "sort=-price")
    cy.get('[data-cy="sort-price"]').should("have.attr", "aria-sort", "descending")
    cy.get('[data-cy="price"]').first().should("not.have.text", "$40")
  })

  it("applies a select filter and keeps the sort", () => {
    cy.get('[data-cy="sort-stock"] button').click()
    cy.get('[data-cy="last-request"]').should("have.text", "sort=stock")

    openFilter("Status")
    cy.contains('[role="dialog"] button', "Draft").click()

    cy.get('[data-cy="last-request"]').should("have.text", "sort=stock&filter[status]=draft")
    cy.get('[data-cy="row"]').should("have.length", 5)
    cy.get('[data-cy="filter-bar"] [data-slot="filter-chip"][data-state="active"]').should(
      "contain.text",
      "Draft",
    )
  })

  it("sends a range with an open lower bound", () => {
    openFilter("Stock")
    cy.get('[role="dialog"] input[placeholder="Max"]').type("0")
    cy.contains('[role="dialog"] button', "Apply").click()

    cy.get('[data-cy="last-request"]').should("have.text", "filter[stock]=,0")
    cy.get('[data-cy="filter-bar"] [data-slot="filter-chip"][data-state="active"]').should(
      "contain.text",
      "≤ 0",
    )
  })

  it("searches on enter and shows the empty state when nothing matches", () => {
    cy.get('[data-cy="filter-bar"] [data-slot="filter-search"] input').first().type("zzz{enter}")

    cy.get('[data-cy="last-request"]').should("have.text", "filter[search]=zzz")
    cy.get('[data-cy="empty"]').should("be.visible")
  })

  it("clears filters and sort together", () => {
    cy.get('[data-cy="sort-price"] button').click()
    openFilter("Status")
    cy.contains('[role="dialog"] button', "Active").click()
    cy.get('[data-cy="last-request"]').should("contain.text", "filter[status]=active")

    cy.contains('[data-cy="filter-bar"] button', "Clear all").click()

    cy.get('[data-cy="last-request"]').should("have.text", "(none)")
    cy.get('[data-cy="row"]').should("have.length", 10)
    cy.get('[data-cy="sort-price"]').should("have.attr", "aria-sort", "none")
  })

  it("pages through numbered pages and returns to the first page when a filter changes", () => {
    cy.contains('[data-cy="paginator"] button', "3").click()

    cy.get('[data-cy="last-request"]').should("have.text", "page=3")
    cy.get('[data-cy="paginator"]').should("contain.text", "Showing 21 to 24 of 24 results")
    cy.get('[data-cy="row"]').should("have.length", 4)

    cy.get('[data-cy="sort-price"] button').click()
    cy.get('[data-cy="last-request"]').should("have.text", "sort=price&page=3")

    openFilter("Status")
    cy.contains('[role="dialog"] button', "Active").click()

    cy.get('[data-cy="last-request"]').should("have.text", "sort=price&filter[status]=active")
  })

  it("pages with a cursor and drops the cursor when the sort changes", () => {
    cy.get('[data-cy="pagination-cursor"]').click()
    cy.get('[data-cy="paginator"]').should("not.contain.text", "results")

    cy.contains('[data-cy="paginator"] button', "Next").click()

    cy.get('[data-cy="last-request"]').should("have.text", `cursor=${btoa("10")}`)
    cy.get('[data-cy="row"]').first().should("contain.text", "11")

    cy.contains('[data-cy="paginator"] button', "Previous").click()
    cy.get('[data-cy="last-request"]').should("have.text", `cursor=${btoa("0")}`)

    cy.contains('[data-cy="paginator"] button', "Next").click()
    cy.get('[data-cy="sort-price"] button').click()

    cy.get('[data-cy="last-request"]').should("have.text", "sort=price")
  })

  it("reveals row actions from the ellipsis and runs the chosen one", () => {
    cy.get('[data-cy="row"]').first().find('button[aria-label="Actions"]').click()
    cy.get('[data-cy="row"]').first().find('[role="menu"]').should("be.visible")
    cy.get('[data-cy="row"]').first().contains('[role="menuitem"]', "Delete").click()

    cy.get('[data-cy="action-log"]').should("have.text", "Delete Oak desk 1")
    cy.get('[data-cy="row"]').first().find('[role="menu"]').should("not.be.visible")
  })

  it("toggles row actions closed when the ellipsis is clicked again", () => {
    const trigger = () => cy.get('[data-cy="row"]').first().find('button[aria-label="Actions"]')

    trigger().click()
    trigger().should("have.attr", "aria-expanded", "true")

    trigger().click()

    trigger().should("have.attr", "aria-expanded", "false")
    cy.get('[data-cy="row"]')
      .first()
      .find('[data-slot="data-table-row-actions"]')
      .should("have.attr", "data-state", "closed")
  })

  it("closes row actions when clicking elsewhere", () => {
    cy.get('[data-cy="row"]').first().find('button[aria-label="Actions"]').click()
    cy.get('[data-cy="row"]').first().find('[role="menu"]').should("be.visible")

    cy.get("body").click(0, 0)

    cy.get('[data-cy="row"]').first().find('[role="menu"]').should("not.be.visible")
  })

  it("blurs the header and pinned cells by default and makes them opaque without blur", () => {
    const pinnedCell = () => cy.get('[data-cy="row"]').first().find('td[data-pinned="right"]')
    const pinnedHead = () => cy.get('[data-cy="data-table"] thead th[data-pinned="left"]')

    pinnedHead()
      .invoke("css", "backdrop-filter")
      .then((small) => {
        expect(small).to.match(/^blur\(/)
        pinnedCell().should("have.css", "backdrop-filter", small)
        cy.get('[data-cy="data-table"] thead th:not([data-pinned])')
          .first()
          .should("have.css", "backdrop-filter", small)

        cy.get('[data-cy="blur-lg"]').click()
        pinnedHead()
          .invoke("css", "backdrop-filter")
          .should("match", /^blur\(/)
          .and("not.equal", small)
      })

    cy.get('[data-cy="blur-none"]').click()
    pinnedHead().should("have.css", "backdrop-filter", "none")
    pinnedCell().should("have.css", "backdrop-filter", "none")
    pinnedCell()
      .invoke("css", "background-color")
      .should("match", /^rgb\(/)
  })

  it("shows scroll fades only on the sides with more to scroll", () => {
    cy.viewport(700, 900)
    cy.get('[data-slot="data-table-fade-left"]').should("not.be.visible")
    cy.get('[data-slot="data-table-fade-right"]').should("be.visible")

    cy.get('[data-slot="data-table-scroller"]').scrollTo("right")

    cy.get('[data-slot="data-table-fade-left"]').should("be.visible")
    cy.get('[data-slot="data-table-fade-right"]').should("not.be.visible")
  })

  it("shadows pinned cells only while content is scrolled beneath them", () => {
    cy.viewport(1280, 900)
    cy.get('[data-slot="data-table-scroller"] table').invoke("css", "min-width", "2000px")
    const leftCell = () => cy.get('[data-cy="row"]').first().find('td[data-pinned="left"]')
    const rightCell = () => cy.get('[data-cy="row"]').first().find('td[data-pinned="right"]')

    leftCell().should("have.css", "box-shadow", "none")
    rightCell().should("not.have.css", "box-shadow", "none")

    cy.get('[data-slot="data-table-scroller"]').scrollTo("right")

    leftCell().should("not.have.css", "box-shadow", "none")
    rightCell().should("have.css", "box-shadow", "none")
  })

  it("hides and shows columns, remembers the choice and resets to the defaults", () => {
    const toggle = () => cy.get('[data-slot="data-table-column-toggle"]:visible').click()
    const head = (label: string) => cy.contains('[data-cy="data-table"] th', label)

    cy.get('[data-cy="head-sku"]').should("not.exist")

    toggle()
    cy.get('[role="menuitemcheckbox"]').should("not.contain.text", "Product")
    cy.contains('[role="menuitemcheckbox"]', "Category").click()
    cy.contains('[role="menuitemcheckbox"]', "SKU").click()
    cy.get("body").type("{esc}")

    head("Category").should("not.exist")
    cy.get('[data-cy="head-sku"]').should("exist")
    cy.get('[data-cy="data-table"] thead th').then((heads) => {
      cy.get('[data-cy="row"]').first().children().should("have.length", heads.length)
    })

    cy.reload()
    head("Category").should("not.exist")
    cy.get('[data-cy="head-sku"]').should("exist")

    toggle()
    cy.contains('[role="menuitem"]', "Reset to default").click()

    head("Category").should("exist")
    cy.get('[data-cy="head-sku"]').should("not.exist")
  })
})

describe("DataTable selection", () => {
  beforeEach(() => {
    cy.viewport(1280, 900)
    cy.visit("/components/data-table")
  })

  const rowCheckbox = (index: number) =>
    cy.get('[data-cy="row"]').eq(index).find('[data-slot="data-table-select-cell"] button')
  const headCheckbox = () => cy.get('[data-slot="data-table-select-head"] button')
  const bar = () => cy.get('[data-slot="data-table-bulk-actions"]')

  it("sits a left-pinned column beside the select column", () => {
    cy.get('[data-cy="row"]')
      .first()
      .find('td[data-pinned="left"]:not([data-slot="data-table-select-cell"])')
      .should("have.css", "left", "40px")
    cy.get(
      '[data-cy="data-table"] thead th[data-pinned="left"]:not([data-slot="data-table-select-head"])',
    ).should("have.css", "left", "40px")
  })

  it("shows the bulk bar only while rows are selected", () => {
    bar().should("not.exist")

    rowCheckbox(0).click()
    rowCheckbox(1).click()

    bar().should("contain.text", "2 selected")
    cy.get('[data-cy="row"]').eq(0).should("have.attr", "data-state", "selected")
    headCheckbox().should("have.attr", "data-state", "indeterminate")

    bar().find('button[aria-label="Clear selection"]').click()

    bar().should("not.exist")
    cy.get('[data-cy="row"]').eq(0).should("not.have.attr", "data-state")
  })

  it("runs primary and overflow actions against the selected rows", () => {
    rowCheckbox(0).click()
    rowCheckbox(2).click()

    bar().contains("button", "Archive").click()
    cy.get('[data-cy="action-log"]')
      .invoke("text")
      .should("match", /^Archive \d+,\d+$/)

    bar().contains("button", "Export CSV").should("not.exist")
    bar().find('[data-slot="data-table-bulk-more"]').click()
    cy.contains('[data-reka-menu-content] [role="menuitem"]', "Delete").click()

    cy.get('[data-cy="action-log"]')
      .invoke("text")
      .should("match", /^Delete \d+,\d+$/)
  })

  it("reaches the overflow actions from the keyboard on wide screens", () => {
    rowCheckbox(0).click()
    bar().find('[data-slot="data-table-bulk-more"]').click()

    cy.get("[data-reka-menu-content]").should("be.focused").type("{downarrow}")

    cy.focused().should("have.attr", "role", "menuitem").and("contain.text", "Export CSV")
  })

  it("selects every row on the page from the header or the bar", () => {
    headCheckbox().click()
    bar().should("contain.text", "10 selected")
    headCheckbox().should("have.attr", "data-state", "checked")

    headCheckbox().click()
    bar().should("not.exist")

    rowCheckbox(0).click()
    bar().contains("button", "Select all").click()
    bar().should("contain.text", "10 selected")
    bar().contains("button", "Select all").should("not.exist")
  })

  it("drops rows that leave the page from the selection", () => {
    headCheckbox().click()
    bar().should("contain.text", "10 selected")

    openFilter("Status")
    cy.contains('[role="dialog"] button', "Draft").click()

    cy.get('[data-cy="row"]').should("have.length", 5)
    bar().should("contain.text", "2 selected")
  })

  it("puts every action in the menu on small screens", () => {
    cy.viewport(390, 844)
    rowCheckbox(0).click()

    bar().contains("button", "Archive").should("not.be.visible")
    bar().find('[data-slot="data-table-bulk-more"]').should("be.visible").click()

    cy.contains('[data-reka-menu-content] [role="menuitem"]', "Mark as active").should("be.visible")
    cy.contains('[data-reka-menu-content] [role="menuitem"]', "Delete").should("be.visible")
  })
})
