// Food Dataset Matching Carousel Items (mapped to backend menu IDs)
const menuItems = [
  {
    menuId: 1,
    category: "SMASH BURGER",
    title: "Classic Beef Burger",
    desc: "A mouth-watering, juicy beef patty stacked with fresh lettuce, tomatoes, melted cheddar cheese, and signature sauce between toasted artisan buns.",
    price: "349",
    calories: "620 kcal",
    protein: "34g",
    prepTime: "12 min",
    isHot: true,
    glow: "radial-gradient(circle, rgba(209, 123, 56, 0.24), transparent 65%)",
    image: "./img/img 2.png"
  },
  {
    menuId: 6,
    category: "ARTISAN PIZZA",
    title: "Classic Cheese Pizza",
    desc: "Freshly baked thin crust pizza topped with rich tomato passata, creamy melted mozzarella cheese, fresh cherry tomatoes, and aromatic basil leaves.",
    price: "249",
    calories: "540 kcal",
    protein: "22g",
    prepTime: "15 min",
    isHot: true,
    glow: "radial-gradient(circle, rgba(230, 81, 0, 0.22), transparent 65%)",
    image: "./img/img 3.png"
  },
  {
    menuId: 4,
    category: "LOADED FRIES",
    title: "Crispy French Fries",
    desc: "Golden crunchy fries loaded with savory seasonings, rich melted cheese sauce, topped with crispy bacon bits and drizzled garlic mayo.",
    price: "249",
    calories: "480 kcal",
    protein: "14g",
    prepTime: "8 min",
    isHot: true,
    glow: "radial-gradient(circle, rgba(212, 163, 7, 0.24), transparent 65%)",
    image: "./img/img 4.png"
  },
  {
    menuId: 8,
    category: "THICK SHAKE",
    title: "Creamy Chocolate Shake",
    desc: "Rich dark chocolate milkshake topped with fluffy whipped cream, chocolate drizzle, crushed cookies, and a crispy wafer stick.",
    price: "349",
    calories: "490 kcal",
    protein: "12g",
    prepTime: "5 min",
    isHot: false,
    glow: "radial-gradient(circle, rgba(94, 53, 177, 0.22), transparent 65%)",
    image: "./img/img 5.png"
  },
  {
    menuId: 10,
    category: "BERRY SHAKE",
    title: "Fresh Strawberry Shake",
    desc: "Delightfully sweet strawberry milkshake blended with fresh organic strawberries, topped with whipped cream and strawberry syrup.",
    price: "199",
    calories: "360 kcal",
    protein: "10g",
    prepTime: "5 min",
    isHot: false,
    glow: "radial-gradient(circle, rgba(211, 47, 47, 0.2), transparent 65%)",
    image: "./img/img 6.png"
  },
  {
    menuId: 11,
    category: "PISTA SHAKE",
    title: "Creamy Pista Shake",
    desc: "Authentic pistachio milkshake rich in flavor, topped with whipped cream, roasted crushed pistachios, and pistachio drizzle.",
    price: "219",
    calories: "410 kcal",
    protein: "13g",
    prepTime: "5 min",
    isHot: false,
    glow: "radial-gradient(circle, rgba(46, 125, 50, 0.22), transparent 65%)",
    image: "./img/img 7.png"
  }
];

let currentIndex = 0;

