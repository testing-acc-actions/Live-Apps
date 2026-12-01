const API_URL = "https://bkfy4mlaxxxabnm2sjamkj6vla0ifsrn.lambda-url.us-east-1.on.aws/";
const form = document.querySelector("#compareForm");
const productList = document.querySelector("#productList");
const addButton = document.querySelector("#addProduct");
const submitButton = document.querySelector("#compareButton");
const statusBox = document.querySelector("#status");
const results = document.querySelector("#results");

const allowedHosts = new Set([
  "amazon.in", "www.amazon.in", "flipkart.com", "www.flipkart.com"
]);

function setStatus(message, type = "info") {
  statusBox.className = "status " + type;
  statusBox.replaceChildren();
  const dot = document.createElement("span");
  dot.className = "status-dot";
  const text = document.createElement("span");
  text.textContent = message;
  statusBox.append(dot, text);
  statusBox.hidden = false;
}

function productInputs() {
  return [...productList.querySelectorAll('input[name="productUrl"]')];
}

function refreshProductRows() {
  const rows = [...productList.querySelectorAll(".product-row")];
  rows.forEach((row, index) => {
    row.querySelector(".product-number").textContent = "PRODUCT " + (index + 1);
    const remove = row.querySelector(".remove-btn");
    if (rows.length > 2) {
      remove.hidden = false;
      remove.onclick = () => {
        row.remove();
        refreshProductRows();
      };
    } else {
      remove.hidden = true;
    }
  });
  document.querySelector("#productCount").textContent = rows.length + " / 5 added";
  addButton.disabled = rows.length >= 5;
}

function createProductRow() {
  const row = document.createElement("div");
  row.className = "product-row";
  const head = document.createElement("div");
  head.className = "product-row-head";
  const number = document.createElement("span");
  number.className = "product-number";
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove-btn";
  remove.textContent = "Remove";
  remove.hidden = true;
  head.append(number, remove);

  const label = document.createElement("label");
  label.className = "product-label";
  label.textContent = "Marketplace product URL";
  const wrap = document.createElement("div");
  wrap.className = "url-wrap";
  const icon = document.createElement("span");
  icon.className = "url-icon";
  icon.textContent = "↗";
  const input = document.createElement("input");
  input.type = "url";
  input.name = "productUrl";
  input.required = true;
  input.autocomplete = "url";
  input.placeholder = "Paste an Amazon.in or Flipkart product link";
  wrap.append(icon, input);
  row.append(head, label, wrap);
  return row;
}

function addText(parent, tag, value, className) {
  const element = document.createElement(tag);
  element.textContent = value == null || value === "" ? "Not available" : String(value);
  if (className) element.className = className;
  parent.append(element);
  return element;
}

function addEvidence(parent, value) {
  if (typeof value !== "string" || !value.trim()) return;
  addText(parent, "div", "Evidence: " + value, "evidence");
}

function addList(parent, heading, items, evidenceMode = false) {
  if (!Array.isArray(items) || !items.length) return;
  addText(parent, "h4", heading);
  const list = document.createElement("ul");
  list.className = "plain-list";
  items.forEach(item => {
    const li = document.createElement("li");
    if (evidenceMode && item && typeof item === "object") {
      li.textContent = item.text || "Claim not available";
      if (item.evidence) {
        const note = document.createElement("div");
        note.className = "evidence";
        note.textContent = "Evidence: " + item.evidence;
        li.append(note);
      }
    } else {
      li.textContent = typeof item === "string" ? item : JSON.stringify(item);
    }
    list.append(li);
  });
  parent.append(list);
}

function makePill(text, kind = "") {
  const pill = document.createElement("span");
  pill.className = "pill" + (kind ? " " + kind : "");
  pill.textContent = text;
  return pill;
}

