(() => {
  "use strict";

  const STORAGE_KEY = "bistroflow_rms_v1";
  const TAX_RATE = 0.08;

  const ROLE_CONFIG = {
    owner: {
      label: "👑 Owner",
      hint: "Full access to all operations, menu & data tables",
      defaultView: "dashboard",
      allowedViews: ["dashboard", "tables", "kitchen", "bills", "delivery", "menu", "database"],
    },
    waiter: {
      label: "🧑‍🍳 Waiter",
      hint: "Take table & delivery orders, check kitchen ready status",
      defaultView: "tables",
      allowedViews: ["dashboard", "tables", "delivery", "kitchen", "menu"],
    },
    kitchen: {
      label: "🔥 Kitchen",
      hint: "View incoming tickets, start prep & mark dishes ready",
      defaultView: "kitchen",
      allowedViews: ["kitchen", "dashboard"],
    },
    cashier: {
      label: "💳 Cashier",
      hint: "Manage bills, apply discounts, collect payments & print receipts",
      defaultView: "bills",
      allowedViews: ["bills", "delivery", "dashboard", "menu"],
    },
  };

  const VIEW_META = {
    dashboard: {
      title: "Dashboard",
      subtitle: "Live overview of tables, kitchen, deliveries, and revenue",
    },
    tables: {
      title: "Table Orders",
      subtitle: "Interactive floor plan and dine-in order builder",
    },
    kitchen: {
      title: "Kitchen Screen (KDS)",
      subtitle: "Live preparation queue for dine-in and delivery tickets",
    },
    bills: {
      title: "Bills & Cashier",
      subtitle: "Itemized receipts, discounts, and payment settlement",
    },
    delivery: {
      title: "Delivery Orders",
      subtitle: "Create and track customer delivery orders",
    },
    menu: {
      title: "Menu",
      subtitle: "Browse dishes, prices, and availability",
    },
    database: {
      title: "Data Tables",
      subtitle: "Inspect live menu_items, tables, orders, and order_items",
    },
  };

  // ---------- Seed Data ----------
  function createSeedData() {
    const now = Date.now();
    const minsAgo = (m) => new Date(now - m * 60000).toISOString();

    const menu_items = [
      { id: 1, name: "Crispy Calamari", category: "Starters", price: 11.50, available: true, prepTimeMins: 10, description: "Lightly battered squid rings with lemon garlic aioli." },
      { id: 2, name: "Bruschetta Trio", category: "Starters", price: 9.00, available: true, prepTimeMins: 8, description: "Toasted sourdough topped with tomato, basil, and balsamic glaze." },
      { id: 3, name: "Loaded Nachos", category: "Starters", price: 12.00, available: true, prepTimeMins: 10, description: "Tortilla chips, melted cheddar, jalapeños, salsa & sour cream." },
      { id: 4, name: "Margherita Woodfire Pizza", category: "Mains", price: 15.50, available: true, prepTimeMins: 16, description: "San Marzano tomato sauce, fresh mozzarella & sweet basil." },
      { id: 5, name: "Truffle Mushroom Pasta", category: "Mains", price: 17.50, available: true, prepTimeMins: 15, description: "Creamy fettuccine with roasted cremini mushrooms & parmesan." },
      { id: 6, name: "Butter Chicken Bowl", category: "Mains", price: 16.50, available: true, prepTimeMins: 18, description: "Slow-simmered spiced tomato gravy with basmati rice & naan." },
      { id: 7, name: "Classic Smash Burger", category: "Grill & BBQ", price: 14.50, available: true, prepTimeMins: 14, description: "Double beef patty, aged cheddar, caramelized onions & fries." },
      { id: 8, name: "Herb Grilled Salmon", category: "Grill & BBQ", price: 22.00, available: true, prepTimeMins: 20, description: "Atlantic salmon fillet with asparagus and lemon butter sauce." },
      { id: 9, name: "BBQ Chicken Platter", category: "Grill & BBQ", price: 18.50, available: true, prepTimeMins: 22, description: "Char-grilled half chicken glazed in smoky house BBQ." },
      { id: 10, name: "Garlic Parmesan Fries", category: "Sides", price: 6.50, available: true, prepTimeMins: 7, description: "Crispy shoestring fries tossed in roasted garlic & herbs." },
      { id: 11, name: "Caesar Side Salad", category: "Sides", price: 7.00, available: true, prepTimeMins: 6, description: "Crisp romaine, shaved parmesan, croutons & house dressing." },
      { id: 12, name: "Fresh Mint Lemonade", category: "Drinks", price: 4.50, available: true, prepTimeMins: 3, description: "Chilled hand-pressed lemon juice with crushed garden mint." },
      { id: 13, name: "Iced Caramel Latte", category: "Drinks", price: 5.25, available: true, prepTimeMins: 4, description: "Double espresso over cold milk and salted caramel." },
      { id: 14, name: "Warm Chocolate Lava Cake", category: "Desserts", price: 8.50, available: true, prepTimeMins: 12, description: "Molten dark chocolate cake served with vanilla bean gelato." },
    ];

    const tables = [
      { id: 1, number: 1, name: "Table 1", capacity: 2, status: "available", currentOrderId: null },
      { id: 2, number: 2, name: "Table 2", capacity: 4, status: "occupied", currentOrderId: 101 },
      { id: 3, number: 3, name: "Table 3", capacity: 4, status: "available", currentOrderId: null },
      { id: 4, number: 4, name: "Table 4", capacity: 6, status: "available", currentOrderId: null },
      { id: 5, number: 5, name: "Table 5", capacity: 4, status: "bill_requested", currentOrderId: 102 },
      { id: 6, number: 6, name: "Table 6", capacity: 2, status: "available", currentOrderId: null },
      { id: 7, number: 7, name: "Table 7", capacity: 8, status: "occupied", currentOrderId: 104 },
      { id: 8, number: 8, name: "Table 8", capacity: 4, status: "available", currentOrderId: null },
      { id: 9, number: 9, name: "Patio 1", capacity: 4, status: "available", currentOrderId: null },
      { id: 10, number: 10, name: "Patio 2", capacity: 6, status: "available", currentOrderId: null },
    ];

    const orders = [
      {
        id: 101,
        orderNumber: "ORD-101",
        type: "dine_in",
        tableId: 2,
        tableName: "Table 2",
        customerName: "Dine-in Guest",
        customerPhone: "",
        deliveryAddress: "",
        status: "preparing",
        createdAt: minsAgo(14),
        updatedAt: minsAgo(9),
        subtotal: 38.50,
        tax: 3.08,
        discount: 0,
        total: 41.58,
        paymentStatus: "unpaid",
        paymentMethod: null,
      },
      {
        id: 102,
        orderNumber: "ORD-102",
        type: "dine_in",
        tableId: 5,
        tableName: "Table 5",
        customerName: "Dine-in Guest",
        customerPhone: "",
        deliveryAddress: "",
        status: "served",
        createdAt: minsAgo(42),
        updatedAt: minsAgo(6),
        subtotal: 46.50,
        tax: 3.72,
        discount: 0,
        total: 50.22,
        paymentStatus: "unpaid",
        paymentMethod: null,
      },
      {
        id: 103,
        orderNumber: "ORD-103",
        type: "delivery",
        tableId: null,
        tableName: "Delivery",
        customerName: "Maya Lin",
        customerPhone: "555-0192",
        deliveryAddress: "742 Oakridge Ave, Apt 4B",
        status: "pending",
        createdAt: minsAgo(5),
        updatedAt: minsAgo(5),
        subtotal: 34.00,
        tax: 2.72,
        discount: 0,
        total: 36.72,
        paymentStatus: "unpaid",
        paymentMethod: null,
      },
      {
        id: 104,
        orderNumber: "ORD-104",
        type: "dine_in",
        tableId: 7,
        tableName: "Table 7",
        customerName: "Dine-in Guest",
        customerPhone: "",
        deliveryAddress: "",
        status: "ready",
        createdAt: minsAgo(19),
        updatedAt: minsAgo(2),
        subtotal: 49.00,
        tax: 3.92,
        discount: 0,
        total: 52.92,
        paymentStatus: "unpaid",
        paymentMethod: null,
      },
      {
        id: 99,
        orderNumber: "ORD-099",
        type: "dine_in",
        tableId: 1,
        tableName: "Table 1",
        customerName: "Dine-in Guest",
        customerPhone: "",
        deliveryAddress: "",
        status: "paid",
        createdAt: minsAgo(130),
        updatedAt: minsAgo(90),
        subtotal: 52.00,
        tax: 4.16,
        discount: 0,
        total: 56.16,
        paymentStatus: "paid",
        paymentMethod: "Card",
      },
      {
        id: 100,
        orderNumber: "ORD-100",
        type: "delivery",
        tableId: null,
        tableName: "Delivery",
        customerName: "Daniel Brooks",
        customerPhone: "555-0133",
        deliveryAddress: "19 Maple Street",
        status: "paid",
        createdAt: minsAgo(85),
        updatedAt: minsAgo(55),
        subtotal: 31.00,
        tax: 2.48,
        discount: 2.00,
        total: 31.48,
        paymentStatus: "paid",
        paymentMethod: "Online",
      },
    ];

    const order_items = [
      { id: 1, orderId: 101, menuItemId: 1, name: "Crispy Calamari", unitPrice: 11.50, quantity: 1, notes: "Extra lemon", status: "preparing" },
      { id: 2, orderId: 101, menuItemId: 5, name: "Truffle Mushroom Pasta", unitPrice: 17.50, quantity: 1, notes: "", status: "preparing" },
      { id: 3, orderId: 101, menuItemId: 12, name: "Fresh Mint Lemonade", unitPrice: 4.50, quantity: 2, notes: "Less ice", status: "ready" },

      { id: 4, orderId: 102, menuItemId: 8, name: "Herb Grilled Salmon", unitPrice: 22.00, quantity: 1, notes: "", status: "ready" },
      { id: 5, orderId: 102, menuItemId: 7, name: "Classic Smash Burger", unitPrice: 14.50, quantity: 1, notes: "Well done", status: "ready" },
      { id: 6, orderId: 102, menuItemId: 14, name: "Warm Chocolate Lava Cake", unitPrice: 8.50, quantity: 1, notes: "", status: "ready" },
      { id: 7, orderId: 102, menuItemId: 12, name: "Fresh Mint Lemonade", unitPrice: 4.50, quantity: 1, notes: "", status: "ready" }, // wait: sum check below

      { id: 8, orderId: 103, menuItemId: 4, name: "Margherita Woodfire Pizza", unitPrice: 15.50, quantity: 1, notes: "Cut in 8 slices", status: "pending" },
      { id: 9, orderId: 103, menuItemId: 9, name: "BBQ Chicken Platter", unitPrice: 18.50, quantity: 1, notes: "Sauce on side", status: "pending" },

      { id: 10, orderId: 104, menuItemId: 7, name: "Classic Smash Burger", unitPrice: 14.50, quantity: 2, notes: "No pickles on 1", status: "ready" },
      { id: 11, orderId: 104, menuItemId: 10, name: "Garlic Parmesan Fries", unitPrice: 6.50, quantity: 2, notes: "", status: "ready" },
      { id: 12, orderId: 104, menuItemId: 11, name: "Caesar Side Salad", unitPrice: 7.00, quantity: 1, notes: "", status: "ready" },

      { id: 13, orderId: 99, menuItemId: 8, name: "Herb Grilled Salmon", unitPrice: 22.00, quantity: 2, notes: "", status: "ready" },
      { id: 14, orderId: 99, menuItemId: 14, name: "Warm Chocolate Lava Cake", unitPrice: 8.00, quantity: 1, notes: "", status: "ready" },

      { id: 15, orderId: 100, menuItemId: 6, name: "Butter Chicken Bowl", unitPrice: 16.50, quantity: 1, notes: "Medium spice", status: "ready" },
      { id: 16, orderId: 100, menuItemId: 7, name: "Classic Smash Burger", unitPrice: 14.50, quantity: 1, notes: "", status: "ready" },
    ];

    // Normalize seeded order totals so math is exact
    const db = { menu_items, tables, orders, order_items, nextIds: { menu: 15, order: 105, orderItem: 17 } };
    db.orders.forEach((o) => recalculateOrderTotals(db, o));
    return db;
  }

  // ---------- Persistence ----------
  function loadDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.menu_items) && Array.isArray(parsed.tables) && Array.isArray(parsed.orders) && Array.isArray(parsed.order_items)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Failed to load state from localStorage, using seed.", err);
    }
    const seed = createSeedData();
    saveDb(seed);
    return seed;
  }

  function saveDb(database = db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
    } catch (err) {
      console.warn("Unable to save to localStorage", err);
    }
  }

  // ---------- App State ----------
  let db = loadDb();
  const state = {
    role: "owner",
    activeView: "dashboard",
    selectedTableId: null,
    draftTableCart: [], // unsaved items for an available table before first send
    tableMenuSearch: "",
    tableMenuCategory: "All",
    kitchenFilter: "active",
    billsFilter: "unpaid",
    selectedBillOrderId: null,
    billDiscountInput: 0,
    deliveryFilter: "active",
    delCart: [],
    delMenuSearch: "",
    delMenuCategory: "All",
    menuSearch: "",
    menuCategory: "All",
    dbTable: "menu_items",
    dbSearch: "",
  };

  // ---------- Helpers ----------
  function money(n) {
    return "$" + Number(n || 0).toFixed(2);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatStatus(status) {
    return String(status || "").replace(/_/g, " ");
  }

  function timeAgo(iso) {
    const diffMins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const hrs = Math.floor(diffMins / 60);
    return `${hrs}h ${diffMins % 60}m ago`;
  }

  function getOrderItems(orderId) {
    return db.order_items.filter((it) => it.orderId === orderId);
  }

  function recalculateOrderTotals(database, order) {
    const items = database.order_items.filter((it) => it.orderId === order.id);
    const subtotal = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
    const tax = +(subtotal * TAX_RATE).toFixed(2);
    const discount = Math.min(subtotal + tax, Math.max(0, Number(order.discount || 0)));
    const total = +(subtotal + tax - discount).toFixed(2);
    order.subtotal = +subtotal.toFixed(2);
    order.tax = tax;
    order.discount = +discount.toFixed(2);
    order.total = total;
  }

  function getCategories() {
    const cats = new Set(db.menu_items.map((m) => m.category));
    return ["All", ...Array.from(cats)];
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ---------- Navigation & Role Management ----------
  function setRole(role) {
    state.role = role;
    const cfg = ROLE_CONFIG[role];
    document.getElementById("roleHint").textContent = cfg.hint;
    document.getElementById("userPill").textContent = cfg.label;
    document.getElementById("roleSelect").value = role;

    // Highlight allowed vs restricted nav items
    document.querySelectorAll("#navMenu .nav-item").forEach((btn) => {
      const view = btn.dataset.view;
      btn.classList.toggle("nav-restricted", !cfg.allowedViews.includes(view));
    });

    if (!cfg.allowedViews.includes(state.activeView)) {
      switchView(cfg.defaultView);
    } else {
      renderAll();
    }
    showToast(`Switched user to ${cfg.label}`);
  }

  function switchView(viewName) {
    const cfg = ROLE_CONFIG[state.role];
    if (!cfg.allowedViews.includes(viewName)) {
      showToast(`${cfg.label} does not have access to ${VIEW_META[viewName].title}. Switch role to Owner to view.`, "warn");
      return;
    }
    state.activeView = viewName;
    document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
    document.getElementById(`view-${viewName}`).classList.add("active");

    document.querySelectorAll("#navMenu .nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    document.getElementById("pageTitle").textContent = VIEW_META[viewName].title;
    document.getElementById("pageSubtitle").textContent = VIEW_META[viewName].subtitle;

    // Close mobile sidebar if open
    document.getElementById("sidebar").classList.remove("open");
    renderAll();
  }

  function updateNavBadges() {
    const occupiedTables = db.tables.filter((t) => t.status !== "available").length;
    const kitchenActive = db.orders.filter((o) => ["pending", "preparing", "ready"].includes(o.status)).length;
    const unpaidBills = db.orders.filter((o) => o.paymentStatus === "unpaid" && o.status !== "cancelled").length;
    const activeDeliveries = db.orders.filter((o) => o.type === "delivery" && o.paymentStatus === "unpaid").length;

    document.getElementById("badgeTables").textContent = occupiedTables;
    document.getElementById("badgeKitchen").textContent = kitchenActive;
    document.getElementById("badgeBills").textContent = unpaidBills;
    document.getElementById("badgeDelivery").textContent = activeDeliveries;
  }

  // ---------- 1. Dashboard Renderer ----------
  function renderDashboard() {
    const paidOrders = db.orders.filter((o) => o.paymentStatus === "paid");
    const revenue = paidOrders.reduce((s, o) => s + o.total, 0);
    const activeOrders = db.orders.filter((o) => o.paymentStatus === "unpaid" && o.status !== "cancelled");
    const occupiedCount = db.tables.filter((t) => t.status !== "available").length;
    const kitchenPending = db.orders.filter((o) => ["pending", "preparing"].includes(o.status)).length;
    const deliveryActive = db.orders.filter((o) => o.type === "delivery" && o.paymentStatus === "unpaid").length;

    const kpis = [
      { label: "Total Revenue (Paid)", value: money(revenue), sub: `${paidOrders.length} settled bills`, icon: "💰" },
      { label: "Active Open Orders", value: activeOrders.length, sub: `Est. ${money(activeOrders.reduce((s, o) => s + o.total, 0))} open`, icon: "🧾" },
      { label: "Tables Occupied", value: `${occupiedCount} / ${db.tables.length}`, sub: `${db.tables.length - occupiedCount} available now`, icon: "🪑" },
      { label: "Kitchen Queue", value: kitchenPending, sub: `${db.orders.filter((o) => o.status === "ready").length} ready to serve`, icon: "🔥" },
      { label: "Delivery Queue", value: deliveryActive, sub: "Active deliveries", icon: "🛵" },
    ];

    document.getElementById("dashboardKpis").innerHTML = kpis
      .map(
        (k) => `
      <div class="kpi-card">
        <div class="kpi-top"><span>${k.label}</span><span class="kpi-icon">${k.icon}</span></div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-sub">${k.sub}</div>
      </div>`
      )
      .join("");

    // Mini tables snapshot
    document.getElementById("dashTablesGrid").innerHTML = db.tables
      .map(
        (t) => `
      <div class="mini-table-box ${t.status}" data-open-table="${t.id}" title="${escapeHtml(t.name)} (${t.capacity} seats)">
        <div class="mini-table-num">${escapeHtml(t.name)}</div>
        <div class="mini-table-status">${formatStatus(t.status)}</div>
      </div>`
      )
      .join("");

    // Kitchen Queue summary
    const kQueue = db.orders.filter((o) => ["pending", "preparing", "ready"].includes(o.status)).slice(0, 5);
    document.getElementById("dashKitchenQueue").innerHTML = kQueue.length
      ? kQueue
          .map((o) => {
            const count = getOrderItems(o.id).reduce((s, i) => s + i.quantity, 0);
            return `
          <div class="dash-row">
            <div class="dash-row-main">
              <div class="dash-row-title">${escapeHtml(o.orderNumber)} · ${escapeHtml(o.tableName)}</div>
              <div class="dash-row-sub">${count} items · ${timeAgo(o.createdAt)}</div>
            </div>
            <span class="status-pill pill-${o.status}">${formatStatus(o.status)}</span>
          </div>`;
          })
          .join("")
      : `<div class="muted-sm">No active kitchen tickets right now.</div>`;

    // Top Selling Items
    const counts = {};
    db.order_items.forEach((it) => {
      counts[it.name] = (counts[it.name] || 0) + it.quantity;
    });
    const sortedTop = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxQty = sortedTop.length ? sortedTop[0][1] : 1;

    document.getElementById("dashTopItems").innerHTML = sortedTop.length
      ? sortedTop
          .map(
            ([name, qty]) => `
        <div class="bar-row">
          <div class="bar-meta"><span>${escapeHtml(name)}</span><span>${qty} sold</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((qty / maxQty) * 100)}%"></div></div>
        </div>`
          )
          .join("")
      : `<div class="muted-sm">No order items yet.</div>`;

    // Recent Orders
    const recent = [...db.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    document.getElementById("dashRecentOrders").innerHTML = recent
      .map(
        (o) => `
      <div class="dash-row">
        <div class="dash-row-main">
          <div class="dash-row-title">${escapeHtml(o.orderNumber)} (${o.type === "delivery" ? "Delivery" : escapeHtml(o.tableName)})</div>
          <div class="dash-row-sub">${money(o.total)} · ${timeAgo(o.createdAt)}</div>
        </div>
        <span class="status-pill pill-${o.paymentStatus === "paid" ? "paid" : o.status}">${
          o.paymentStatus === "paid" ? "Paid" : formatStatus(o.status)
        }</span>
      </div>`
      )
      .join("");
  }

  // ---------- 2. Table Orders Renderer & Logic ----------
  function renderTablesView() {
    const grid = document.getElementById("tablesGrid");
    grid.innerHTML = db.tables
      .map((t) => {
        const order = t.currentOrderId ? db.orders.find((o) => o.id === t.currentOrderId) : null;
        const selectedClass = state.selectedTableId === t.id ? "selected" : "";
        return `
        <button class="table-tile ${t.status} ${selectedClass}" data-select-table="${t.id}">
          <div class="table-tile-top">
            <span class="table-name">${escapeHtml(t.name)}</span>
            <span class="status-pill pill-${t.status}">${formatStatus(t.status)}</span>
          </div>
          <div class="table-cap">Seats: ${t.capacity} guests</div>
          <div class="table-order-info">
            ${order ? `${escapeHtml(order.orderNumber)} · <strong>${money(order.total)}</strong>` : "Ready for guests"}
          </div>
        </button>`;
      })
      .join("");

    renderSelectedTablePanel();
  }

  function renderSelectedTablePanel() {
    const table = db.tables.find((t) => t.id === state.selectedTableId);
    const emptyEl = document.getElementById("tableOrderEmpty");
    const panelEl = document.getElementById("tableOrderPanel");

    if (!table) {
      document.getElementById("selectedTableTitle").textContent = "Select a Table";
      document.getElementById("selectedTableMeta").textContent = "Choose a table on the left to start";
      document.getElementById("selectedTableBadge").textContent = "—";
      document.getElementById("selectedTableBadge").className = "status-pill";
      emptyEl.classList.remove("hidden");
      panelEl.classList.add("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    panelEl.classList.remove("hidden");

    document.getElementById("selectedTableTitle").textContent = table.name;
    document.getElementById("selectedTableMeta").textContent = `Capacity: ${table.capacity} guests`;
    const badge = document.getElementById("selectedTableBadge");
    badge.textContent = formatStatus(table.status);
    badge.className = `status-pill pill-${table.status}`;

    // Populate category dropdown
    const catSelect = document.getElementById("tableMenuCategory");
    catSelect.innerHTML = getCategories()
      .map((c) => `<option value="${escapeHtml(c)}" ${state.tableMenuCategory === c ? "selected" : ""}>${escapeHtml(c)}</option>`)
      .join("");

    // Render mini menu picker
    const q = state.tableMenuSearch.trim().toLowerCase();
    const filteredMenu = db.menu_items.filter((m) => {
      const catOk = state.tableMenuCategory === "All" || m.category === state.tableMenuCategory;
      const qOk = !q || m.name.toLowerCase().includes(q);
      return catOk && qOk;
    });

    document.getElementById("tableMenuGrid").innerHTML = filteredMenu
      .map(
        (m) => `
      <button type="button" class="mini-menu-btn" data-add-table-item="${m.id}" ${!m.available ? "disabled" : ""}>
        <span class="mini-menu-name">${escapeHtml(m.name)}</span>
        <span class="mini-menu-price">${m.available ? money(m.price) : "Sold Out"}</span>
      </button>`
      )
      .join("");

    const activeOrder = table.currentOrderId ? db.orders.find((o) => o.id === table.currentOrderId) : null;
    const cartItems = activeOrder ? getOrderItems(activeOrder.id) : state.draftTableCart;

    document.getElementById("tableOrderNum").textContent = activeOrder ? `(${activeOrder.orderNumber})` : "(New Draft)";
    const orderPill = document.getElementById("tableOrderStatusPill");
    if (activeOrder) {
      orderPill.textContent = formatStatus(activeOrder.status);
      orderPill.className = `status-pill pill-${activeOrder.status}`;
    } else {
      orderPill.textContent = "Draft";
      orderPill.className = "status-pill";
    }

    const cartContainer = document.getElementById("tableCartItems");
    if (!cartItems.length) {
      cartContainer.innerHTML = `<div class="muted-sm" style="padding:10px 0;">Tap menu items above to add to this table's order.</div>`;
    } else {
      cartContainer.innerHTML = cartItems
        .map(
          (it, idx) => `
        <div class="cart-item">
          <div class="cart-item-top">
            <div>
              <div class="cart-item-title">${escapeHtml(it.name)}</div>
              <div class="muted-sm">${money(it.unitPrice)} each · Line: <strong>${money(it.unitPrice * it.quantity)}</strong></div>
            </div>
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-tqty="-1" data-idx="${idx}" data-id="${it.id || ""}">−</button>
              <strong>${it.quantity}</strong>
              <button type="button" class="qty-btn" data-tqty="1" data-idx="${idx}" data-id="${it.id || ""}">+</button>
            </div>
          </div>
          <input type="text" class="note-input" placeholder="Kitchen note (e.g. no onions, spicy)..." value="${escapeHtml(it.notes || "")}" data-tnote-idx="${idx}" data-tnote-id="${it.id || ""}" />
        </div>`
        )
        .join("");
    }

    const subtotal = cartItems.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    document.getElementById("tableSubtotal").textContent = money(subtotal);
    document.getElementById("tableTax").textContent = money(tax);
    document.getElementById("tableTotal").textContent = money(total);

    const actionsEl = document.getElementById("tableOrderActions");
    if (!activeOrder) {
      actionsEl.innerHTML = `
        <button type="button" class="btn btn-primary" id="btnSendTableOrder" ${!cartItems.length ? "disabled" : ""}>
          Send Order to Kitchen
        </button>
        <button type="button" class="btn btn-ghost" id="btnClearTableDraft" ${!cartItems.length ? "disabled" : ""}>
          Clear Draft
        </button>`;
    } else {
      const canServe = activeOrder.status === "ready";
      const canRequestBill = table.status !== "bill_requested";
      actionsEl.innerHTML = `
        ${canServe ? `<button type="button" class="btn btn-success" id="btnServeTableOrder">Mark Served</button>` : ""}
        ${
          canRequestBill
            ? `<button type="button" class="btn btn-warning" id="btnRequestBill">Request Bill</button>`
            : `<button type="button" class="btn btn-secondary" id="btnOpenTableBill">Go to Cashier Bill →</button>`
        }
      `;
    }
  }

  function addMenuItemToTable(menuItemId) {
    const table = db.tables.find((t) => t.id === state.selectedTableId);
    const menuItem = db.menu_items.find((m) => m.id === menuItemId);
    if (!table || !menuItem || !menuItem.available) return;

    if (table.currentOrderId) {
      const order = db.orders.find((o) => o.id === table.currentOrderId);
      const existing = db.order_items.find((it) => it.orderId === order.id && it.menuItemId === menuItem.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        db.order_items.push({
          id: db.nextIds.orderItem++,
          orderId: order.id,
          menuItemId: menuItem.id,
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity: 1,
          notes: "",
          status: "pending",
        });
      }
      if (order.status === "served" || order.status === "ready") {
        order.status = "pending"; // new items added need kitchen prep
      }
      order.updatedAt = new Date().toISOString();
      recalculateOrderTotals(db, order);
      saveDb();
      showToast(`Added ${menuItem.name} to ${order.orderNumber}`, "success");
    } else {
      const existing = state.draftTableCart.find((it) => it.menuItemId === menuItem.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.draftTableCart.push({
          menuItemId: menuItem.id,
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity: 1,
          notes: "",
        });
      }
    }
    renderAll();
  }

  function sendDraftTableOrder() {
    const table = db.tables.find((t) => t.id === state.selectedTableId);
    if (!table || table.currentOrderId || !state.draftTableCart.length) return;

    const orderId = db.nextIds.order++;
    const nowIso = new Date().toISOString();
    const order = {
      id: orderId,
      orderNumber: `ORD-${orderId}`,
      type: "dine_in",
      tableId: table.id,
      tableName: table.name,
      customerName: "Dine-in Guest",
      customerPhone: "",
      deliveryAddress: "",
      status: "pending",
      createdAt: nowIso,
      updatedAt: nowIso,
      subtotal: 0,
      tax: 0,
      discount: 0,
      total: 0,
      paymentStatus: "unpaid",
      paymentMethod: null,
    };
    db.orders.push(order);

    state.draftTableCart.forEach((it) => {
      db.order_items.push({
        id: db.nextIds.orderItem++,
        orderId,
        menuItemId: it.menuItemId,
        name: it.name,
        unitPrice: it.unitPrice,
        quantity: it.quantity,
        notes: it.notes || "",
        status: "pending",
      });
    });

    recalculateOrderTotals(db, order);
    table.status = "occupied";
    table.currentOrderId = orderId;
    state.draftTableCart = [];
    saveDb();
    showToast(`Order ${order.orderNumber} sent to Kitchen!`, "success");
    renderAll();
  }

  // ---------- 3. Kitchen Screen (KDS) ----------
  function renderKitchenView() {
    const activeOrders = db.orders.filter((o) => ["pending", "preparing", "ready"].includes(o.status));
    const pendingCount = activeOrders.filter((o) => o.status === "pending").length;
    const prepCount = activeOrders.filter((o) => o.status === "preparing").length;
    const readyCount = activeOrders.filter((o) => o.status === "ready").length;

    document.getElementById("kdsStats").innerHTML = `
      <span class="status-pill pill-pending">Pending: ${pendingCount}</span>
      <span class="status-pill pill-preparing">Preparing: ${prepCount}</span>
      <span class="status-pill pill-ready">Ready: ${readyCount}</span>
    `;

    const filtered = activeOrders
      .filter((o) => state.kitchenFilter === "active" || o.status === state.kitchenFilter)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    const grid = document.getElementById("kdsGrid");
    if (!filtered.length) {
      grid.innerHTML = `
        <div class="card empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">🍳</div>
          <p>No kitchen tickets in "${escapeHtml(state.kitchenFilter)}" queue.</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((o) => {
        const items = getOrderItems(o.id);
        const typeLabel = o.type === "delivery" ? `🛵 Delivery · ${escapeHtml(o.customerName)}` : `🪑 ${escapeHtml(o.tableName)}`;
        let actionBtn = "";
        if (o.status === "pending") {
          actionBtn = `<button class="btn btn-secondary btn-block" data-kds-next="${o.id}" data-next="preparing">Start Preparing</button>`;
        } else if (o.status === "preparing") {
          actionBtn = `<button class="btn btn-success btn-block" data-kds-next="${o.id}" data-next="ready">Mark Ready</button>`;
        } else if (o.status === "ready") {
          actionBtn =
            o.type === "delivery"
              ? `<button class="btn btn-primary btn-block" data-kds-next="${o.id}" data-next="out_for_delivery">Dispatch Delivery</button>`
              : `<button class="btn btn-primary btn-block" data-kds-next="${o.id}" data-next="served">Bump / Mark Served</button>`;
        }

        return `
        <div class="kds-ticket status-${o.status}">
          <div class="kds-ticket-head">
            <div>
              <div class="kds-ticket-num">${escapeHtml(o.orderNumber)}</div>
              <div class="kds-ticket-meta">${typeLabel}</div>
            </div>
            <span class="kds-timer">${timeAgo(o.createdAt)}</span>
          </div>
          <div class="kds-items">
            ${items
              .map(
                (it) => `
              <div class="kds-item-row">
                <span class="kds-qty">${it.quantity}×</span>
                <div>
                  <div class="kds-item-name">${escapeHtml(it.name)}</div>
                  ${it.notes ? `<div class="kds-item-note">Note: ${escapeHtml(it.notes)}</div>` : ""}
                </div>
              </div>`
              )
              .join("")}
          </div>
          <div class="kds-actions">${actionBtn}</div>
        </div>`;
      })
      .join("");
  }

  function advanceOrderStatus(orderId, nextStatus) {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return;
    order.status = nextStatus;
    order.updatedAt = new Date().toISOString();
    getOrderItems(order.id).forEach((it) => {
      it.status = nextStatus === "preparing" ? "preparing" : "ready";
    });
    saveDb();
    showToast(`${order.orderNumber} marked as ${formatStatus(nextStatus)}`, "success");
    renderAll();
  }

  // ---------- 4. Bills & Cashier ----------
  function renderBillsView() {
    const filtered = db.orders
      .filter((o) => {
        if (state.billsFilter === "unpaid") return o.paymentStatus === "unpaid" && o.status !== "cancelled";
        if (state.billsFilter === "paid") return o.paymentStatus === "paid";
        return true;
      })
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    const listEl = document.getElementById("billsList");
    listEl.innerHTML = filtered.length
      ? filtered
          .map((o) => {
            const isSel = state.selectedBillOrderId === o.id ? "selected" : "";
            const tableRef = o.type === "delivery" ? `🛵 ${o.customerName}` : `🪑 ${o.tableName}`;
            const tableObj = o.tableId ? db.tables.find((t) => t.id === o.tableId) : null;
            const billReqBadge = tableObj && tableObj.status === "bill_requested" && o.paymentStatus === "unpaid" ? " · 🔔 Bill Requested" : "";
            return `
          <div class="bill-row ${isSel}" data-select-bill="${o.id}">
            <div>
              <div class="dash-row-title">${escapeHtml(o.orderNumber)} · ${escapeHtml(tableRef)}${billReqBadge}</div>
              <div class="dash-row-sub">${getOrderItems(o.id).length} items · ${timeAgo(o.createdAt)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-weight:800;">${money(o.total)}</div>
              <span class="status-pill pill-${o.paymentStatus === "paid" ? "paid" : "unpaid"}">${o.paymentStatus}</span>
            </div>
          </div>`;
          })
          .join("")
      : `<div class="empty-state"><p>No bills in this filter.</p></div>`;

    renderReceiptPanel();
  }

  function renderReceiptPanel() {
    const order = db.orders.find((o) => o.id === state.selectedBillOrderId);
    const emptyEl = document.getElementById("receiptEmpty");
    const contentEl = document.getElementById("receiptContent");

    if (!order) {
      emptyEl.classList.remove("hidden");
      contentEl.classList.add("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    contentEl.classList.remove("hidden");
    const items = getOrderItems(order.id);
    const isPaid = order.paymentStatus === "paid";

    contentEl.innerHTML = `
      <div class="receipt-box">
        <div class="receipt-head">
          <h2>BistroFlow Restaurant</h2>
          <p class="muted-sm">${escapeHtml(order.orderNumber)} · ${
      order.type === "delivery" ? `Delivery (${escapeHtml(order.customerName)})` : escapeHtml(order.tableName)
    }</p>
          <p class="muted-sm">${new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <div class="receipt-lines">
          ${items
            .map(
              (it) => `
            <div class="receipt-line">
              <span>${it.quantity}× ${escapeHtml(it.name)}</span>
              <strong>${money(it.unitPrice * it.quantity)}</strong>
            </div>`
            )
            .join("")}
        </div>
        <div class="cart-summary">
          <div class="summary-row"><span>Subtotal</span><span>${money(order.subtotal)}</span></div>
          <div class="summary-row"><span>Tax (8%)</span><span>${money(order.tax)}</span></div>
          <div class="summary-row"><span>Discount</span><span>-${money(order.discount)}</span></div>
          <div class="summary-row total"><span>Total Due</span><strong>${money(order.total)}</strong></div>
        </div>
        ${
          isPaid
            ? `<div style="text-align:center;margin-top:12px;"><span class="status-pill pill-paid">PAID via ${escapeHtml(order.paymentMethod || "Cash")}</span></div>`
            : ""
        }
      </div>

      <div class="receipt-controls">
        ${
          !isPaid
            ? `
          <div class="form-row">
            <div class="form-group">
              <label for="billDiscountInput">Discount ($)</label>
              <input type="number" id="billDiscountInput" class="input" min="0" step="0.50" value="${order.discount}" />
            </div>
            <div class="form-group">
              <label for="billPayMethod">Payment Method</label>
              <select id="billPayMethod" class="input">
                <option value="Cash">💵 Cash</option>
                <option value="Card">💳 Card</option>
                <option value="Online">📱 Online / QR</option>
              </select>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline" id="btnApplyDiscount">Apply Discount</button>
            <button type="button" class="btn btn-success" style="flex:1;" id="btnPayOrder">Collect Payment (${money(order.total)})</button>
          </div>`
            : ""
        }
        <button type="button" class="btn btn-ghost" id="btnPrintReceipt">🖨️ Print Receipt</button>
      </div>
    `;
  }

  function payOrder(orderId, method) {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order || order.paymentStatus === "paid") return;

    order.paymentStatus = "paid";
    order.paymentMethod = method;
    if (order.type === "dine_in") {
      order.status = "paid";
      if (order.tableId) {
        const tbl = db.tables.find((t) => t.id === order.tableId);
        if (tbl && tbl.currentOrderId === order.id) {
          tbl.status = "available";
          tbl.currentOrderId = null;
        }
      }
    } else if (order.status === "delivered" || order.status === "ready" || order.status === "out_for_delivery") {
      order.status = "paid";
    }
    order.updatedAt = new Date().toISOString();
    saveDb();
    showToast(`Payment collected for ${order.orderNumber} via ${method}!`, "success");
    renderAll();
  }

  // ---------- 5. Delivery Orders ----------
  function renderDeliveryView() {
    const catSelect = document.getElementById("delMenuCategory");
    catSelect.innerHTML = getCategories()
      .map((c) => `<option value="${escapeHtml(c)}" ${state.delMenuCategory === c ? "selected" : ""}>${escapeHtml(c)}</option>`)
      .join("");

    const q = state.delMenuSearch.trim().toLowerCase();
    const filteredMenu = db.menu_items.filter((m) => {
      const catOk = state.delMenuCategory === "All" || m.category === state.delMenuCategory;
      const qOk = !q || m.name.toLowerCase().includes(q);
      return catOk && qOk;
    });

    document.getElementById("delMenuGrid").innerHTML = filteredMenu
      .map(
        (m) => `
      <button type="button" class="mini-menu-btn" data-add-del-item="${m.id}" ${!m.available ? "disabled" : ""}>
        <span class="mini-menu-name">${escapeHtml(m.name)}</span>
        <span class="mini-menu-price">${m.available ? money(m.price) : "Sold Out"}</span>
      </button>`
      )
      .join("");

    const cartEl = document.getElementById("delCartItems");
    cartEl.innerHTML = state.delCart.length
      ? state.delCart
          .map(
            (it, idx) => `
        <div class="cart-item">
          <div class="cart-item-top">
            <div>
              <div class="cart-item-title">${escapeHtml(it.name)}</div>
              <div class="muted-sm">${money(it.unitPrice)} × ${it.quantity} = <strong>${money(it.unitPrice * it.quantity)}</strong></div>
            </div>
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-dqty="-1" data-idx="${idx}">−</button>
              <strong>${it.quantity}</strong>
              <button type="button" class="qty-btn" data-dqty="1" data-idx="${idx}">+</button>
            </div>
          </div>
        </div>`
          )
          .join("")
      : `<div class="muted-sm" style="padding:8px 0;">Basket is empty. Tap items above to add.</div>`;

    const sub = state.delCart.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
    const tax = sub * TAX_RATE;
    document.getElementById("delSubtotal").textContent = money(sub);
    document.getElementById("delTax").textContent = money(tax);
    document.getElementById("delTotal").textContent = money(sub + tax);

    // Delivery queue
    const deliveries = db.orders
      .filter((o) => o.type === "delivery")
      .filter((o) => (state.deliveryFilter === "active" ? o.paymentStatus === "unpaid" || o.status !== "paid" : o.paymentStatus === "paid"))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    document.getElementById("deliveryList").innerHTML = deliveries.length
      ? deliveries
          .map((o) => {
            const items = getOrderItems(o.id);
            return `
          <div class="delivery-card">
            <div class="delivery-top">
              <div>
                <strong>${escapeHtml(o.orderNumber)} · ${escapeHtml(o.customerName)}</strong>
                <div class="muted-sm">📞 ${escapeHtml(o.customerPhone)} · 📍 ${escapeHtml(o.deliveryAddress)}</div>
              </div>
              <div style="text-align:right;">
                <span class="status-pill pill-${o.status}">${formatStatus(o.status)}</span>
                <div style="font-weight:800;margin-top:4px;">${money(o.total)}</div>
              </div>
            </div>
            <div class="muted-sm">${items.map((i) => `${i.quantity}× ${escapeHtml(i.name)}`).join(", ")}</div>
            <div class="delivery-actions">
              ${o.status === "ready" ? `<button class="btn btn-secondary btn-sm" data-del-status="${o.id}" data-next="out_for_delivery">Out for Delivery</button>` : ""}
              ${o.status === "out_for_delivery" ? `<button class="btn btn-success btn-sm" data-del-status="${o.id}" data-next="delivered">Mark Delivered</button>` : ""}
              ${o.paymentStatus === "unpaid" ? `<button class="btn btn-outline btn-sm" data-del-pay="${o.id}">Settle Bill →</button>` : `<span class="status-pill pill-paid">Paid (${escapeHtml(o.paymentMethod)})</span>`}
            </div>
          </div>`;
          })
          .join("")
      : `<div class="empty-state"><p>No ${state.deliveryFilter} delivery orders.</p></div>`;
  }

  // ---------- 6. Menu View ----------
  function renderMenuView() {
    const isOwner = state.role === "owner";
    document.getElementById("btnAddMenuItem").classList.toggle("hidden", !isOwner);

    const tabsEl = document.getElementById("menuCategoryTabs");
    tabsEl.innerHTML = getCategories()
      .map((c) => `<button class="chip ${state.menuCategory === c ? "active" : ""}" data-mcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join("");

    const q = state.menuSearch.trim().toLowerCase();
    const items = db.menu_items.filter((m) => {
      const catOk = state.menuCategory === "All" || m.category === state.menuCategory;
      const qOk = !q || m.name.toLowerCase().includes(q) || (m.description || "").toLowerCase().includes(q);
      return catOk && qOk;
    });

    document.getElementById("menuCardsGrid").innerHTML = items.length
      ? items
          .map(
            (m) => `
        <div class="menu-card ${m.available ? "" : "unavailable"}">
          <div class="menu-card-top">
            <span class="menu-cat-tag">${escapeHtml(m.category)}</span>
            <span class="menu-price">${money(m.price)}</span>
          </div>
          <div class="menu-title">${escapeHtml(m.name)}</div>
          <div class="menu-desc">${escapeHtml(m.description || "Freshly prepared to order.")}</div>
          <div class="menu-card-foot">
            <span class="status-pill ${m.available ? "pill-available" : "pill-cancelled"}">
              ${m.available ? `Available · ${m.prepTimeMins}m` : "Unavailable"}
            </span>
            ${
              isOwner
                ? `<div style="display:flex;gap:4px;">
                    <button class="btn btn-ghost btn-sm" data-toggle-avail="${m.id}">${m.available ? "Pause" : "Enable"}</button>
                    <button class="btn btn-outline btn-sm" data-edit-menu="${m.id}">Edit</button>
                    <button class="btn btn-ghost btn-sm" data-del-menu="${m.id}" title="Delete">🗑</button>
                  </div>`
                : ""
            }
          </div>
        </div>`
          )
          .join("")
      : `<div class="card empty-state" style="grid-column:1 / -1;"><p>No menu items match your search.</p></div>`;
  }

  function openMenuModal(item = null) {
    document.getElementById("menuModalTitle").textContent = item ? "Edit Menu Item" : "Add Menu Item";
    document.getElementById("editMenuId").value = item ? item.id : "";
    document.getElementById("menuItemName").value = item ? item.name : "";
    document.getElementById("menuItemCategory").value = item ? item.category : "Mains";
    document.getElementById("menuItemPrice").value = item ? item.price : "";
    document.getElementById("menuItemPrep").value = item ? item.prepTimeMins : 15;
    document.getElementById("menuItemAvailable").checked = item ? item.available : true;
    document.getElementById("menuItemDesc").value = item ? item.description : "";
    document.getElementById("menuModalBackdrop").classList.remove("hidden");
  }

  function closeMenuModal() {
    document.getElementById("menuModalBackdrop").classList.add("hidden");
  }

  // ---------- 7. Data Tables Inspector ----------
  const TABLE_DESCRIPTIONS = {
    menu_items: "Catalog of all dishes, categories, prices, prep times, and availability.",
    tables: "Dining room & patio tables with seat capacities, live status, and active currentOrderId.",
    orders: "Dine-in and delivery order headers, status lifecycle, totals, and payment tracking.",
    order_items: "Line items linking orders to menu_items with quantities, unit prices, and kitchen notes.",
  };

  function renderDatabaseView() {
    const tblName = state.dbTable;
    const rows = db[tblName] || [];
    const q = state.dbSearch.trim().toLowerCase();

    const filteredRows = q
      ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q))
      : rows;

    document.getElementById("dbTableTitle").textContent = tblName;
    document.getElementById("dbTableDesc").textContent = TABLE_DESCRIPTIONS[tblName] || "";
    document.getElementById("dbRowCount").textContent = `${filteredRows.length} rows`;

    const tableEl = document.getElementById("dbDataTable");
    if (!filteredRows.length) {
      tableEl.innerHTML = `<tbody><tr><td style="padding:20px;text-align:center;color:#647087;">No matching rows in ${escapeHtml(tblName)}.</td></tr></tbody>`;
      return;
    }

    const cols = Object.keys(filteredRows[0]);
    const headHtml = `<thead><tr>${cols.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead>`;
    const bodyHtml = `<tbody>${filteredRows
      .map(
        (r) =>
          `<tr>${cols
            .map((c) => {
              const val = r[c];
              return `<td>${val === null || val === undefined || val === "" ? '<span class="muted-sm">—</span>' : escapeHtml(String(val))}</td>`;
            })
            .join("")}</tr>`
      )
      .join("")}</tbody>`;
    tableEl.innerHTML = headHtml + bodyHtml;
  }

  // ---------- Master Render ----------
  function renderAll() {
    updateNavBadges();
    if (state.activeView === "dashboard") renderDashboard();
    if (state.activeView === "tables") renderTablesView();
    if (state.activeView === "kitchen") renderKitchenView();
    if (state.activeView === "bills") renderBillsView();
    if (state.activeView === "delivery") renderDeliveryView();
    if (state.activeView === "menu") renderMenuView();
    if (state.activeView === "database") renderDatabaseView();
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    // Sidebar & Mobile toggle
    document.getElementById("menuToggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });

    document.getElementById("roleSelect").addEventListener("change", (e) => {
      setRole(e.target.value);
    });

    document.getElementById("navMenu").addEventListener("click", (e) => {
      const btn = e.target.closest(".nav-item");
      if (btn) switchView(btn.dataset.view);
    });

    document.getElementById("btnResetDemo").addEventListener("click", () => {
      db = createSeedData();
      saveDb();
      state.selectedTableId = null;
      state.draftTableCart = [];
      state.selectedBillOrderId = null;
      state.delCart = [];
      showToast("Demo data restored!", "success");
      renderAll();
    });

    // Quick action links
    document.body.addEventListener("click", (e) => {
      const gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) {
        switchView(gotoBtn.dataset.goto);
        return;
      }

      const openTbl = e.target.closest("[data-open-table]");
      if (openTbl) {
        state.selectedTableId = Number(openTbl.dataset.openTable);
        state.draftTableCart = [];
        switchView("tables");
        return;
      }
    });

    // Table Orders interactions
    document.getElementById("tablesGrid").addEventListener("click", (e) => {
      const tile = e.target.closest("[data-select-table]");
      if (!tile) return;
      state.selectedTableId = Number(tile.dataset.selectTable);
      state.draftTableCart = [];
      renderTablesView();
    });

    document.getElementById("tableMenuSearch").addEventListener("input", (e) => {
      state.tableMenuSearch = e.target.value;
      renderSelectedTablePanel();
    });

    document.getElementById("tableMenuCategory").addEventListener("change", (e) => {
      state.tableMenuCategory = e.target.value;
      renderSelectedTablePanel();
    });

    document.getElementById("tableMenuGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add-table-item]");
      if (btn) addMenuItemToTable(Number(btn.dataset.addTableItem));
    });

    document.getElementById("tableCartItems").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tqty]");
      if (!btn) return;
      const delta = Number(btn.dataset.tqty);
      const table = db.tables.find((t) => t.id === state.selectedTableId);
      if (!table) return;

      if (table.currentOrderId) {
        const itemId = Number(btn.dataset.id);
        const order = db.orders.find((o) => o.id === table.currentOrderId);
        const idx = db.order_items.findIndex((it) => it.id === itemId);
        if (idx === -1) return;
        db.order_items[idx].quantity += delta;
        if (db.order_items[idx].quantity <= 0) {
          db.order_items.splice(idx, 1);
        }
        recalculateOrderTotals(db, order);
        saveDb();
      } else {
        const idx = Number(btn.dataset.idx);
        if (!state.draftTableCart[idx]) return;
        state.draftTableCart[idx].quantity += delta;
        if (state.draftTableCart[idx].quantity <= 0) {
          state.draftTableCart.splice(idx, 1);
        }
      }
      renderAll();
    });

    document.getElementById("tableCartItems").addEventListener("input", (e) => {
      const input = e.target.closest("[data-tnote-idx]");
      if (!input) return;
      const table = db.tables.find((t) => t.id === state.selectedTableId);
      if (!table) return;
      if (table.currentOrderId) {
        const item = db.order_items.find((it) => it.id === Number(input.dataset.tnoteId));
        if (item) {
          item.notes = input.value;
          saveDb();
        }
      } else {
        const idx = Number(input.dataset.tnoteIdx);
        if (state.draftTableCart[idx]) state.draftTableCart[idx].notes = input.value;
      }
    });

    document.getElementById("tableOrderActions").addEventListener("click", (e) => {
      const table = db.tables.find((t) => t.id === state.selectedTableId);
      if (!table) return;
      if (e.target.id === "btnSendTableOrder") {
        sendDraftTableOrder();
      } else if (e.target.id === "btnClearTableDraft") {
        state.draftTableCart = [];
        renderSelectedTablePanel();
      } else if (e.target.id === "btnServeTableOrder" && table.currentOrderId) {
        advanceOrderStatus(table.currentOrderId, "served");
      } else if (e.target.id === "btnRequestBill" && table.currentOrderId) {
        table.status = "bill_requested";
        saveDb();
        showToast(`${table.name} bill requested at Cashier`, "warn");
        renderAll();
      } else if (e.target.id === "btnOpenTableBill" && table.currentOrderId) {
        state.selectedBillOrderId = table.currentOrderId;
        state.billsFilter = "unpaid";
        if (ROLE_CONFIG[state.role].allowedViews.includes("bills")) {
          switchView("bills");
        } else {
          showToast("Switch to Cashier or Owner to settle the bill.", "warn");
        }
      }
    });

    // Kitchen Screen
    document.getElementById("kitchenFilterTabs").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-kfilter]");
      if (!chip) return;
      state.kitchenFilter = chip.dataset.kfilter;
      document.querySelectorAll("#kitchenFilterTabs .chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderKitchenView();
    });

    document.getElementById("kdsGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-kds-next]");
      if (!btn) return;
      advanceOrderStatus(Number(btn.dataset.kdsNext), btn.dataset.next);
    });

    // Bills & Cashier
    document.getElementById("billsFilterTabs").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-bfilter]");
      if (!chip) return;
      state.billsFilter = chip.dataset.bfilter;
      document.querySelectorAll("#billsFilterTabs .chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderBillsView();
    });

    document.getElementById("billsList").addEventListener("click", (e) => {
      const row = e.target.closest("[data-select-bill]");
      if (!row) return;
      state.selectedBillOrderId = Number(row.dataset.selectBill);
      renderBillsView();
    });

    document.getElementById("receiptContent").addEventListener("click", (e) => {
      const order = db.orders.find((o) => o.id === state.selectedBillOrderId);
      if (!order) return;
      if (e.target.id === "btnApplyDiscount") {
        const val = parseFloat(document.getElementById("billDiscountInput").value) || 0;
        order.discount = Math.max(0, val);
        recalculateOrderTotals(db, order);
        saveDb();
        showToast("Discount applied");
        renderAll();
      } else if (e.target.id === "btnPayOrder") {
        const method = document.getElementById("billPayMethod").value;
        payOrder(order.id, method);
      } else if (e.target.id === "btnPrintReceipt") {
        window.print();
      }
    });

    // Delivery Orders
    document.getElementById("delMenuSearch").addEventListener("input", (e) => {
      state.delMenuSearch = e.target.value;
      renderDeliveryView();
    });

    document.getElementById("delMenuCategory").addEventListener("change", (e) => {
      state.delMenuCategory = e.target.value;
      renderDeliveryView();
    });

    document.getElementById("delMenuGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add-del-item]");
      if (!btn) return;
      const m = db.menu_items.find((x) => x.id === Number(btn.dataset.addDelItem));
      if (!m || !m.available) return;
      const existing = state.delCart.find((it) => it.menuItemId === m.id);
      if (existing) existing.quantity += 1;
      else state.delCart.push({ menuItemId: m.id, name: m.name, unitPrice: m.price, quantity: 1 });
      renderDeliveryView();
    });

    document.getElementById("delCartItems").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dqty]");
      if (!btn) return;
      const idx = Number(btn.dataset.idx);
      state.delCart[idx].quantity += Number(btn.dataset.dqty);
      if (state.delCart[idx].quantity <= 0) state.delCart.splice(idx, 1);
      renderDeliveryView();
    });

    document.getElementById("btnClearDelCart").addEventListener("click", () => {
      state.delCart = [];
      renderDeliveryView();
    });

    document.getElementById("deliveryForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.delCart.length) {
        showToast("Please add at least one menu item to the delivery basket.", "warn");
        return;
      }
      const name = document.getElementById("delCustomerName").value.trim();
      const phone = document.getElementById("delCustomerPhone").value.trim();
      const address = document.getElementById("delAddress").value.trim();
      const orderId = db.nextIds.order++;
      const nowIso = new Date().toISOString();

      const order = {
        id: orderId,
        orderNumber: `ORD-${orderId}`,
        type: "delivery",
        tableId: null,
        tableName: "Delivery",
        customerName: name,
        customerPhone: phone,
        deliveryAddress: address,
        status: "pending",
        createdAt: nowIso,
        updatedAt: nowIso,
        subtotal: 0,
        tax: 0,
        discount: 0,
        total: 0,
        paymentStatus: "unpaid",
        paymentMethod: null,
      };
      db.orders.push(order);

      state.delCart.forEach((it) => {
        db.order_items.push({
          id: db.nextIds.orderItem++,
          orderId,
          menuItemId: it.menuItemId,
          name: it.name,
          unitPrice: it.unitPrice,
          quantity: it.quantity,
          notes: "",
          status: "pending",
        });
      });

      recalculateOrderTotals(db, order);
      saveDb();
      state.delCart = [];
      e.target.reset();
      showToast(`Delivery ${order.orderNumber} sent to Kitchen!`, "success");
      renderAll();
    });

    document.getElementById("deliveryFilterTabs").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-dfilter]");
      if (!chip) return;
      state.deliveryFilter = chip.dataset.dfilter;
      document.querySelectorAll("#deliveryFilterTabs .chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderDeliveryView();
    });

    document.getElementById("deliveryList").addEventListener("click", (e) => {
      const statusBtn = e.target.closest("[data-del-status]");
      if (statusBtn) {
        advanceOrderStatus(Number(statusBtn.dataset.delStatus), statusBtn.dataset.next);
        return;
      }
      const payBtn = e.target.closest("[data-del-pay]");
      if (payBtn) {
        state.selectedBillOrderId = Number(payBtn.dataset.delPay);
        state.billsFilter = "unpaid";
        if (ROLE_CONFIG[state.role].allowedViews.includes("bills")) {
          switchView("bills");
        } else {
          showToast("Switch to Cashier or Owner to collect payment.", "warn");
        }
      }
    });

    // Menu View & Modal
    document.getElementById("menuSearch").addEventListener("input", (e) => {
      state.menuSearch = e.target.value;
      renderMenuView();
    });

    document.getElementById("menuCategoryTabs").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-mcat]");
      if (!chip) return;
      state.menuCategory = chip.dataset.mcat;
      renderMenuView();
    });

    document.getElementById("btnAddMenuItem").addEventListener("click", () => openMenuModal(null));
    document.getElementById("btnCloseMenuModal").addEventListener("click", closeMenuModal);
    document.getElementById("btnCancelMenuModal").addEventListener("click", closeMenuModal);

    document.getElementById("menuCardsGrid").addEventListener("click", (e) => {
      const toggleBtn = e.target.closest("[data-toggle-avail]");
      if (toggleBtn) {
        const item = db.menu_items.find((m) => m.id === Number(toggleBtn.dataset.toggleAvail));
        if (item) {
          item.available = !item.available;
          saveDb();
          renderAll();
        }
        return;
      }
      const editBtn = e.target.closest("[data-edit-menu]");
      if (editBtn) {
        const item = db.menu_items.find((m) => m.id === Number(editBtn.dataset.editMenu));
        if (item) openMenuModal(item);
        return;
      }
      const delBtn = e.target.closest("[data-del-menu]");
      if (delBtn) {
        const id = Number(delBtn.dataset.delMenu);
        db.menu_items = db.menu_items.filter((m) => m.id !== id);
        saveDb();
        showToast("Menu item removed");
        renderAll();
      }
    });

    document.getElementById("menuItemForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("editMenuId").value;
      const payload = {
        name: document.getElementById("menuItemName").value.trim(),
        category: document.getElementById("menuItemCategory").value,
        price: +parseFloat(document.getElementById("menuItemPrice").value).toFixed(2),
        prepTimeMins: parseInt(document.getElementById("menuItemPrep").value, 10) || 15,
        available: document.getElementById("menuItemAvailable").checked,
        description: document.getElementById("menuItemDesc").value.trim(),
      };

      if (editId) {
        const existing = db.menu_items.find((m) => m.id === Number(editId));
        if (existing) Object.assign(existing, payload);
        showToast(`Updated ${payload.name}`, "success");
      } else {
        db.menu_items.push({ id: db.nextIds.menu++, ...payload });
        showToast(`Added ${payload.name} to menu`, "success");
      }
      saveDb();
      closeMenuModal();
      renderAll();
    });

    // Data Tables Inspector
    document.getElementById("dbTableTabs").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-dbtable]");
      if (!chip) return;
      state.dbTable = chip.dataset.dbtable;
      document.querySelectorAll("#dbTableTabs .chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderDatabaseView();
    });

    document.getElementById("dbSearch").addEventListener("input", (e) => {
      state.dbSearch = e.target.value;
      renderDatabaseView();
    });

    document.getElementById("btnExportJson").addEventListener("click", () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db, null, 2));
      const a = document.createElement("a");
      a.href = dataStr;
      a.download = "bistroflow_data.json";
      a.click();
      showToast("Exported database JSON", "success");
    });
  }

  // ---------- Live Clock ----------
  function startClock() {
    const update = () => {
      const now = new Date();
      document.getElementById("liveClock").textContent = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    };
    update();
    setInterval(update, 15000);
  }

  // ---------- Init ----------
  bindEvents();
  startClock();
  setRole("owner");
})();