document.addEventListener("DOMContentLoaded", function () {
  const heroSection = document.getElementById("home");
  const itemCategory = document.getElementById("itemCategory");
  const itemTitle = document.getElementById("itemTitle");
  const itemDesc = document.getElementById("itemDesc");
  const itemPrice = document.getElementById("itemPrice");
  const itemCalories = document.getElementById("itemCalories");
  const itemProtein = document.getElementById("itemProtein");
  const itemPrepTime = document.getElementById("itemPrepTime");
  const itemImg = document.getElementById("itemImg");
  const foodGlow = document.getElementById("foodGlow");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const heroImageBox = document.getElementById("heroImageBox");
  const heroProgress = document.getElementById("heroProgress");

  const smartItems = Array.from(document.querySelectorAll(".hero-section .smart-item"));
  let isTransitioning = false;
  let autoPlayTimer = null;
  const AUTOPLAY_MS = 5500;

  function renderProgressDots(activeIdx) {
    if (!heroProgress) return;
    heroProgress.innerHTML = menuItems
      .map(
        (item, idx) =>
          `<button type="button" class="hero-progress-dot border-0 p-0 ${idx === activeIdx ? "active" : ""}" data-slide="${idx}" aria-label="Show ${item.title}"></button>`
      )
      .join("");

    heroProgress.querySelectorAll(".hero-progress-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = Number(dot.dataset.slide);
        if (target === currentIndex || isTransitioning) return;
        const dir = target > currentIndex ? "next" : "prev";
        currentIndex = target;
        updateSlide(currentIndex, dir);
        restartAutoPlay();
      });
    });
  }

  function applySlideContent(slide) {
    if (itemCategory) itemCategory.textContent = slide.category;
    if (itemTitle) itemTitle.textContent = slide.title;
    if (itemDesc) itemDesc.textContent = slide.desc;
    if (itemPrice) itemPrice.textContent = `₹ ${slide.price}`;
    if (itemCalories) itemCalories.textContent = slide.calories;
    if (itemProtein) itemProtein.textContent = slide.protein;
    if (itemPrepTime) itemPrepTime.textContent = slide.prepTime;
    if (itemImg) {
      itemImg.src = slide.image;
      itemImg.alt = slide.title;
    }
    if (foodGlow && slide.glow) {
      foodGlow.style.background = slide.glow;
    }
    if (heroImageBox) {
      heroImageBox.classList.toggle("no-steam", !slide.isHot);
    }
  }

  // Smart Animate directional spring transition
  function updateSlide(index, direction = "next") {
    if (!itemTitle || !itemDesc || !itemImg || isTransitioning) return;
    isTransitioning = true;

    const outClass = direction === "prev" ? "smart-out-prev" : "smart-out-next";
    const inClass = direction === "prev" ? "smart-in-prev" : "smart-in-next";
    const imgOutClass = direction === "prev" ? "smart-img-out-prev" : "smart-img-out-next";
    const imgInClass = direction === "prev" ? "smart-img-in-prev" : "smart-img-in-next";

    smartItems.forEach((el) => el.classList.add(outClass));
    itemImg.classList.remove("floating");
    itemImg.classList.add(imgOutClass);

    setTimeout(() => {
      applySlideContent(menuItems[index]);
      renderProgressDots(index);

      smartItems.forEach((el) => {
        el.classList.remove(outClass);
        el.classList.add(inClass);
      });
      itemImg.classList.remove(imgOutClass);
      itemImg.classList.add(imgInClass);

      // Force reflow so the browser cleanly animates from incoming keyframe to rest
      void itemImg.offsetWidth;

      requestAnimationFrame(() => {
        smartItems.forEach((el) => el.classList.remove(inClass));
        itemImg.classList.remove(imgInClass);

        setTimeout(() => {
          itemImg.classList.add("floating");
          isTransitioning = false;
        }, 560);
      });
    }, 260);
  }

  function goNext() {
    currentIndex = (currentIndex + 1) % menuItems.length;
    updateSlide(currentIndex, "next");
  }

  function goPrev() {
    currentIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
    updateSlide(currentIndex, "prev");
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoPlayTimer = setInterval(() => {
      if (!document.hidden && !isTransitioning) {
        goNext();
      }
    }, AUTOPLAY_MS);
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function restartAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      goNext();
      restartAutoPlay();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      goPrev();
      restartAutoPlay();
    });
  }

  if (heroSection) {
    heroSection.addEventListener("mouseenter", () => {
      heroSection.classList.add("is-paused");
      stopAutoPlay();
    });
    heroSection.addEventListener("mouseleave", () => {
      heroSection.classList.remove("is-paused");
      startAutoPlay();
    });

    // Touch swipe support for mobile Smart Animate
    let touchStartX = 0;
    heroSection.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    heroSection.addEventListener(
      "touchend",
      (e) => {
        const deltaX = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(deltaX) > 45) {
          if (deltaX < 0) goNext();
          else goPrev();
          restartAutoPlay();
        }
      },
      { passive: true }
    );
  }

  // 3D Tilt & Mouse Parallax on Hero Image Box
  if (heroImageBox) {
    heroImageBox.addEventListener("mousemove", (e) => {
      const rect = heroImageBox.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroImageBox.classList.add("tilting");
      if (itemImg) {
        itemImg.style.transform = `perspective(1000px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
      }
    });

    heroImageBox.addEventListener("mouseleave", () => {
      heroImageBox.classList.remove("tilting");
      if (itemImg) {
        itemImg.style.transform = "";
      }
    });
  }

  // Hero Order Now Button -> adds featured item and opens quick cart
  const heroOrderBtn = document.getElementById("heroOrderBtn");
  if (heroOrderBtn) {
    heroOrderBtn.addEventListener("click", async () => {
      const currentSlide = menuItems[currentIndex];
      if (currentSlide && currentSlide.menuId) {
        await addToCart(currentSlide.menuId, 1);
        const drawerEl = document.getElementById("cartDrawer");
        if (drawerEl && window.bootstrap) {
          window.bootstrap.Offcanvas.getOrCreateInstance(drawerEl).show();
        }
      }
    });
  }

  applySlideContent(menuItems[0]);
  renderProgressDots(0);
  startAutoPlay();
});


// ===================================================
// 1. MENU DATA SOURCE
// ===================================================
const ALL_MENU_ITEMS = [
  {
    id: 1,
    title: "Double Bacon Smash",
    category: "burgers",
    badge: "Bestseller",
    badgeClass: "",
    desc: "Two grass-fed smashed patties, crispy smoked bacon, double American cheese, caramelized onions & house sauce.",
    price: "349",
   image: "./img/img 8.png"
  },
  {
    id: 2,
    title: "Spicy Jalapeno Crunch",
    category: "burgers",
    badge: "Spicy",
    badgeClass: "spicy",
    desc: "Double smashed patties, pepper jack, grilled jalapenos, crispy onion straw crunch, and spicy chipotle mayo.",
    price: "299",
    image: "./img/img 9.png"
  },
  {
    id: 3,
    title: "Truffle Mushroom Melt",
    category: "burgers",
    badge: "Chef Choice",
    badgeClass: "chef",
    desc: "Single smash patty, sauteed wild mushrooms, swiss cheese, and aioli truffle garlic on a roasted brioche.",
    price: "329",
    image: "./img/img 10.png"
  },
  {
    id: 4,
    title: "Animal Loaded Fries",
    category: "fries",
    badge: "Popular",
    badgeClass: "",
    desc: "Handcut waffle fries topped with liquid cheddar, grilled chopped onions, bacon bits & smash sauce drizzle.",
    price: "249",
    image: "./img/img 21.png"
  },
  {
    id: 5,
    title: "Truffle Parmesan Fries",
    category: "fries",
    badge: "Crispy",
    badgeClass: "crispy",
    desc: "Skin-on skinny fries tossed in white truffle oil, grated parmesan cheese, and fresh parsley.",
    price: "279",
    image: "./img/img 12.png"
  },
  {
    id: 6,
    title: "Margherita Pizza",
    category: "pizzas",
    badge: "Bestseller",
    badgeClass: "",
    desc: "A classic Italian-style pizza with rich tomato sauce, creamy mozzarella, fresh basil, and perfectly baked golden crust.",
    price: "249",
    image: "./img/img 13.png"
  },
  {
    id: 7,
    title: "Pepperoni Pizza",
    category: "pizzas",
    badge: "Bestseller",
    badgeClass: "",
    desc: "A delicious pizza topped with rich tomato sauce, melted mozzarella, and spicy pepperoni slices. Baked until crispy and cheesy.",
    price: "299",
    image: "./img/img 14.png"
  },
  {
    id: 8,
    title: "Nutella Overload Shake",
    category: "shakes",
    badge: "Ultra Thick",
    badgeClass: "thick",
    desc: "Whole milk gelato blended with heavy Nutella, topped with chocolate drizzle and brownie crumbles.",
    price: "349",
    image: "./img/img 15.png"
  },
  {
    id: 9,
    title: "Salted Caramel Pretzel Shake",
    category: "shakes",
    badge: "Bestseller",
    badgeClass: "",
    desc: "Vanilla bean gelato churned with salted butter caramel and crunchy crushed pretzels.",
    price: "249",
    image: "./img/img 16.png"
  },
  {
    id: 10,
    title: "Strawberry Bliss Shake",
    category: "shakes",
    badge: "Bestseller",
    badgeClass: "",
    desc: "A creamy and refreshing shake blended with sweet strawberries, chilled milk, and ice cream, finished with a smooth strawberry flavor.",
    price: "199",
    image: "./img/img 17.png"
  },
  {
    id: 11,
    title: "Pista Crunch Shake",
    category: "shakes",
    badge: "Bestseller",
    badgeClass: "",
    desc: "A rich and creamy pistachio shake blended with chilled milk and premium pistachios, offering a smooth, nutty flavor with a deliciously refreshing blend.",
    price: "219",
    image: "./img/img 18.png"
  },
  {
    id: 12,
    title: "The Ultimate Smash Combo",
    category: "combos",
    badge: "Save 15%",
    badgeClass: "save",
    desc: "Includes Double Bacon Smash + Animal Loaded Fries + Choice of Classic Milkshake.",
    price: "489",
    image:"./img/img 19.png"
  }
];

// ===================================================
// 2. ABOUT US SECTION DATA
// ===================================================
const ABOUT_DATA_CONFIG = {
  title: "About Us",
  image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&auto=format&fit=crop&q=80",
  paragraphs: [
    "Welcome to Neon Nectar, where great taste meets a vibrant and modern experience. We are a food and beverage brand dedicated to serving delicious favorites made to satisfy every craving. Our goal is to bring together great food, refreshing drinks, and a memorable dining experience in one place.",
    "From juicy burgers and cheesy pizzas to crispy French fries and creamy shakes, our menu offers a variety of flavorful choices for every mood. Whether you're looking for a quick snack, a filling meal, or a refreshing drink, Neon Nectar has something delicious waiting for you.",
    "We believe that good food starts with quality ingredients and great preparation. Every item on our menu is carefully prepared to deliver a delicious combination of taste, freshness, and presentation. We also focus on creating a welcoming and enjoyable experience that makes every visit special."
  ]
};

// ===================================================
// 3. UI RENDER FUNCTIONS
// ===================================================

// Render About Us Card
function renderAboutCard() {
  const container = document.getElementById("about-card");
  if (!container) return;

  const imageHTML = `
    <div class="about-image-wrapper">
      <img src="${ABOUT_DATA_CONFIG.image}" alt="${ABOUT_DATA_CONFIG.title}" />
    </div>
  `;

  const paragraphsHTML = ABOUT_DATA_CONFIG.paragraphs
    .map(p => `<p>${p}</p>`)
    .join("");

  const contentHTML = `
    <div class="about-content-wrapper">
      <h2>${ABOUT_DATA_CONFIG.title}</h2>
      ${paragraphsHTML}
    </div>
  `;

  container.innerHTML = imageHTML + contentHTML;
}

// Render Filtered Menu Items to Grid
function renderMenuItems(itemsToDisplay) {
  const menuGrid = document.getElementById('menu-grid');
  if (!menuGrid) return;

  const wishSet = new Set(appState.wishlist.itemIds || []);
  const cartMap = new Map((appState.cart.items || []).map(c => [c.id, c.quantity]));

  menuGrid.innerHTML = itemsToDisplay.map(item => {
    const isWishlisted = wishSet.has(item.id);
    const qtyInCart = cartMap.get(item.id) || 0;
    return `
      <article class="menu-card">
        <div class="card-image-container">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          <span class="badge ${escapeHtml(item.badgeClass)}">${escapeHtml(item.badge)}</span>
          <button
            type="button"
            class="wishlist-heart-btn ${isWishlisted ? 'active' : ''}"
            onclick="toggleWishlist(${item.id})"
            aria-label="${isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}"
            title="${isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}"
          >
            <i class="${isWishlisted ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
          </button>
        </div>
        <div class="card-content">
          <h3 class="card-title">${escapeHtml(item.title)}</h3>
          <p class="card-description">${escapeHtml(item.desc)}</p>
          <div class="card-footer">
            <span class="card-price">₹ ${item.price}</span>
            <button
              type="button"
              class="add-btn ${qtyInCart > 0 ? 'in-cart' : ''}"
              onclick="addToCart(${item.id}, 1)"
            >
              ${qtyInCart > 0 ? `Added (${qtyInCart}) <i class="fa-solid fa-plus"></i>` : `Add <i class="fa-regular fa-square-plus"></i>`}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

// Category Filter Setup
function setupCategoryFilter() {
  const filterButtons = document.querySelectorAll('.tab-btn');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      appState.activeCategory = btn.dataset.category || 'all';
      renderCurrentCategory();
    });
  });
}

