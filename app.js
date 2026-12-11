// Número de WhatsApp con código de país, sin espacios ni signo +.
const WHATSAPP = "523141747346";

const grid = document.getElementById("product-grid");
const categories = document.getElementById("categories");
const search = document.getElementById("search");
const drawer = document.getElementById("cart-drawer");
const backdrop = document.getElementById("drawer-backdrop");
const cartItems = document.getElementById("cart-items");
const checkout = document.getElementById("checkout");
const cartFeedback = document.getElementById("cart-feedback");
const statusMessage = document.getElementById("status-message");
const whatsappFallback = document.getElementById("whatsapp-fallback");
const cart = new Map();
const currency = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
let activeCategory = "Principales";
let previousFocus = null;

function normalized(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderCategories() {
  categories.replaceChildren();
  ["Principales", "Todos"].forEach(category => {
    const button = element("button", `category-button${category === activeCategory ? " active" : ""}`, category);
    button.type = "button";
    button.setAttribute("aria-pressed", String(category === activeCategory));
    button.addEventListener("click", () => {
      activeCategory = category;
      renderCategories();
      renderProducts();
      categories.querySelector(".active").focus();
    });
    categories.append(button);
  });
  const label = element("label", "category-select");
  label.append(element("span", "sr-only", "Elegir categoría"));
  const select = element("select");
  const placeholder = element("option", "", "Más categorías");
  placeholder.value = "";
  placeholder.disabled = true;
  select.append(placeholder);
  [...new Set(PRODUCTOS.map(product => product.categoria))]
    .sort((a, b) => a.localeCompare(b, "es"))
    .forEach(category => {
      const option = element("option", "", category);
      option.value = category;
      select.append(option);
    });
  select.value = ["Principales", "Todos"].includes(activeCategory) ? "" : activeCategory;
  select.addEventListener("change", () => {
    activeCategory = select.value;
    renderCategories();
    renderProducts();
    categories.querySelector("select").focus();
  });
  label.append(select);
  categories.append(label);
}

function productLabel(product) {
  return product.presentacion ? `${product.nombre}, ${product.presentacion}` : product.nombre;
}

function renderProducts() {
  const query = normalized(search.value.trim());
  const visible = PRODUCTOS.filter(product =>
    (activeCategory === "Todos" || (activeCategory === "Principales" ? product.principal : product.categoria === activeCategory)) &&
    normalized(`${product.nombre} ${product.categoria} ${product.presentacion} ${product.clave}`).includes(query)
  );
  grid.replaceChildren();
  document.getElementById("results-count").textContent = `${visible.length} ${visible.length === 1 ? "producto" : "productos"}`;
  document.getElementById("empty-search").hidden = visible.length > 0;
  visible.forEach(product => {
    const card = element("article", "product-card");
    const picture = element("div", "product-image");
    const placeholder = element("div", "product-placeholder");
    let credit;
    placeholder.setAttribute("aria-hidden", "true");
    if (product.imagen) {
      const image = element("img");
      image.src = product.imagen;
      image.alt = product.nombre;
      image.loading = "lazy";
      image.addEventListener("error", () => {
        image.replaceWith(placeholder);
        if (credit) credit.hidden = true;
      });
      picture.append(image);
      if (product.creditoImagen || product.imagenRepresentativa) {
        credit = element("p", "image-credit");
        if (product.imagenRepresentativa) {
          credit.append("Imagen ilustrativa: la marca, el aroma y la presentación pueden variar. ");
        }
        if (product.creditoImagen) {
          const source = element("a", "", `${product.creditoImagen.autor} / Open Products Facts`);
          source.href = product.creditoImagen.fuente;
          source.target = "_blank";
          source.rel = "noopener noreferrer";
          const license = element("a", "", "CC BY-SA 3.0");
          license.href = "https://creativecommons.org/licenses/by-sa/3.0/deed.es";
          license.target = "_blank";
          license.rel = "noopener noreferrer";
          credit.append("Foto recortada: ", source, " · ", license, ".");
          if (!product.imagenRepresentativa) credit.append(" La presentación puede variar.");
        }
      }
    } else {
      picture.append(placeholder);
    }
    picture.append(element("span", "product-tag", product.categoria));
    const info = element("div", "product-info");
    const button = element("button", "add-button");
    button.type = "button";
    button.dataset.productId = product.id;
    button.setAttribute("aria-label", `Agregar ${productLabel(product)} a mi lista`);
    updateAddButton(button);
    button.addEventListener("click", () => {
      cart.set(product.id, (cart.get(product.id) || 0) + 1);
      resetCheckoutNotice();
      renderCart();
      cartFeedback.textContent = `${productLabel(product)}: ${cart.get(product.id)} en tu lista.`;
    });
    info.append(element("div", "product-meta", product.categoria), element("h3", "product-name", product.nombre));
    if (product.presentacion) info.append(element("p", "product-presentation", product.presentacion));
    info.append(element("p", "product-price", `${currency.format(product.precio)} MXN`), button);
    card.append(picture);
    if (credit) card.append(credit);
    card.append(info);
    grid.append(card);
  });
}

function updateAddButton(button) {
  const quantity = cart.get(button.dataset.productId) || 0;
  button.textContent = quantity ? `+ Agregar otro · ${quantity} en tu lista` : "+ Agregar a mi lista";
  button.classList.toggle("has-items", quantity > 0);
}

function resetCheckoutNotice() {
  whatsappFallback.hidden = true;
  statusMessage.textContent = "";
}

function renderCart() {
  cartItems.replaceChildren();
  let total = 0;
  if (cart.size === 0) {
    cartItems.append(element("p", "cart-empty", "Tu lista está vacía. Agrega productos del catálogo para comenzar."));
  }
  PRODUCTOS.filter(product => cart.has(product.id)).forEach(product => {
    const quantity = cart.get(product.id);
    total += quantity;
    const row = element("div", "cart-item");
    row.dataset.productId = product.id;
    const details = element("div");
    details.append(element("h3", "", productLabel(product)), element("p", "", `${currency.format(product.precio)} MXN c/u`));
    const actions = element("div", "cart-item-actions");
    const control = element("div", "quantity-control");
    const decrease = element("button", "", "−");
    decrease.type = "button";
    decrease.setAttribute("aria-label", `Disminuir cantidad de ${productLabel(product)}`);
    decrease.addEventListener("click", () => updateQuantity(product.id, quantity - 1, "decrease"));
    const count = element("span", "", String(quantity));
    count.setAttribute("aria-label", `Cantidad: ${quantity}`);
    const increase = element("button", "", "+");
    increase.type = "button";
    increase.setAttribute("aria-label", `Aumentar cantidad de ${productLabel(product)}`);
    increase.addEventListener("click", () => updateQuantity(product.id, quantity + 1, "increase"));
    const remove = element("button", "remove-item", "×");
    remove.type = "button";
    remove.setAttribute("aria-label", `Quitar ${productLabel(product)}`);
    remove.addEventListener("click", () => updateQuantity(product.id, 0));
    control.append(decrease, count, increase);
    actions.append(control, remove);
    row.append(details, actions);
    cartItems.append(row);
  });
  document.querySelectorAll("[data-cart-count]").forEach(node => { node.textContent = total; });
  grid.querySelectorAll(".add-button").forEach(updateAddButton);
  document.getElementById("cart-total").textContent = total;
  checkout.disabled = total === 0;
}

function updateQuantity(id, quantity, action) {
  if (quantity <= 0) cart.delete(id);
  else cart.set(id, quantity);
  resetCheckoutNotice();
  renderCart();
  const row = [...cartItems.querySelectorAll(".cart-item")].find(item => item.dataset.productId === id);
  const button = row && row.querySelectorAll(".quantity-control button")[action === "increase" ? 1 : 0];
  (button || document.getElementById("close-cart")).focus();
}

function openCart() {
  if (drawer.classList.contains("open")) return;
  previousFocus = document.activeElement;
  backdrop.hidden = false;
  drawer.inert = false;
  drawer.setAttribute("aria-hidden", "false");
  drawer.classList.add("open");
  document.body.classList.add("drawer-open");
  document.getElementById("close-cart").focus();
}

function closeCart() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  drawer.inert = true;
  backdrop.hidden = true;
  document.body.classList.remove("drawer-open");
  if (previousFocus) previousFocus.focus();
}