function renderProduct(product) {
  const card = document.createElement("article");
  card.className = "product-result";
  addText(card, "h3", product.product_name || "Product details unavailable");
  addText(card, "p", [product.brand, product.marketplace].filter(Boolean).join(" · "), "product-meta");

  const badges = document.createElement("div");
  badges.className = "badge-row";
  const retrieval = product.retrieval_status || "unknown";
  badges.append(makePill("Retrieval: " + retrieval, retrieval === "verified" ? "good" : retrieval === "failed" ? "bad" : "warn"));
  const variant = product.variant_status || (product.variant_match === true ? "exact" : product.variant_match === false ? "mismatch" : "unknown");
  badges.append(makePill("Variant: " + variant, variant === "exact" ? "good" : variant === "mismatch" ? "bad" : "warn"));
  if (product.budget_status) badges.append(makePill("Budget: " + product.budget_status, product.budget_status === "within_budget" ? "good" : product.budget_status === "over_budget" ? "warn" : ""));
  card.append(badges);

  const price = product.price || {};
  const amount = price.amount;
  const formatted = amount == null ? "Price unavailable" : "₹" + Number(amount).toLocaleString("en-IN");
  addText(card, "div", formatted, "price-line");
  addText(card, "p", "Price status: " + (price.status || "unknown") + " · Availability: " + (product.availability || "unknown"), "price-note");
  addEvidence(card, price.evidence);
  if (product.retrieval_notes) addText(card, "p", product.retrieval_notes, "price-note");
  if (product.variant_warning) addText(card, "p", product.variant_warning, "price-note");

  const specs = Array.isArray(product.key_specifications) ? product.key_specifications : [];
  if (specs.length) {
    addText(card, "h4", "Key specifications");
    const list = document.createElement("ul");
    list.className = "spec-list";
    specs.forEach(spec => {
      const li = document.createElement("li");
      li.textContent = (spec.name || "Specification") + ": " + (spec.value || "Not available");
      if (spec.evidence) {
        const evidence = document.createElement("div");
        evidence.className = "evidence";
        evidence.textContent = "Evidence: " + spec.evidence;
        li.append(evidence);
      }
      list.append(li);
    });
    card.append(list);
  }
  addList(card, "Strengths", product.strengths, true);
  addList(card, "Trade-offs", product.tradeoffs, true);

  const requested = product.requested_variant;
  const retrieved = product.retrieved_variant;
  if (typeof requested === "string" && requested && requested !== "Unknown") {
    addText(card, "p", "Requested variant: " + requested, "price-note");
  }
  if (typeof retrieved === "string" && retrieved && retrieved !== "Unknown") {
    addText(card, "p", "Retrieved variant: " + retrieved, "price-note");
  }

  const sourceUrl = product.url || product.source_url;
  if (typeof sourceUrl === "string" && /^https:\/\//i.test(sourceUrl)) {
    const link = document.createElement("a");
    link.className = "source-link";
    link.href = sourceUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open marketplace listing ↗";
    card.append(link);
  }
  return card;
}

function renderRecommendations(recommendations = {}) {
  const box = document.querySelector("#recommendations");
  box.replaceChildren();
  const values = [
    ["Best overall", recommendations.best_overall],
    ["Best value", recommendations.best_value],
    ["Best features", recommendations.best_features]
  ];
  values.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "recommendation";
    addText(row, "span", label);
    addText(row, "strong", value || "Insufficient data");
    box.append(row);
  });
  if (recommendations.reason) addText(box, "p", recommendations.reason, "summary-text");
  if (recommendations.caveat) addText(box, "p", "Note: " + recommendations.caveat, "price-note");
}