function renderCurrentCategory() {
  const source = appState.menu.length ? appState.menu : ALL_MENU_ITEMS;
  if (appState.activeCategory === 'all') {
    renderMenuItems(source);
  } else {
    renderMenuItems(source.filter(item => item.category === appState.activeCategory));
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  renderAboutCard();
  setupCategoryFilter();
  initializeStorefront();
});



// Services Data
const SERVICES_DATA = [
  {
    id: 1,
    icon: "fa-regular fa-clock",
    title: "FAST DELIVERY",
    description: "We deliver your order promptly to your door"
  },
  {
    id: 2,
    icon: "fa-solid fa-cart-shopping",
    title: "ONLINE ORDERING",
    description: "Explore menu & order with ease using our Online Ordering"
  },
  {
    id: 3,
    icon: "fa-solid fa-gift",
    title: "GIFT CARDS",
    description: "Give the gift of exceptional dining with Foodie Gift Cards"
  }
];

// Testimonials Data
const TESTIMONIALS_DATA = [
  {
    id: 1,
    quote: "Everything we tried was absolutely delicious! The burgers were juicy, the fries were crispy, the pizza was cheesy, and the shakes were rich and creamy. Definitely coming back for more!",
    author: "Arjun K.",
    role: "Restaurant Captain",
    image: "./img/img 20.png"
  },
  {
    id: 2,
    quote: "Neon Nectar has the best loaded fries and thickest Nutella shake in town. The vibe is fantastic and delivery was super quick!",
    author: "Rohan M.",
    role: "Food Blogger",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80"
  },
  {
    id: 3,
    quote: "The truffle mushroom burger is out of this world. Excellent quality, great packaging, and top-tier service every time.",
    author: "Priya S.",
    role: "Regular Customer",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop&q=80"
  }
];

