document.addEventListener("DOMContentLoaded", () => {
    const homeSection = document.getElementById("home");
    const menuSection = document.getElementById("menu");
    const discoverButton = document.getElementById("discover-menu");
    const backButton = document.getElementById("back-home");
    const categoryNav = document.getElementById("category-nav");
    const menuContent = document.getElementById("menu-content");
    const menuSidebar = document.querySelector(".menu-sidebar");
    const sidebarBrand = document.getElementById("sidebar-brand");
    const sidebarScrim = document.getElementById("sidebar-scrim");
    const imageViewer = document.getElementById("image-viewer");
    const imageViewerImg = document.getElementById("image-viewer-img");
    const imageViewerStage = document.getElementById("image-viewer-stage");
    const imageViewerClose = document.getElementById("image-viewer-close");

    const openCartButton = document.getElementById("open-cart");
    const closeCartButton = document.getElementById("close-cart");
    const cartDrawer = document.getElementById("cart-drawer");
    const cartBackdrop = document.getElementById("cart-backdrop");
    const cartItemsContainer = document.getElementById("cart-items");
    const cartCountBadge = document.getElementById("cart-count");
    const cartTotalElement = document.getElementById("cart-total");
    const clearCartButton = document.getElementById("clear-cart");

    if (!homeSection || !menuSection || !discoverButton || !backButton || !categoryNav || !menuContent) {
        return;
    }

    let cart = [];

    function setSidebarExpanded(expanded) {
        menuSection.classList.toggle("sidebar-expanded", expanded);
        menuSidebar?.setAttribute("aria-expanded", String(expanded));
    }

    menuSidebar?.addEventListener("click", (event) => {
        if (event.target.closest("button, a, input, select, textarea")) return;
        setSidebarExpanded(!menuSection.classList.contains("sidebar-expanded"));
    });

    sidebarScrim?.addEventListener("click", () => setSidebarExpanded(false));

    let viewerScale = 1;
    let viewerX = 0;
    let viewerY = 0;
    let touchPoints = new Map();
    let pinchStartDistance = 0;
    let pinchStartScale = 1;
    let dragStart = null;

    function updateViewerTransform() {
        if (imageViewerImg) {
            imageViewerImg.style.transform = `translate(${viewerX}px, ${viewerY}px) scale(${viewerScale})`;
        }
    }

    function openImageViewer(src, alt) {
        if (!imageViewer || !imageViewerImg) return;
        viewerScale = 1;
        viewerX = 0;
        viewerY = 0;
        imageViewerImg.src = src;
        imageViewerImg.alt = alt || "تصویر محصول";
        updateViewerTransform();
        imageViewer.hidden = false;
        imageViewer.setAttribute("aria-hidden", "false");
        document.body.classList.add("image-viewer-open");
        imageViewerClose?.focus();
    }

    function closeImageViewer() {
        if (!imageViewer || imageViewer.hidden) return;
        imageViewer.hidden = true;
        imageViewer.setAttribute("aria-hidden", "true");
        document.body.classList.remove("image-viewer-open");
        imageViewerImg?.removeAttribute("src");
        touchPoints.clear();
    }

    function pointDistance(a, b) {
        return Math.hypot(a.x - b.x, a.y - b.y);
    }

    imageViewerClose?.addEventListener("click", closeImageViewer);
    imageViewer?.addEventListener("click", event => {
        if (event.target === imageViewer) closeImageViewer();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeImageViewer();
    });

    imageViewerStage?.addEventListener("pointerdown", event => {
        if (!imageViewer || imageViewer.hidden) return;
        imageViewerStage.setPointerCapture?.(event.pointerId);
        touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });

        if (touchPoints.size === 2) {
            const pts = [...touchPoints.values()];
            pinchStartDistance = pointDistance(pts[0], pts[1]);
            pinchStartScale = viewerScale;
            dragStart = null;
        } else if (touchPoints.size === 1 && viewerScale > 1) {
            dragStart = {
                x: event.clientX,
                y: event.clientY,
                baseX: viewerX,
                baseY: viewerY
            };
        }
    });

    imageViewerStage?.addEventListener("pointermove", event => {
        if (!touchPoints.has(event.pointerId)) return;
        touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });

        if (touchPoints.size >= 2) {
            const pts = [...touchPoints.values()];
            if (pinchStartDistance > 0) {
                viewerScale = Math.min(
                    4,
                    Math.max(1, pinchStartScale * pointDistance(pts[0], pts[1]) / pinchStartDistance)
                );
            }
            updateViewerTransform();
        } else if (dragStart && viewerScale > 1) {
            viewerX = dragStart.baseX + event.clientX - dragStart.x;
            viewerY = dragStart.baseY + event.clientY - dragStart.y;
            updateViewerTransform();
        }
    });

    function endViewerPointer(event) {
        touchPoints.delete(event.pointerId);
        if (touchPoints.size < 2) pinchStartDistance = 0;
        if (touchPoints.size === 0) dragStart = null;

        if (viewerScale <= 1) {
            viewerScale = 1;
            viewerX = 0;
            viewerY = 0;
            updateViewerTransform();
        }
    }

    imageViewerStage?.addEventListener("pointerup", endViewerPointer);
    imageViewerStage?.addEventListener("pointercancel", endViewerPointer);

    imageViewerStage?.addEventListener("wheel", event => {
        event.preventDefault();
        viewerScale = Math.min(4, Math.max(1, viewerScale + (event.deltaY < 0 ? .2 : -.2)));
        if (viewerScale === 1) {
            viewerX = 0;
            viewerY = 0;
        }
        updateViewerTransform();
    }, { passive: false });

    const ICONS = {
        coffee: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>`,
        latte: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 8 1.72 12.06a2 2 0 0 0 2 1.94h4.56a2 2 0 0 0 2-1.94L18 8Z"/><path d="M5 8h14"/><path d="M12 8V3l4 2"/></svg>`,
        hotDrink: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c.5 1.5-.5 2.5 0 4"/><path d="M8 4c.4 1.2-.4 2 0 3"/><path d="M16 4c.4 1.2-.4 2 0 3"/><path d="M4 11h16a1 1 0 0 1 1 1v1a8 8 0 0 1-18 0v-1a1 1 0 0 1 1-1Z"/><path d="M8 21h8"/></svg>`,
        special: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/></svg>`,
        shake: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 22h8"/><path d="M12 11v11"/><path d="m19 3-7 8-7-8Z"/></svg>`,
        coldDrink: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`,
        herbal: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
        cake: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/></svg>`,
        iceCream: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 17-5 5"/><path d="m9 11 4 11"/><path d="M17 11c0-2.76-2.24-5-5-5s-5 2.24-5 5c0 1.48.65 2.81 1.67 3.72L12 22l3.33-7.28A4.98 4.98 0 0 0 17 11Z"/><circle cx="12" cy="6" r="3"/></svg>`,
        addon: `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/></svg>`,
        chevron: `<svg class="category-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`
    };

    const PRODUCT_IMAGE = "assets/images/products/1.jpeg"; // فعلاً همه محصولات؛ بعداً برای هر محصول عکس خودش را بگذار

    // قیمت‌ها به تومان هستند (۱۷۰ در منو = ۱۷۰٬۰۰۰ تومان)
    function makeVariants(p1, p2, p3) {
        return [
            { id: "30-70", name: "۳۰/۷۰", price: p1 * 1000 },
            { id: "60-40", name: "۶۰/۴۰", price: p2 * 1000 },
            { id: "100-special", name: "۱۰۰ اسپشیال", price: p3 * 1000 }
        ];
    }

    const coffeeItems = [
        { name: "اسپرسو دبل", description: "دو شات اسپرسو با طعمی غلیظ و عطر ماندگار", prices: [170, 250, 290] },
        { name: "اسپرسو سینگل", description: "یک شات اسپرسو خالص و خوش‌عطر", prices: [160, 240, 280] },
        { name: "آمریکانو", description: "اسپرسو دبل ترکیب‌شده با آب داغ", prices: [200, 280, 320] },
        { name: "آمریکانو سینگل", description: "یک شات اسپرسو ترکیب‌شده با آب داغ", prices: [190, 270, 310] },
        { name: "لاته", description: "ترکیب اسپرسو و شیر بخار داده شده", prices: [310, 380, 420] },
        { name: "کاپوچینو", description: "اسپرسو، شیر بخار داده شده و فوم شیر", prices: [300, 370, 410] },
        { name: "کورتادو", description: "اسپرسو به همراه کمی شیر بخار داده شده", prices: [305, 375, 415] }
    ].map(p => ({ name: p.name, description: p.description, image: PRODUCT_IMAGE, variants: makeVariants(...p.prices) }));

    const flavoredLatteFlavors = [
        "کارامل", "موکا", "موکا فندق", "پامپکین", "لوتوس", "فندق",
        "نارگیل", "وانیل", "تیرامیسو", "دارچین", "پسته", "آیریش"
    ];

    const flavoredLatteItems = flavoredLatteFlavors.map(flavor => ({
        name: `لاته ${flavor}`,
        description: `لاته با طعم ${flavor}`,
        image: PRODUCT_IMAGE,
        variants: makeVariants(355, 425, 465)
    }));

    const categories = [
        { id: "coffee", name: "بر پایه قهوه", iconKey: "coffee", items: coffeeItems },
        { id: "flavored-latte", name: "لاته طعم‌دار", iconKey: "latte", items: flavoredLatteItems },
        { id: "hot-drinks", name: "نوشیدنی گرم", iconKey: "hotDrink", items: [] },
        { id: "special", name: "آیتم‌های ویژه", iconKey: "special", items: [] },
        { id: "shakes", name: "شیک", iconKey: "shake", items: [] },
        { id: "cold-drinks", name: "نوشیدنی سرد", iconKey: "coldDrink", items: [] },
        { id: "herbal-tea", name: "دمنوش", iconKey: "herbal", items: [] },
        { id: "cakes", name: "کیک‌ها", iconKey: "cake", items: [] },
        { id: "ice-cream", name: "بستنی", iconKey: "iceCream", items: [] },
        { id: "warnings", name: "افزودنی ها", iconKey: "addon", items: [] }
    ];

    function persianToEnglishDigits(str = "") {
        return String(str)
            .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 1776))
            .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 1632))
            .replace(/[,٬\s]/g, "");
    }

    function formatPersianNumber(num) {
        return Number(num || 0).toLocaleString("fa-IR");
    }

    function showMenu() {
        homeSection.classList.remove("is-active");
        menuSection.classList.add("is-active");
        menuSection.removeAttribute("inert");
        menuSection.setAttribute("aria-hidden", "false");
        homeSection.setAttribute("aria-hidden", "true");
        homeSection.setAttribute("inert", "");
        document.body.classList.add("menu-open");

        const firstCat = categories[0];
        if (firstCat.subcategories && firstCat.subcategories.length > 0) {
            renderCategory(firstCat.subcategories[0].id);
        } else {
            renderCategory(firstCat.id);
        }
    }

    function showHome() {
        closeCart();
        menuSection.classList.remove("is-active");
        homeSection.classList.add("is-active");
        homeSection.removeAttribute("inert");
        homeSection.setAttribute("aria-hidden", "false");
        menuSection.setAttribute("aria-hidden", "true");
        menuSection.setAttribute("inert", "");
        document.body.classList.remove("menu-open");
    }

    function renderCategories() {
        categoryNav.replaceChildren();

        categories.forEach((category, index) => {
            const hasSubs = Array.isArray(category.subcategories) && category.subcategories.length > 0;
            const wrapper = document.createElement("div");
            wrapper.className = "category-group";

            if (hasSubs && index === 0) wrapper.classList.add("is-open");

            const button = document.createElement("button");
            button.type = "button";
            button.className = "category-link";
            button.dataset.categoryId = category.id;
            button.title = category.name;
            button.setAttribute("aria-label", category.name);

            if (category.iconKey && ICONS[category.iconKey]) {
                button.insertAdjacentHTML("beforeend", ICONS[category.iconKey]);
            }

            const name = document.createElement("span");
            name.textContent = category.name;
            button.appendChild(name);

            if (hasSubs) {
                button.insertAdjacentHTML("beforeend", ICONS.chevron);

                button.addEventListener("click", () => {
                    setSidebarExpanded(true);
                    const willOpen = !wrapper.classList.contains("is-open");
                    wrapper.classList.toggle("is-open", willOpen);
                    if (willOpen) renderCategory(category.subcategories[0].id);
                });

                wrapper.appendChild(button);

                const subList = document.createElement("div");
                subList.className = "subcategory-list";

                category.subcategories.forEach(sub => {
                    const subBtn = document.createElement("button");
                    subBtn.type = "button";
                    subBtn.className = "subcategory-link";
                    subBtn.textContent = sub.name;
                    subBtn.dataset.categoryId = sub.id;
                    subBtn.addEventListener("click", () => {
                        setSidebarExpanded(true);
                        renderCategory(sub.id);
                    });
                    subList.appendChild(subBtn);
                });

                wrapper.appendChild(subList);
            } else {
                button.addEventListener("click", () => {
                    setSidebarExpanded(true);
                    renderCategory(category.id);
                });
                wrapper.appendChild(button);
            }

            categoryNav.appendChild(wrapper);
        });
    }

    function findTargetCategory(targetId) {
        for (const cat of categories) {
            if (cat.id === targetId) return { parent: null, current: cat };

            if (Array.isArray(cat.subcategories)) {
                const sub = cat.subcategories.find(s => s.id === targetId);
                if (sub) return { parent: cat, current: sub };
            }
        }
        return null;
    }

    function triggerCartAnimation(buttonEl) {
        if (cartCountBadge) {
            cartCountBadge.classList.remove("is-bump");
            void cartCountBadge.offsetWidth;
            cartCountBadge.classList.add("is-bump");
            setTimeout(() => cartCountBadge.classList.remove("is-bump"), 260);
        }

        if (buttonEl) {
            const originalText = buttonEl.dataset.originalText || buttonEl.textContent;
            buttonEl.dataset.originalText = originalText;
            buttonEl.innerHTML = `
                <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7"/>
                </svg>
            `;
            buttonEl.classList.add("is-added");

            clearTimeout(buttonEl._resetTimer);
            buttonEl._resetTimer = setTimeout(() => {
                buttonEl.textContent = originalText;
                buttonEl.classList.remove("is-added");
            }, 850);
        }
    }

    const MAX_QTY = 99;

    function clampQty(n) {
        n = Math.floor(Number(n));
        if (!Number.isFinite(n)) return 0;
        return Math.min(MAX_QTY, Math.max(0, n));
    }

    // آیتم یکسان (همان محصول + همان گزینه) در یک ردیف جمع می‌شود
    function addToCart(item, categoryId = "", buttonEl = null, selectedVariant = null) {
        const key = [categoryId, item.name, selectedVariant ? selectedVariant.id : ""].join("|");
        const fullName = selectedVariant ? `${item.name} ${selectedVariant.name}` : item.name;

        const rawPrice = selectedVariant ? selectedVariant.price : item.price;
        const numericPrice = typeof rawPrice === "number"
            ? rawPrice
            : (Number(persianToEnglishDigits(rawPrice)) || 0);

        const existing = cart.find(entry => entry.key === key);
        if (existing) {
            existing.qty = clampQty(existing.qty + 1);
        } else {
            cart.push({ key, name: fullName, unitPrice: numericPrice, qty: 1 });
        }

        renderCart();
        triggerCartAnimation(buttonEl);
    }

    function removeFromCart(key) {
        cart = cart.filter(entry => entry.key !== key);
        renderCart();
    }

    function updateQty(key, delta) {
        const entry = cart.find(e => e.key === key);
        if (!entry) return;
        const next = entry.qty + delta;
        if (next <= 0) return removeFromCart(key);
        entry.qty = clampQty(next);
        renderCart();
    }

    function refreshCartSummary() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const totalPrice = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
        if (cartCountBadge) cartCountBadge.textContent = formatPersianNumber(totalQty);
        if (cartTotalElement) cartTotalElement.textContent = `${formatPersianNumber(totalPrice)} تومان`;
    }

    function renderCart() {
        if (!cartItemsContainer || !cartCountBadge || !cartTotalElement) return;

        refreshCartSummary();
        cartItemsContainer.replaceChildren();

        if (cart.length === 0) {
            const empty = document.createElement("p");
            empty.className = "cart-empty";
            empty.textContent = "سبد سفارشات شما خالی است.";
            cartItemsContainer.appendChild(empty);
            return;
        }

        cart.forEach(entry => {
            const row = document.createElement("div");
            row.className = "cart-row";

            const info = document.createElement("div");
            const title = document.createElement("div");
            title.className = "cart-row-title";
            title.textContent = entry.name;

            const sub = document.createElement("div");
            sub.className = "cart-row-sub";
            sub.textContent = `${formatPersianNumber(entry.unitPrice * entry.qty)} تومان`;
            info.append(title, sub);

            const controls = document.createElement("div");
            controls.className = "cart-qty-controls";

            // ترتیب در DOM: + ، عدد ، − (در صفحه راست‌به‌چپ، + سمت راست قرار می‌گیرد)
            const plusBtn = document.createElement("button");
            plusBtn.type = "button";
            plusBtn.className = "cart-qty-btn";
            plusBtn.textContent = "+";
            plusBtn.setAttribute("aria-label", "افزایش تعداد");
            plusBtn.addEventListener("click", () => updateQty(entry.key, 1));

            const qtyInput = document.createElement("input");
            qtyInput.type = "text";
            qtyInput.className = "cart-qty-input";
            qtyInput.inputMode = "numeric";
            qtyInput.pattern = "[0-9۰-۹]*";
            qtyInput.maxLength = 2;
            qtyInput.autocomplete = "off";
            qtyInput.enterKeyHint = "done";
            qtyInput.setAttribute("aria-label", `تعداد ${entry.name}`);
            qtyInput.value = formatPersianNumber(entry.qty);

            // فقط ارقام (فارسی، عربی یا انگلیسی) ؛ حداکثر دو رقم
            qtyInput.addEventListener("beforeinput", event => {
                if (event.data && /\D/.test(persianToEnglishDigits(event.data))) {
                    event.preventDefault();
                }
            });
            qtyInput.addEventListener("input", () => {
                const digits = persianToEnglishDigits(qtyInput.value).replace(/\D/g, "").slice(0, 2);
                qtyInput.value = digits ? formatPersianNumber(Number(digits)) : "";
                const value = clampQty(digits);
                if (value > 0) {
                    entry.qty = value;
                    sub.textContent = `${formatPersianNumber(entry.unitPrice * entry.qty)} تومان`;
                    refreshCartSummary();
                }
            });
            qtyInput.addEventListener("focus", () => qtyInput.select());
            qtyInput.addEventListener("keydown", event => {
                if (event.key === "Enter") qtyInput.blur();
            });
            qtyInput.addEventListener("blur", () => {
                const digits = persianToEnglishDigits(qtyInput.value).replace(/\D/g, "");
                if (digits === "") {            // خالی ماند → همان تعداد قبلی
                    qtyInput.value = formatPersianNumber(entry.qty);
                    return;
                }
                const value = clampQty(digits);
                if (value === 0) return removeFromCart(entry.key);   // ۰ = حذف از سبد
                entry.qty = value;
                qtyInput.value = formatPersianNumber(entry.qty);
            });

            const minusBtn = document.createElement("button");
            minusBtn.type = "button";
            minusBtn.className = "cart-qty-btn";
            minusBtn.textContent = "−";
            minusBtn.setAttribute("aria-label", "کاهش تعداد");
            minusBtn.addEventListener("click", () => updateQty(entry.key, -1));

            controls.append(plusBtn, qtyInput, minusBtn);
            row.append(info, controls);
            cartItemsContainer.appendChild(row);
        });
    }

    function openCart() {
        if (!cartDrawer || !cartBackdrop) return;
        cartDrawer.classList.add("is-open");
        cartDrawer.setAttribute("aria-hidden", "false");
        cartBackdrop.hidden = false;
    }

    function closeCart() {
        if (!cartDrawer || !cartBackdrop) return;
        cartDrawer.classList.remove("is-open");
        cartDrawer.setAttribute("aria-hidden", "true");
        cartBackdrop.hidden = true;
    }

    function renderCategory(targetId) {
        const found = findTargetCategory(targetId);
        if (!found) return;

        const { parent, current } = found;

        categoryNav.querySelectorAll(".category-link").forEach(button => {
            const isSelected = button.dataset.categoryId === (parent ? parent.id : current.id);
            button.classList.toggle("is-selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
        });

        categoryNav.querySelectorAll(".category-group").forEach(group => {
            const parentButton = group.querySelector(".category-link");
            const hasActiveChild = Boolean(parent && parentButton?.dataset.categoryId === parent.id);
            if (hasActiveChild) group.classList.add("is-open");
        });

        categoryNav.querySelectorAll(".subcategory-link").forEach(button => {
            const isSelected = Boolean(parent) && button.dataset.categoryId === current.id;
            button.classList.toggle("is-selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
        });

        menuContent.classList.remove("category-enter");
        menuContent.replaceChildren();

        const heading = document.createElement("h3");
        heading.className = "menu-section-title";
        heading.textContent = parent ? `${parent.name} — ${current.name}` : current.name;
        menuContent.appendChild(heading);

        const items = current.items || [];

        if (items.length === 0) {
            const emptyMessage = document.createElement("div");
            emptyMessage.className = "empty-category";
            emptyMessage.textContent = "محصولات این دسته هنوز اضافه نشده‌اند.";
            menuContent.appendChild(emptyMessage);
            void menuContent.offsetWidth;
            menuContent.classList.add("category-enter");
            return;
        }

        const itemsContainer = document.createElement("div");
        itemsContainer.className = "menu-items";

        items.forEach(item => {
            const card = document.createElement("article");
            card.className = "menu-item";

            if (item.image) {
                const imageWrap = document.createElement("div");
                imageWrap.className = "menu-item-image-wrap";

                const img = document.createElement("img");
                img.src = item.image;
                img.alt = item.name;
                img.className = "menu-item-img";
                img.loading = "lazy";

                img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
                img.addEventListener("error", () => img.classList.add("is-loaded"), { once: true });
                if (img.complete) img.classList.add("is-loaded");

                img.tabIndex = 0;
                img.setAttribute("role", "button");
                img.setAttribute("aria-label", `نمایش بزرگ تصویر ${item.name}`);
                img.addEventListener("click", () => openImageViewer(img.currentSrc || img.src, item.name));
                img.addEventListener("keydown", event => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openImageViewer(img.currentSrc || img.src, item.name);
                    }
                });

                imageWrap.appendChild(img);
                card.appendChild(imageWrap);
            }

            const infoBox = document.createElement("div");
            infoBox.className = "menu-item-info";

            const name = document.createElement("h4");
            name.textContent = item.name;

            const description = document.createElement("p");
            description.textContent = item.description || "";
            infoBox.append(name, description);

            let selectedVariant = null;
            let initialPrice = item.price;

            if (Array.isArray(item.variants) && item.variants.length) {
                card.classList.add("has-variants");
                selectedVariant = item.variants[0];
                initialPrice = selectedVariant.price;

                const options = document.createElement("div");
                options.className = "product-variants";
                options.setAttribute("role", "radiogroup");
                options.setAttribute("aria-label", `انتخاب ترکیب ${item.name}`);

                item.variants.forEach((variant, variantIndex) => {
                    const optionLabel = document.createElement("label");
                    optionLabel.className = "variant-option";

                    const radio = document.createElement("input");
                    radio.type = "radio";
                    radio.name = `variant-${current.id}-${item.name.replace(/\s/g, "-")}`;
                    radio.value = variant.id;
                    radio.checked = variantIndex === 0;

                    const indicator = document.createElement("span");
                    indicator.className = "variant-radio";

                    const optionText = document.createElement("span");
                    optionText.className = "variant-name";
                    optionText.textContent = variant.name;

                    optionLabel.append(radio, indicator, optionText);

                    radio.addEventListener("change", () => {
                        if (!radio.checked) return;
                        selectedVariant = variant;
                        price.textContent = `${formatPersianNumber(variant.price)} تومان`;

                        options.querySelectorAll(".variant-option").forEach(label => {
                            label.classList.remove("is-selected");
                        });
                        optionLabel.classList.add("is-selected");
                    });

                    if (variantIndex === 0) optionLabel.classList.add("is-selected");
                    options.appendChild(optionLabel);
                });

                infoBox.appendChild(options);
            }

            const bottom = document.createElement("div");
            bottom.className = "menu-item-bottom";

            const price = document.createElement("span");
            price.className = "menu-item-price";
            price.textContent = initialPrice
                ? `${typeof initialPrice === "number" ? formatPersianNumber(initialPrice) : initialPrice} تومان`
                : "قیمت نامشخص";

            const addBtn = document.createElement("button");
            addBtn.type = "button";
            addBtn.className = "add-to-cart-btn";
            addBtn.textContent = "+";
            addBtn.setAttribute("aria-label", `افزودن ${item.name} به سبد سفارشات`);
            addBtn.addEventListener("click", () => {
                addToCart(item, current.id, addBtn, selectedVariant);
            });

            bottom.append(price, addBtn);
            card.append(infoBox, bottom);
            itemsContainer.appendChild(card);
        });

        menuContent.appendChild(itemsContainer);
        void menuContent.offsetWidth;
        menuContent.classList.add("category-enter");
    }

    discoverButton.addEventListener("click", showMenu);
    backButton.addEventListener("click", showHome);
    openCartButton?.addEventListener("click", openCart);
    closeCartButton?.addEventListener("click", closeCart);
    cartBackdrop?.addEventListener("click", closeCart);

    clearCartButton?.addEventListener("click", () => {
        cart = [];
        renderCart();
    });

    renderCategories();
    renderCart();
});