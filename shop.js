const CART_KEY = "luxera-cart";
const WHATSAPP_NUMBER = "2347077863634";

function readCart() {
  try {
    const storedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (!Array.isArray(storedCart)) {
      throw new Error("Saved cart data is not a list.");
    }
    return storedCart.filter((item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.price === "number" &&
      Number.isFinite(item.price) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );
  } catch (error) {
    console.error("Could not read the saved cart.", error);
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    return true;
  } catch (error) {
    console.error("Could not save the cart.", error);
    window.alert("Your cart could not be saved in this browser. Please check your browser storage settings.");
    return false;
  }
}

function formatPrice(amount) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

function updateCartCounts(cart) {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll(".cart-count").forEach((element) => {
    element.textContent = count;
  });
}

function productDetails(article) {
  const photo = article.querySelector(".product-photo");
  const photoClass = [...photo.classList].find((className) => /^photo-\d+$/.test(className));
  const name = article.querySelector(".product-details h3")?.textContent.trim();
  const variant = article.querySelector(".product-details p")?.textContent.trim();
  const priceText = article.querySelector(".product-details strong")?.textContent || "";
  const price = Number(priceText.replace(/[^\d]/g, ""));

  if (!photoClass || !name || !Number.isSafeInteger(price) || price <= 0) {
    return null;
  }

  return {
    id: photoClass,
    name,
    variant: variant || "",
    price,
    imageClass: photoClass
  };
}

function setupProductButtons() {
  document.querySelectorAll(".product-photo").forEach((photo) => {
    const article = photo.closest("article");
    const details = article && productDetails(article);
    if (!article || !details) {
      return;
    }

    article.classList.add("product");
    const button = document.createElement("button");
    button.className = "add-to-cart";
    button.type = "button";
    button.textContent = "Add to cart";
    button.addEventListener("click", () => {
      const cart = readCart();
      const existing = cart.find((item) => item.id === details.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({ ...details, quantity: 1 });
      }

      if (saveCart(cart)) {
        updateCartCounts(cart);
        button.textContent = "Added to cart";
        window.setTimeout(() => {
          button.textContent = "Add to cart";
        }, 1200);
      }
    });
    article.querySelector(".product-details").append(button);
  });
}

function setupSlideshow() {
  const slideshow = document.querySelector(".collection-slideshow");
  if (!slideshow) {
    return;
  }

  const products = [...document.querySelectorAll(".product-grid > article")]
    .map(productDetails)
    .filter(Boolean);
  if (products.length === 0) {
    return;
  }

  const image = slideshow.querySelector(".slideshow-image");
  const title = slideshow.querySelector(".slideshow-title");
  const variant = slideshow.querySelector(".slideshow-variant");
  const counter = slideshow.querySelector(".slideshow-counter");
  const progress = slideshow.querySelector(".slideshow-progress span");
  let currentSlide = 0;
  let autoplay;

  function showSlide(index) {
    currentSlide = (index + products.length) % products.length;
    const product = products[currentSlide];
    image.className = `slideshow-image ${product.imageClass}`;
    image.setAttribute("aria-label", `${product.name}, ${product.variant}`);
    title.textContent = product.name;
    variant.textContent = product.variant;
    counter.textContent = `${String(currentSlide + 1).padStart(2, "0")} / ${String(products.length).padStart(2, "0")}`;
    progress.style.transform = `scaleX(${(currentSlide + 1) / products.length})`;
  }

  function startAutoplay() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || products.length < 2 || autoplay) {
      return;
    }
    autoplay = window.setInterval(() => showSlide(currentSlide + 1), 4500);
  }

  function stopAutoplay() {
    window.clearInterval(autoplay);
    autoplay = undefined;
  }

  slideshow.querySelector(".slide-prev").addEventListener("click", () => showSlide(currentSlide - 1));
  slideshow.querySelector(".slide-next").addEventListener("click", () => showSlide(currentSlide + 1));
  slideshow.addEventListener("mouseenter", stopAutoplay);
  slideshow.addEventListener("mouseleave", startAutoplay);
  slideshow.addEventListener("focusin", stopAutoplay);
  slideshow.addEventListener("focusout", (event) => {
    if (!slideshow.contains(event.relatedTarget)) {
      startAutoplay();
    }
  });

  showSlide(0);
  startAutoplay();
}