// Render Services
function renderServices() {
  const container = document.getElementById("services-grid");
  if (!container) return;

  container.innerHTML = SERVICES_DATA.map(service => `
    <div class="service-card">
      <div class="service-icon-wrapper">
        <i class="${service.icon}"></i>
      </div>
      <h3 class="service-title">${service.title}</h3>
      <p class="service-desc">${service.description}</p>
    </div>
  `).join('');
}

// Render Testimonial
function renderTestimonial(index) {
  const container = document.getElementById("testimonial-card");
  if (!container) return;

  const data = TESTIMONIALS_DATA[index];

  const dotsHTML = TESTIMONIALS_DATA.map((_, i) => `
    <span class="dot ${i === index ? 'active' : ''}" onclick="switchTestimonial(${i})"></span>
  `).join('');

  container.innerHTML = `
    <div class="testimonial-image-wrapper">
      <img src="${data.image}" alt="${data.author}" />
      <div class="testimonial-dots">
        ${dotsHTML}
      </div>
    </div>
    <div class="testimonial-content-wrapper">
      <div class="quote-icon"><i class="fa-solid fa-quote-left"></i></div>
      <p class="testimonial-text">"${data.quote}"</p>
      <div class="testimonial-divider"></div>
      <h4 class="author-name">${data.author}</h4>
      <span class="author-role">${data.role}</span>
    </div>
  `;
}

function switchTestimonial(index) {
  renderTestimonial(index);
}

// Initialize on Load
document.addEventListener('DOMContentLoaded', () => {
  renderServices();
  renderTestimonial(0);
});


// Form Handling Script
async function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.target;
  const formData = new FormData(form);

  const data = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    message: formData.get("message")
  };

  try {
    const res = await apiFetch("/api/contact", {
      method: "POST",
      body: JSON.stringify(data)
    });
    showToast(res.message || `Thank you ${data.firstName}! Your message has been sent.`, "success");
    form.reset();
  } catch (err) {
    showToast(err.message || "Could not send your message right now.", "error");
  }
}

// ===================================================
// 4. BACKEND API CLIENT & STOREFRONT STATE
// ===================================================
const API_BASE =
  window.location.port === "5000" && window.location.protocol.startsWith("http")
    ? ""
    : "http://127.0.0.1:5000";

const SESSION_STORAGE_KEY = "nn_session_token";

const appState = {
  menu: [...ALL_MENU_ITEMS],
  activeCategory: "all",
  promoCode: "",
  authTab: "login",
  user: null,
  orders: [],
  cart: {
    items: [],
    count: 0,
    subtotal: 0,
    discount: 0,
    deliveryFee: 0,
    freeDeliveryThreshold: 499,
    tax: 0,
    total: 0,
    promoCode: "",
    promoValid: false,
    promoMessage: ""
  },
  wishlist: {
    items: [],
    count: 0,
    itemIds: []
  }
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const iconClass =
    type === "success"
      ? "fa-solid fa-circle-check"
      : type === "error"
      ? "fa-solid fa-circle-exclamation"
      : "fa-solid fa-sparkles";

  const toast = document.createElement("div");
  toast.className = `neon-toast ${type}`;
  toast.innerHTML = `<i class="${iconClass}"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(6px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem(SESSION_STORAGE_KEY);
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  if (token) {
    headers["X-Session-Token"] = token;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include"
  });

  const respToken = response.headers.get("X-Session-Token");
  if (respToken) {
    localStorage.setItem(SESSION_STORAGE_KEY, respToken);
  }

  const payload = await response.json().catch(() => ({}));
  if (payload && payload.sessionToken) {
    localStorage.setItem(SESSION_STORAGE_KEY, payload.sessionToken);
  }

  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status})`);
  }

  return payload;
}

async function initializeStorefront() {
  bindStaticHubEvents();

  try {
    const [menuRes, meRes, cartRes, wishRes] = await Promise.all([
      apiFetch("/api/menu"),
      apiFetch("/api/auth/me"),
      apiFetch(`/api/cart?promo=${encodeURIComponent(appState.promoCode)}`),
      apiFetch("/api/wishlist")
    ]);

    if (menuRes.items && menuRes.items.length) {
      appState.menu = menuRes.items;
    }
    appState.user = meRes.user || null;
    appState.cart = cartRes;
    appState.wishlist = wishRes;

    if (appState.user) {
      await loadAccountOrders();
    }
  } catch (err) {
    console.warn("Backend API unreachable, rendering local menu fallback:", err.message);
    showToast("Start the Python backend (python app.py) to enable Cart, Wishlist & Account sync.", "error");
  }

  renderAllHubSections();
}