document.querySelectorAll("[data-open-cart]").forEach(button => button.addEventListener("click", openCart));
document.getElementById("close-cart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", event => {
  if (!drawer.classList.contains("open")) return;
  if (event.key === "Escape") closeCart();
  if (event.key === "Tab") {
    const focusable = [...drawer.querySelectorAll("button:not(:disabled), a[href]:not([hidden])")];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
search.addEventListener("input", () => {
  if (search.value.trim() && activeCategory === "Principales") {
    activeCategory = "Todos";
    renderCategories();
  }
  renderProducts();
});

function pdfText(value) {
  return value.replace(/[^\x20-\xff]/g, "?").replace(/[\\()]/g, "\\$&");
}

function wrapLine(text, maxLength) {
  const lines = [];
  let remaining = text;
  while (remaining.length > maxLength) {
    let breakAt = remaining.lastIndexOf(" ", maxLength);
    if (breakAt < 1) breakAt = maxLength;
    lines.push(remaining.slice(0, breakAt));
    remaining = remaining.slice(breakAt).trimStart();
  }
  lines.push(remaining);
  return lines;
}

function createPdf(items) {
  const pages = [[]];
  items.forEach(({ product, quantity }, index) => {
    const lines = wrapLine(`${index + 1}. ${productLabel(product)}`, 40);
    lines.push(`Precio unitario: ${currency.format(product.precio)} MXN`);
    if (lines.length <= 22 && pages[pages.length - 1].length + lines.length > 22) pages.push([]);
    lines.forEach((line, lineIndex) => {
      if (pages[pages.length - 1].length === 22) pages.push([]);
      pages[pages.length - 1].push({ line, quantity: lineIndex === 0 ? String(quantity) : "" });
    });
  });
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pages.map((_, i) => `${5 + i * 2} 0 R`).join(" ")}] /Count ${pages.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"
  ];
  const text = (font, size, x, y, value, color) =>
    `BT ${color} rg /${font} ${size} Tf ${x} ${y} Td (${pdfText(value)}) Tj ET`;
  const navy = "0.09 0.11 0.278";
  const teal = "0.043 0.478 0.459";
  const mint = "0.396 0.698 0.659";
  const white = "1 1 1";
  pages.forEach((pageRows, index) => {
    const commands = [
      `${navy} rg 0 738 595 104 re f`,
      `${teal} rg 0 733 595 5 re f`,
      `${mint} rg 42 781 5 31 re f`,
      text("F2", 19, 57, 796, "BRISSA DEL PUERTO", white),
      text("F1", 10, 58, 778, "Soluciones de limpieza", "0.78 0.91 0.90"),
      text("F2", 20, 42, 702, "Lista para cotización", navy),
      text("F1", 10, 42, 683, "Productos, precios unitarios y cantidades solicitados", "0.35 0.39 0.48"),
      "0.91 0.96 0.96 rg 42 648 511 25 re f",
      text("F2", 9, 53, 656, "PRODUCTO Y PRESENTACIÓN", teal),
      text("F2", 9, 491, 656, "CANT.", teal),
      ...pageRows.flatMap((row, rowIndex) => {
        const y = 632 - rowIndex * 22;
        const background = rowIndex % 2 === 0 ? [`0.97 0.98 0.99 rg 42 ${y - 7} 511 22 re f`] : [];
        return [
          ...background,
          text("F1", 10, 53, y, row.line, navy),
          text("F2", 10, 502, y, row.quantity, teal)
        ];
      }),
      `0.48 0.53 0.72 RG 0.6 w 42 87 m 553 87 l S`,
      text("F1", 9, 42, 68, "Precios y disponibilidad sujetos a confirmación.", "0.35 0.39 0.48"),
      text("F1", 9, 480, 68, `Página ${index + 1} de ${pages.length}`, "0.35 0.39 0.48")
    ].join("\n");
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + index * 2} 0 R >>`);
    objects.push(`<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`);
  });
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(offset => { pdf += `${String(offset).padStart(10, "0")} 00000 n \n`; });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([Uint8Array.from(pdf, char => char.charCodeAt(0))], { type: "application/pdf" });
}

checkout.addEventListener("click", () => {
  const items = PRODUCTOS.filter(product => cart.has(product.id)).map(product => ({ product, quantity: cart.get(product.id) }));
  if (!items.length) return;
  const message = "¡Hola! Me gustaría solicitar una cotización. Adjunto mi lista de productos en PDF.";
  const whatsappUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  whatsappFallback.href = whatsappUrl;
  whatsappFallback.hidden = false;
  try {
    const url = URL.createObjectURL(createPdf(items));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cotizacion-brissa-del-puerto.pdf";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    statusMessage.textContent = "Se inició la descarga del PDF. Adjunta el archivo en WhatsApp antes de enviar tu mensaje.";
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  } catch (error) {
    console.error("No se pudo generar la cotización:", error);
    statusMessage.textContent = "No se pudo generar el PDF. Inténtalo de nuevo o contáctanos por WhatsApp.";
  }
});

renderCategories();
renderProducts();
renderCart();