function renderResults(payload) {
  const data = payload.result || payload;
  const summary = document.querySelector("#summary");
  summary.textContent = data.summary || "Review the product evidence, variant matches and data limitations below. Recommendations are shown only when there is enough verified information.";
  document.querySelector("#productResults").replaceChildren(
    ...(Array.isArray(data.products) ? data.products.map(renderProduct) : [])
  );

  const comparison = data.comparison || {};
  const price = comparison.price_comparison || {};
  const metrics = document.querySelector("#comparisonMetrics");
  metrics.replaceChildren();
  [
    ["Lowest verified price", price.lowest_price],
    ["Highest verified price", price.highest_price],
    ["Price difference", price.price_difference == null ? null : "₹" + Number(price.price_difference).toLocaleString("en-IN")]
  ].forEach(([label, value]) => {
    const metric = document.createElement("div");
    metric.className = "metric";
    addText(metric, "div", label, "metric-label");
    addText(metric, "div", value == null ? "Insufficient data" : value, "metric-value");
    metrics.append(metric);
  });

  const features = document.querySelector("#featureComparison");
  features.replaceChildren();
  if (Array.isArray(comparison.feature_comparison) && comparison.feature_comparison.length) {
    addText(features, "h4", "Feature comparison");
    const table = document.createElement("div");
    table.className = "feature-comparison-list";
    comparison.feature_comparison.forEach(item => {
      if (!item || typeof item !== "object") return;
      const row = document.createElement("div");
      row.className = "feature-comparison-row";
      addText(row, "strong", item.feature || "Feature", "feature-name");
      const values = document.createElement("div");
      values.className = "feature-values";
      addText(values, "span", "Product 1: " + (item.product_1_value ?? "Not available"));
      addText(values, "span", "Product 2: " + (item.product_2_value ?? "Not available"));
      row.append(values);
      table.append(row);
    });
    features.append(table);
  } else {
    addText(features, "p", "Comparable verified feature data is not available for this request.", "empty-note");
  }
  renderRecommendations(data.recommendations || {});

  const limitations = document.querySelector("#limitations");
  limitations.replaceChildren();
  const items = Array.isArray(data.data_limitations) ? data.data_limitations : [];
  if (items.length) {
    items.forEach(item => addText(limitations, "li", item));
  } else {
    addText(limitations, "li", "No additional limitations were reported.");
  }
  results.hidden = false;
}

addButton.addEventListener("click", () => {
  if (productInputs().length >= 5) return;
  productList.append(createProductRow());
  refreshProductRows();
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  results.hidden = true;

  const category = document.querySelector("#category").value;
  const budget = Number(document.querySelector("#budget").value);
  const priority = document.querySelector("#priority").value;
  const productUrls = productInputs().map(input => input.value.trim());

  if (!category) return setStatus("Choose a product category before comparing.", "error");
  if (!Number.isFinite(budget) || budget <= 0) return setStatus("Enter a valid budget greater than zero.", "error");
  if (productUrls.length < 2 || productUrls.length > 5) return setStatus("Add between 2 and 5 product links.", "error");

  const normalized = [];
  for (const value of productUrls) {
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:" || !allowedHosts.has(parsed.hostname.toLowerCase())) {
        return setStatus("Only HTTPS product links from Amazon India or Flipkart are supported.", "error");
      }
      normalized.push(parsed.href);
    } catch {
      return setStatus("One of the product links is not a valid URL.", "error");
    }
  }
  if (new Set(normalized).size !== normalized.length) {
    return setStatus("Remove duplicate links. Each product must have a different URL.", "error");
  }

  submitButton.disabled = true;
  submitButton.textContent = "Comparing products…";
  setStatus("Checking product pages and collecting available evidence. This can take up to a minute.", "info");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ai_summary", category, budget, priority, productUrls: normalized }),
      signal: AbortSignal.timeout(70000)
    });
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); }
    catch { throw new Error("The service returned an unreadable response (HTTP " + response.status + ")."); }

    if (!response.ok) {
      const message = data.message || "The comparison request failed.";
      const upstream = data.upstreamStatus ? " Upstream status: " + data.upstreamStatus + "." : "";
      throw new Error(message + upstream + " (HTTP " + response.status + ").");
    }
    if (data.status !== "comparison_generated") {
      throw new Error(data.message || "A comparison could not be generated.");
    }

    if (data.dataRetrieved === true) {
      setStatus("Product information was retrieved. Review the evidence and limitations before making a purchase decision.", "success");
    } else {
      setStatus("The request completed, but the available page data could not be verified well enough for a reliable recommendation.", "info");
    }
    renderResults(data);
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    setStatus("Comparison failed: " + (error?.message || "Unexpected service error."), "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Compare products";
  }
});

productList.append(createProductRow(), createProductRow());
refreshProductRows();