function closeAllDrawers() {
  if (!window.bootstrap) return;
  document.querySelectorAll(".offcanvas.show").forEach((el) => {
    window.bootstrap.Offcanvas.getOrCreateInstance(el).hide();
  });
}

function goToMenuFromDrawer() {
  closeAllDrawers();
  document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
}

function bindStaticHubEvents() {
  const moveAllBtn = document.getElementById("moveAllWishlistBtn");
  if (moveAllBtn) {
    moveAllBtn.addEventListener("click", () => moveWishlistToCart(null));
  }

  const clearWishBtn = document.getElementById("clearWishlistBtn");
  if (clearWishBtn) {
    clearWishBtn.addEventListener("click", clearWishlist);
  }

  const clearCartBtn = document.getElementById("clearCartBtn");
  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", clearCart);
  }

  const promoForm = document.getElementById("promo-form");
  if (promoForm) {
    promoForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("promo-input");
      appState.promoCode = (input ? input.value : "").trim().toUpperCase();
      await refreshCart();
    });
  }

  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", handlePlaceOrder);
  }
}

function renderAllHubSections() {
  renderCurrentCategory();
  updateNavbarBadges();
  renderWishlistSection();
  renderCartSection();
  prefillCheckoutFromUser();
  renderAccountSection();
}

function updateNavbarBadges() {
  const cartBadge = document.getElementById("navCartCount");
  const wishBadge = document.getElementById("navWishlistCount");
  const accountBtn = document.getElementById("navAccountBtn");
  const accountDot = document.getElementById("navAccountDot");

  if (cartBadge) {
    const count = appState.cart.count || 0;
    cartBadge.textContent = count;
    cartBadge.classList.toggle("is-zero", count === 0);
  }

  if (wishBadge) {
    const count = appState.wishlist.count || 0;
    wishBadge.textContent = count;
    wishBadge.classList.toggle("is-zero", count === 0);
  }

  if (accountDot) {
    accountDot.classList.toggle("d-none", !appState.user);
  }

  if (accountBtn) {
    accountBtn.title = appState.user
      ? `Account (${appState.user.name})`
      : "Account";
  }
}