function renderCart() {
  const container = document.querySelector("#cart-items");
  if (!container) {
    return;
  }

  const cart = readCart();
  container.replaceChildren();
  updateCartCounts(cart);

  if (cart.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-cart";
    emptyMessage.textContent = "Your cart is empty. Browse the collection to add something you love.";
    container.append(emptyMessage);
  }

  let subtotal = 0;
  cart.forEach((item) => {
    subtotal += item.price * item.quantity;

    const row = document.createElement("article");
    row.className = "cart-item";

    const image = document.createElement("div");
    image.className = `cart-item-image ${item.imageClass}`;
    image.setAttribute("aria-hidden", "true");

    const description = document.createElement("div");
    description.className = "cart-item-description";
    const name = document.createElement("h3");
    name.textContent = item.name;
    const variant = document.createElement("p");
    variant.textContent = item.variant;
    const unitPrice = document.createElement("strong");
    unitPrice.textContent = formatPrice(item.price);
    description.append(name, variant, unitPrice);

    const controls = document.createElement("div");
    controls.className = "cart-item-controls";
    const quantity = document.createElement("label");
    quantity.className = "quantity-control";
    quantity.append(document.createTextNode("Qty "));
    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.max = "99";
    quantityInput.value = item.quantity;
    quantityInput.setAttribute("aria-label", `Quantity for ${item.name}`);
    quantityInput.addEventListener("change", () => {
      const nextQuantity = Number(quantityInput.value);
      if (!Number.isInteger(nextQuantity) || nextQuantity < 1 || nextQuantity > 99) {
        quantityInput.value = item.quantity;
        return;
      }
      const updatedCart = readCart().map((entry) =>
        entry.id === item.id ? { ...entry, quantity: nextQuantity } : entry
      );
      if (saveCart(updatedCart)) {
        renderCart();
      }
    });
    quantity.append(quantityInput);

    const lineTotal = document.createElement("strong");
    lineTotal.textContent = formatPrice(item.price * item.quantity);
    const removeButton = document.createElement("button");
    removeButton.className = "remove-item";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${item.name} from cart`);
    removeButton.addEventListener("click", () => {
      const updatedCart = readCart().filter((entry) => entry.id !== item.id);
      if (saveCart(updatedCart)) {
        renderCart();
      }
    });
    controls.append(quantity, lineTotal, removeButton);

    row.append(image, description, controls);
    container.append(row);
  });

  document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
  const submitButton = document.querySelector("#submit-order");
  if (submitButton) {
    submitButton.disabled = cart.length === 0;
  }
}

function setupOrderForm() {
  const form = document.querySelector("#order-form");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const cart = readCart();
    const message = document.querySelector("#order-message");
    if (cart.length === 0) {
      message.textContent = "Add at least one item to your cart before placing an order.";
      return;
    }

    const formData = new FormData(form);
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const lines = [
      "Hello LuxEra, I would like to place this order:",
      "",
      ...cart.map((item) =>
        `- ${item.name}${item.variant ? ` (${item.variant})` : ""} x${item.quantity} - ${formatPrice(item.price * item.quantity)}`
      ),
      "",
      `Subtotal: ${formatPrice(subtotal)}`,
      `Name: ${formData.get("name")}`,
      `Phone: ${formData.get("phone")}`,
      `Delivery address: ${formData.get("address")}`
    ];
    const note = String(formData.get("note") || "").trim();
    if (note) {
      lines.push(`Order note: ${note}`);
    }

    window.location.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  });
}

const initialCart = readCart();
updateCartCounts(initialCart);
setupProductButtons();
setupSlideshow();
renderCart();
setupOrderForm();