// ===================================================
// 5. CART ACTIONS & RENDERING
// ===================================================
async function refreshCart() {
  try {
    appState.cart = await apiFetch(
      `/api/cart?promo=${encodeURIComponent(appState.promoCode)}`
    );
    renderAllHubSections();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function addToCart(itemId, quantity = 1) {
  try {
    const res = await apiFetch("/api/cart/add", {
      method: "POST",
      body: JSON.stringify({
        itemId,
        quantity,
        promoCode: appState.promoCode
      })
    });
    appState.cart = res;
    hideOrderConfirmation();
    renderAllHubSections();
    showToast(res.message || "Added to cart!", "success");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function updateCartQty(itemId, quantity) {
  try {
    appState.cart = await apiFetch("/api/cart/update", {
      method: "PUT",
      body: JSON.stringify({
        itemId,
        quantity,
        promoCode: appState.promoCode
      })
    });
    renderAllHubSections();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function removeFromCart(itemId) {
  try {
    appState.cart = await apiFetch(
      `/api/cart/remove/${itemId}?promo=${encodeURIComponent(appState.promoCode)}`,
      { method: "DELETE" }
    );
    renderAllHubSections();
    showToast("Item removed from cart.", "info");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function clearCart() {
  if (!appState.cart.items.length) return;
  try {
    appState.cart = await apiFetch("/api/cart/clear", { method: "POST" });
    appState.promoCode = "";
    const promoInput = document.getElementById("promo-input");
    if (promoInput) promoInput.value = "";
    renderAllHubSections();
    showToast("Cart cleared.", "info");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderCartSection() {
  const panel = document.getElementById("cart-items-panel");
  const summaryRows = document.getElementById("cart-summary-rows");
  const promoFeedback = document.getElementById("promo-feedback");
  const placeOrderBtn = document.getElementById("placeOrderBtn");
  const clearCartBtn = document.getElementById("clearCartBtn");
  if (!panel || !summaryRows) return;

  const { items, subtotal, discount, deliveryFee, freeDeliveryThreshold, tax, total, promoMessage, promoValid } = appState.cart;

  if (clearCartBtn) {
    clearCartBtn.style.display = items.length ? "inline-flex" : "none";
  }
  if (placeOrderBtn) {
    placeOrderBtn.disabled = items.length === 0;
  }

  if (promoFeedback) {
    promoFeedback.textContent = promoMessage || "";
    promoFeedback.className = "promo-feedback" + (promoMessage ? (promoValid ? " valid" : " invalid") : "");
  }

  const checkoutWrapper = document.getElementById("cart-checkout-wrapper");
  if (checkoutWrapper) {
    checkoutWrapper.style.display = items.length ? "block" : "none";
  }

  if (!items.length) {
    panel.innerHTML = `
      <div class="hub-empty-state">
        <div class="hub-empty-icon"><i class="fa-solid fa-cart-shopping"></i></div>
        <h3>Your cart is empty</h3>
        <p>Add some smash burgers, loaded fries, or thick shakes from the menu to get started.</p>
        <button type="button" class="hub-btn-secondary" onclick="goToMenuFromDrawer()">Explore Menu</button>
      </div>
    `;
  } else {
    panel.innerHTML = items.map(item => `
      <div class="cart-item-row">
        <img class="cart-item-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />
        <div class="cart-item-info">
          <h4 class="cart-item-title">${escapeHtml(item.title)}</h4>
          <span class="cart-item-unit">₹ ${item.price} each</span>
        </div>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" onclick="updateCartQty(${item.id}, ${item.quantity - 1})" aria-label="Decrease quantity">-</button>
          <span class="qty-value">${item.quantity}</span>
          <button type="button" class="qty-btn" onclick="updateCartQty(${item.id}, ${item.quantity + 1})" aria-label="Increase quantity">+</button>
        </div>
        <div class="cart-line-total">₹ ${item.lineTotal}</div>
        <button type="button" class="cart-remove-btn" onclick="removeFromCart(${item.id})" aria-label="Remove item">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    `).join("");
  }

  const remainingForFree = Math.max(0, freeDeliveryThreshold - Math.max(0, subtotal - discount));
  const deliveryHint =
    subtotal > 0 && deliveryFee > 0
      ? `<div class="summary-row"><span>Add ₹ ${remainingForFree} more for free delivery</span><span></span></div>`
      : "";

  summaryRows.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>₹ ${subtotal}</span></div>
    ${discount > 0 ? `<div class="summary-row discount"><span>Promo Discount (${escapeHtml(appState.cart.promoCode)})</span><span>- ₹ ${discount}</span></div>` : ""}
    <div class="summary-row"><span>Delivery Fee</span><span>${subtotal === 0 ? "₹ 0" : deliveryFee === 0 ? "FREE" : `₹ ${deliveryFee}`}</span></div>
    ${deliveryHint}
    <div class="summary-row"><span>GST (5%)</span><span>₹ ${tax}</span></div>
    <div class="summary-row total"><span>Total</span><span>₹ ${total}</span></div>
  `;
}

function prefillCheckoutFromUser() {
  if (!appState.user) return;
  const nameEl = document.getElementById("checkout-name");
  const emailEl = document.getElementById("checkout-email");
  const phoneEl = document.getElementById("checkout-phone");
  const addrEl = document.getElementById("checkout-address");

  if (nameEl && !nameEl.value) nameEl.value = appState.user.name || "";
  if (emailEl && !emailEl.value) emailEl.value = appState.user.email || "";
  if (phoneEl && !phoneEl.value) phoneEl.value = appState.user.phone || "";
  if (addrEl && !addrEl.value) addrEl.value = appState.user.address || "";
}

async function handlePlaceOrder(event) {
  event.preventDefault();
  const alertEl = document.getElementById("checkout-alert");
  const btn = document.getElementById("placeOrderBtn");

  const payload = {
    customerName: document.getElementById("checkout-name").value.trim(),
    customerEmail: document.getElementById("checkout-email").value.trim(),
    customerPhone: document.getElementById("checkout-phone").value.trim(),
    deliveryAddress: document.getElementById("checkout-address").value.trim(),
    paymentMethod: document.getElementById("checkout-payment").value,
    notes: document.getElementById("checkout-notes").value.trim(),
    promoCode: appState.promoCode
  };

  if (alertEl) {
    alertEl.className = "hub-alert d-none";
    alertEl.textContent = "";
  }
  if (btn) btn.disabled = true;

  try {
    const res = await apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    appState.cart = res.cart;
    appState.promoCode = "";
    const promoInput = document.getElementById("promo-input");
    if (promoInput) promoInput.value = "";
    document.getElementById("checkout-notes").value = "";

    if (appState.user) {
      const meRes = await apiFetch("/api/auth/me");
      appState.user = meRes.user || appState.user;
      await loadAccountOrders();
    }

    renderAllHubSections();
    showOrderConfirmation(res.order);
    showToast(res.message || "Order placed!", "success");
  } catch (err) {
    if (alertEl) {
      alertEl.className = "hub-alert error";
      alertEl.textContent = err.message;
    }
    showToast(err.message, "error");
  } finally {
    if (btn) btn.disabled = appState.cart.items.length === 0;
  }
}

function showOrderConfirmation(order) {
  const card = document.getElementById("order-confirmation-card");
  if (!card || !order) return;

  const itemsSummary = order.items
    .map(i => `${escapeHtml(i.title)} × ${i.quantity}`)
    .join(", ");

  card.classList.remove("d-none");
  card.innerHTML = `
    <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
      <div>
        <span class="order-status-pill"><i class="fa-solid fa-check me-1"></i>${escapeHtml(order.status)}</span>
        <h3 class="mt-2 mb-1 fw-bold" style="color: var(--navy-blue);">Order ${escapeHtml(order.orderNumber)} Confirmed!</h3>
        <p class="mb-2 text-muted small">Thank you, <strong>${escapeHtml(order.customerName)}</strong>. Preparing your order for delivery to <strong>${escapeHtml(order.deliveryAddress)}</strong>.</p>
        <p class="mb-0 small"><strong>Items:</strong> ${itemsSummary}</p>
      </div>
      <div class="text-end">
        <div class="small text-muted">${escapeHtml(order.paymentMethod)}</div>
        <div class="fs-4 fw-bold" style="color: var(--navy-blue);">₹ ${order.total}</div>
        <button type="button" class="hub-btn-ghost mt-2" onclick="hideOrderConfirmation()">Dismiss</button>
      </div>
    </div>
  `;
  card.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideOrderConfirmation() {
  const card = document.getElementById("order-confirmation-card");
  if (card) card.classList.add("d-none");
}

// ===================================================
// 6. WISHLIST ACTIONS & RENDERING
// ===================================================
async function toggleWishlist(itemId) {
  try {
    const res = await apiFetch("/api/wishlist/toggle", {
      method: "POST",
      body: JSON.stringify({ itemId })
    });
    appState.wishlist = res;
    renderAllHubSections();
    showToast(res.message || "Wishlist updated!", res.added ? "success" : "info");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function moveWishlistToCart(itemId = null) {
  try {
    const res = await apiFetch("/api/wishlist/move-to-cart", {
      method: "POST",
      body: JSON.stringify({
        itemId,
        promoCode: appState.promoCode
      })
    });
    appState.cart = res.cart;
    appState.wishlist = res.wishlist;
    renderAllHubSections();
    showToast(res.message || "Moved to cart!", "success");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function clearWishlist() {
  if (!appState.wishlist.items.length) return;
  try {
    appState.wishlist = await apiFetch("/api/wishlist/clear", { method: "POST" });
    renderAllHubSections();
    showToast("Wishlist cleared.", "info");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderWishlistSection() {
  const grid = document.getElementById("wishlist-grid");
  const actions = document.getElementById("wishlist-header-actions");
  if (!grid) return;

  const items = appState.wishlist.items || [];
  if (actions) {
    actions.style.display = items.length ? "flex" : "none";
  }

  if (!items.length) {
    grid.innerHTML = `
      <div class="hub-empty-state">
        <div class="hub-empty-icon"><i class="fa-regular fa-heart"></i></div>
        <h3>No favorites saved yet</h3>
        <p>Tap the heart icon on any menu item to keep your go-to cravings ready.</p>
        <button type="button" class="hub-btn-secondary" onclick="goToMenuFromDrawer()">Browse Menu</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(item => `
    <article class="wishlist-card">
      <div class="wishlist-card-top">
        <img class="wishlist-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />
        <div class="wishlist-meta">
          <span class="badge position-static mb-1 d-inline-block ${escapeHtml(item.badgeClass)}">${escapeHtml(item.badge)}</span>
          <h4>${escapeHtml(item.title)}</h4>
          <div class="wishlist-price">₹ ${item.price}</div>
        </div>
      </div>
      <div class="wishlist-actions">
        <button type="button" class="hub-btn-secondary" onclick="moveWishlistToCart(${item.id})">
          <i class="fa-solid fa-cart-plus"></i> Move to Cart
        </button>
        <button type="button" class="wishlist-remove-btn" onclick="toggleWishlist(${item.id})" title="Remove">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>
    </article>
  `).join("");
}

// ===================================================
// 7. ACCOUNT AUTH, PROFILE & ORDER HISTORY
// ===================================================
async function loadAccountOrders() {
  if (!appState.user) {
    appState.orders = [];
    return;
  }
  try {
    const res = await apiFetch("/api/account/orders");
    appState.orders = res.orders || [];
  } catch (err) {
    console.warn("Could not load orders:", err.message);
  }
}

function switchAuthTab(tab) {
  appState.authTab = tab;
  renderAccountSection();
}

function renderAccountSection() {
  const container = document.getElementById("account-container");
  if (!container) return;

  if (!appState.user) {
    const isLogin = appState.authTab !== "register";
    container.innerHTML = `
      <div class="account-auth-card">
        <div class="account-perks-panel">
          <h3>Neon Nectar Club</h3>
          <p>Create an account or sign in to sync your cart, wishlist, and saved delivery details across sessions.</p>
          <ul class="perks-list">
            <li><i class="fa-solid fa-circle-check"></i> One-tap reorder from your order history</li>
            <li><i class="fa-solid fa-circle-check"></i> Saved delivery address for faster checkout</li>
            <li><i class="fa-solid fa-circle-check"></i> Synced wishlist &amp; cart across devices</li>
            <li><i class="fa-solid fa-circle-check"></i> Exclusive promo codes: NEON10, SMASH15</li>
          </ul>
        </div>

        <div>
          <div class="auth-tabs">
            <button type="button" class="auth-tab-btn ${isLogin ? "active" : ""}" onclick="switchAuthTab('login')">Sign In</button>
            <button type="button" class="auth-tab-btn ${!isLogin ? "active" : ""}" onclick="switchAuthTab('register')">Create Account</button>
          </div>
          <div id="auth-alert" class="hub-alert d-none"></div>
          ${
            isLogin
              ? `
            <form id="login-form" class="checkout-form" onsubmit="handleLoginSubmit(event)">
              <div class="checkout-field">
                <label for="login-email">Email Address</label>
                <input type="email" id="login-email" placeholder="you@example.com" required />
              </div>
              <div class="checkout-field">
                <label for="login-password">Password</label>
                <input type="password" id="login-password" placeholder="Enter your password" required />
              </div>
              <button type="submit" class="checkout-submit-btn">Sign In</button>
            </form>
          `
              : `
            <form id="register-form" class="checkout-form" onsubmit="handleRegisterSubmit(event)">
              <div class="checkout-row-2">
                <div class="checkout-field">
                  <label for="reg-name">Full Name</label>
                  <input type="text" id="reg-name" placeholder="Aimen Khan" required />
                </div>
                <div class="checkout-field">
                  <label for="reg-phone">Phone Number</label>
                  <input type="tel" id="reg-phone" placeholder="+91 98765 43210" />
                </div>
              </div>
              <div class="checkout-field">
                <label for="reg-email">Email Address</label>
                <input type="email" id="reg-email" placeholder="you@example.com" required />
              </div>
              <div class="checkout-field">
                <label for="reg-address">Default Delivery Address</label>
                <input type="text" id="reg-address" placeholder="Street, area, city" />
              </div>
              <div class="checkout-field">
                <label for="reg-password">Password (min 6 chars)</label>
                <input type="password" id="reg-password" minlength="6" placeholder="Create a password" required />
              </div>
              <button type="submit" class="checkout-submit-btn">Create Account</button>
            </form>
          `
          }
        </div>
      </div>
    `;
    return;
  }

  const initial = (appState.user.name || "N").trim().charAt(0).toUpperCase();
  const ordersHTML = appState.orders.length
    ? appState.orders
        .map((order) => {
          const dateLabel = new Date(order.createdAt).toLocaleString();
          const itemSummary = order.items
            .map((i) => `${escapeHtml(i.title)} × ${i.quantity}`)
            .join(", ");
          return `
            <div class="order-history-item">
              <div class="order-history-top">
                <div>
                  <strong>${escapeHtml(order.orderNumber)}</strong>
                  <span class="text-muted small ms-2">${escapeHtml(dateLabel)}</span>
                </div>
                <span class="order-status-pill">${escapeHtml(order.status)}</span>
              </div>
              <p class="small text-muted mb-2">${itemSummary}</p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="fw-bold" style="color: var(--navy-blue);">Total: ₹ ${order.total}</span>
                <button type="button" class="hub-btn-secondary py-1 px-3" onclick="reorderPastOrder(${order.id})">
                  <i class="fa-solid fa-rotate-right"></i> Reorder
                </button>
              </div>
            </div>
          `;
        })
        .join("")
    : `<p class="text-muted small mb-0">No orders placed yet. Your completed orders will appear here!</p>`;

  container.innerHTML = `
    <div class="account-dashboard">
      <div class="profile-card">
        <div class="profile-banner">
          <div class="d-flex align-items-center gap-3">
            <div class="profile-avatar">${escapeHtml(initial)}</div>
            <div>
              <h3 class="mb-0 fs-5 fw-bold">${escapeHtml(appState.user.name)}</h3>
              <span class="text-muted small">${escapeHtml(appState.user.email)}</span>
            </div>
          </div>
          <button type="button" class="hub-btn-ghost py-2 px-3" onclick="handleLogout()">
            <i class="fa-solid fa-right-from-bracket"></i> Sign Out
          </button>
        </div>

        <div id="profile-alert" class="hub-alert d-none"></div>
        <form class="checkout-form" onsubmit="handleProfileSave(event)">
          <div class="checkout-field">
            <label for="profile-name">Full Name</label>
            <input type="text" id="profile-name" value="${escapeHtml(appState.user.name)}" required />
          </div>
          <div class="checkout-field">
            <label for="profile-phone">Phone Number</label>
            <input type="tel" id="profile-phone" value="${escapeHtml(appState.user.phone || "")}" placeholder="+91 98765 43210" />
          </div>
          <div class="checkout-field">
            <label for="profile-address">Default Delivery Address</label>
            <textarea id="profile-address" rows="2" placeholder="Enter your saved delivery address">${escapeHtml(appState.user.address || "")}</textarea>
          </div>
          <button type="submit" class="checkout-submit-btn">Save Profile</button>
        </form>
      </div>

      <div class="orders-card">
        <h3 class="panel-title"><i class="fa-solid fa-clock-rotate-left"></i> Order History (${appState.orders.length})</h3>
        <div class="order-history-list">
          ${ordersHTML}
        </div>
      </div>
    </div>
  `;
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  const alertEl = document.getElementById("auth-alert");
  try {
    const res = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("login-email").value.trim(),
        password: document.getElementById("login-password").value
      })
    });
    appState.user = res.user;
    appState.cart = res.cart;
    appState.wishlist = res.wishlist;
    await loadAccountOrders();
    renderAllHubSections();
    showToast(res.message || "Signed in!", "success");
  } catch (err) {
    if (alertEl) {
      alertEl.className = "hub-alert error";
      alertEl.textContent = err.message;
    }
  }
}

async function handleRegisterSubmit(event) {
  event.preventDefault();
  const alertEl = document.getElementById("auth-alert");
  try {
    const res = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("reg-name").value.trim(),
        phone: document.getElementById("reg-phone").value.trim(),
        email: document.getElementById("reg-email").value.trim(),
        address: document.getElementById("reg-address").value.trim(),
        password: document.getElementById("reg-password").value
      })
    });
    appState.user = res.user;
    appState.cart = res.cart;
    appState.wishlist = res.wishlist;
    await loadAccountOrders();
    renderAllHubSections();
    showToast(res.message || "Account created!", "success");
  } catch (err) {
    if (alertEl) {
      alertEl.className = "hub-alert error";
      alertEl.textContent = err.message;
    }
  }
}

async function handleProfileSave(event) {
  event.preventDefault();
  const alertEl = document.getElementById("profile-alert");
  try {
    const res = await apiFetch("/api/account/profile", {
      method: "PUT",
      body: JSON.stringify({
        name: document.getElementById("profile-name").value.trim(),
        phone: document.getElementById("profile-phone").value.trim(),
        address: document.getElementById("profile-address").value.trim()
      })
    });
    appState.user = res.user;
    renderAllHubSections();
    if (alertEl) {
      alertEl.className = "hub-alert success";
      alertEl.textContent = res.message;
    }
    showToast("Profile saved!", "success");
  } catch (err) {
    if (alertEl) {
      alertEl.className = "hub-alert error";
      alertEl.textContent = err.message;
    }
  }
}

async function handleLogout() {
  try {
    const res = await apiFetch("/api/auth/logout", { method: "POST" });
    appState.user = null;
    appState.orders = [];
    appState.cart = res.cart;
    appState.wishlist = res.wishlist;
    renderAllHubSections();
    showToast("Signed out.", "info");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function reorderPastOrder(orderId) {
  try {
    const res = await apiFetch(`/api/orders/${orderId}/reorder`, { method: "POST" });
    appState.cart = res;
    renderAllHubSections();
    showToast(res.message || "Items added to cart!", "success");
    closeAllDrawers();
    const cartEl = document.getElementById("cartDrawer");
    if (cartEl && window.bootstrap) {
      window.bootstrap.Offcanvas.getOrCreateInstance(cartEl).show();
    }
  } catch (err) {
    showToast(err.message, "error");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  // Smooth scroll for navigation & footer anchor links
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");

      if (targetId && targetId !== "#" && targetId.length > 1) {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
          const navCollapse = document.getElementById("neonNavbar");
          if (navCollapse && navCollapse.classList.contains("show") && window.bootstrap) {
            window.bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
          }
        }
      }
    });
  });
});