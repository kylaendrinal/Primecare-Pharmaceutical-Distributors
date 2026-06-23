/**
 * PrimeCare Pharmaceutical Distributors
 * Plain JS / LocalStorage Prototype Simulation Engine
 */

(function () {
    // 1. Initialize Mock Database
    const defaultUsers = [
        { id: 1, fullname: "PrimeCare System Administrator", username: "admin", password: "admin123", role: "admin" },
        { id: 2, fullname: "Sample Pharmacy Client", username: "user1", password: "user123", role: "client" }
    ];

    const defaultMedicines = [
        { id: 1, name: "Paracetamol", category: "Tablet", stock: 100, availability: "Available", expiry_date: "2027-01-01", image: "para.jpg", description: "Highly effective analgesic and antipyretic for mild to moderate pain relief and fever reduction.", price: 120 },
        { id: 2, name: "Bioflu", category: "Capsule", stock: 50, availability: "Available", expiry_date: "2027-06-01", image: "bioflu.jpg", description: "Provides fast and effective multi-symptom relief for cold, flu, clogged nose, and fever.", price: 180 },
        { id: 3, name: "Neozep", category: "Tablet", stock: 75, availability: "Available", expiry_date: "2027-08-15", image: "neozep.jpg", description: "Leading formulation for clearing nasal airways, relieving headaches, and treating common colds.", price: 150 },
        { id: 4, name: "Ibuprofen", category: "Suspension", stock: 30, availability: "Available", expiry_date: "2026-12-31", image: "ibuprofen.jpg", description: "Non-steroidal anti-inflammatory drug (NSAID) used to reduce inflammation and relieve critical pain.", price: 210 },
        { id: 5, name: "Amoxicillin", category: "Capsule", stock: 120, availability: "Available", expiry_date: "2027-04-20", image: "amoxicillin.jpg", description: "Broad-spectrum system antibiotic designed for treating diverse bacterial respiratory and ear, nose, throat infections.", price: 250 }
    ];

    const defaultInquiries = [
        { id: 1, user_id: 2, client_name: "Sample Pharmacy Client", medicine_id: 1, medicine_name: "Paracetamol", message: "Looking for wholesale dispatch of 100 boxes. Please verify bulk batch pricing clearance.", response: "Working on custom discount terms for bulk lots. Will follow up soon.", status: "Reviewed", created_at: "2026-06-19 14:35:12" }
    ];

    const defaultOrders = [
        { id: 1, user_id: 2, fullname: "Sample Pharmacy Client", address: "123 Medical Ave, Pharma City", contact_number: "09123456789", medicine_id: 2, medicine_name: "Bioflu", quantity: 50, notes: "Please handle with high care, standard storage temp.", status: "Pending", created_at: "2026-06-19 15:30:10" }
    ];

    if (!localStorage.getItem("primecare_users")) {
        localStorage.setItem("primecare_users", JSON.stringify(defaultUsers));
    }
    if (!localStorage.getItem("primecare_medicines")) {
        localStorage.setItem("primecare_medicines", JSON.stringify(defaultMedicines));
    }
    if (!localStorage.getItem("primecare_inquiries")) {
        localStorage.setItem("primecare_inquiries", JSON.stringify(defaultInquiries));
    }
    if (!localStorage.getItem("primecare_orders")) {
        localStorage.setItem("primecare_orders", JSON.stringify(defaultOrders));
    }

    // Define beautiful dynamic toast function fallback for mockup pages
    if (!window.primecare_toast) {
        window.primecare_toast = function(message, type = 'success') {
            let container = document.querySelector(".pc-toast-container");
            if (!container) {
                container = document.createElement("div");
                container.className = "pc-toast-container";
                container.style.cssText = "position: fixed; top: 20px; right: 20px; z-index: 15000; display: flex; flex-direction: column; gap: 10px;";
                document.body.appendChild(container);
            }
            const toast = document.createElement("div");
            toast.className = `pc-toast pc-toast-${type}`;
            toast.style.cssText = "min-width: 250px; background: white; border-radius: 8px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05); border-left: 5px solid #10b981; padding: 12px 16px; display: flex; align-items: center; gap: 10px; font-family: Inter, sans-serif; font-size: 0.875rem; color: #1e293b; animation: slideInPCToast 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;";
            
            if (type === 'danger') toast.style.borderLeftColor = "#ef4444";
            if (type === 'warning') toast.style.borderLeftColor = "#f59e0b";
            if (type === 'info') toast.style.borderLeftColor = "#3b82f6";
            
            let icon = "💡";
            if (type === 'success') icon = "✅";
            if (type === 'danger') icon = "❌";
            if (type === 'warning') icon = "⚠️";
            
            toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
            container.appendChild(toast);
            
            if (!document.getElementById("pc-toast-style")) {
                const style = document.createElement("style");
                style.id = "pc-toast-style";
                style.textContent = `
                    @keyframes slideInPCToast {
                        from { transform: translateX(120%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                    @keyframes fadeOutPCToast {
                        from { transform: translateX(0); opacity: 1; }
                        to { transform: translateX(120%); opacity: 0; }
                    }
                `;
                document.head.appendChild(style);
            }
            
            setTimeout(() => {
                toast.style.animation = "fadeOutPCToast 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards";
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        };
    }

    // Define beautiful custom confirm modal for mockup pages
    if (!window.primecare_confirm) {
        window.primecare_confirm = function(message, onConfirm) {
            const backdrop = document.createElement("div");
            backdrop.className = "pc-modal-backdrop";
            backdrop.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(15, 23, 42, 0.6);
                backdrop-filter: blur(4px);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 100000;
                font-family: 'Inter', sans-serif;
                animation: pcFadeIn 0.2s ease;
            `;
            
            backdrop.innerHTML = `
                <div class="pc-modal" style="background: #ffffff; border-radius: 12px; padding: 24px; width: 90%; max-width: 440px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1); text-align: center; animation: pcScaleIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);">
                    <div class="pc-modal-title" style="font-size: 1.25rem; font-weight: 800; color: #1e293b; margin-bottom: 12px;">Confirm Action</div>
                    <div class="pc-modal-body" style="font-size: 0.95rem; color: #64748b; margin-bottom: 24px; line-height: 1.5; text-align: left;">${message}</div>
                    <div class="pc-modal-actions" style="display: flex; gap: 12px; justify-content: flex-end;">
                        <button type="button" class="pc-btn pc-btn-cancel" id="pcConfirmCancel" style="padding: 10px 18px; font-size: 0.9rem; font-weight: 600; border-radius: 8px; cursor: pointer; border: none; background: #f1f5f9; color: #475569; transition: all 0.2s;">Cancel</button>
                        <button type="button" class="pc-btn pc-btn-confirm" id="pcConfirmOk" style="padding: 10px 18px; font-size: 0.9rem; font-weight: 600; border-radius: 8px; cursor: pointer; border: none; background: #ef4444; color: #ffffff; transition: all 0.2s;">Confirm</button>
                    </div>
                </div>
            `;
            document.body.appendChild(backdrop);
            
            if (!document.getElementById("pc-modal-animations-style")) {
                const style = document.createElement("style");
                style.id = "pc-modal-animations-style";
                style.textContent = `
                    @keyframes pcFadeIn { from { opacity: 0; } to { opacity: 1; } }
                    @keyframes pcScaleIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
                    .pc-btn-cancel:hover { background: #e2e8f0 !important; }
                    .pc-btn-confirm:hover { background: #dc2626 !important; }
                `;
                document.head.appendChild(style);
            }
            
            document.getElementById("pcConfirmCancel").onclick = function() {
                backdrop.remove();
            };
            document.getElementById("pcConfirmOk").onclick = function() {
                backdrop.remove();
                if (typeof onConfirm === "function") {
                    onConfirm();
                }
            };
        };
    }

    // Define fly to cart animation
    if (!window.primecare_flyToCart) {
        window.primecare_flyToCart = function(startEl) {
            const cartEl = document.getElementById("cartNavLink");
            if (!startEl || !cartEl) return;

            // Resolve Event to Element if needed
            let el = startEl;
            if (startEl && startEl.currentTarget) {
                el = startEl.currentTarget;
            } else if (startEl && startEl.target) {
                el = startEl.target;
            }

            if (!el || typeof el.getBoundingClientRect !== 'function') return;

            const startRect = el.getBoundingClientRect();
            const cartRect = cartEl.getBoundingClientRect();

            // Create floating flyer container
            const flyer = document.createElement("div");
            flyer.innerHTML = "💊";
            flyer.style.cssText = `
                position: fixed;
                left: ${startRect.left + startRect.width / 2 - 15}px;
                top: ${startRect.top + startRect.height / 2 - 15}px;
                width: 30px;
                height: 30px;
                font-size: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 100000;
                pointer-events: none;
                transition: transform 0.6s cubic-bezier(0.19, 1, 0.22, 1), left 0.6s cubic-bezier(0.19, 1, 0.22, 1), top 0.6s cubic-bezier(0.19, 1, 0.22, 1), opacity 0.6s ease;
            `;
            document.body.appendChild(flyer);

            // Force reflow
            flyer.offsetWidth;

            // Animate
            flyer.style.left = `${cartRect.left + cartRect.width / 2 - 15}px`;
            flyer.style.top = `${cartRect.top + cartRect.height / 2 - 15}px`;
            flyer.style.transform = "scale(0.3) rotate(360deg)";
            flyer.style.opacity = "0.7";

            setTimeout(() => {
                flyer.remove();
                // Pulse the Cart Badge!
                const cartBadge = document.getElementById("cartCountBadge");
                if (cartBadge) {
                    cartBadge.style.transition = "transform 0.15s ease-in-out, background 0.15s ease";
                    cartBadge.style.transform = "scale(1.5)";
                    cartBadge.style.background = "#22c55e";
                    setTimeout(() => {
                        cartBadge.style.transform = "scale(1)";
                        cartBadge.style.background = "";
                    }, 150);
                }
            }, 600);
        };
    }

    // Database access helpers
    window.db = {
        getUsers: function () {
            return JSON.parse(localStorage.getItem("primecare_users")) || [];
        },
        saveUsers: function (users) {
            localStorage.setItem("primecare_users", JSON.stringify(users));
        },
        getMedicines: function () {
            return JSON.parse(localStorage.getItem("primecare_medicines"));
        },
        saveMedicines: function (meds) {
            localStorage.setItem("primecare_medicines", JSON.stringify(meds));
        },
        getInquiries: function () {
            return JSON.parse(localStorage.getItem("primecare_inquiries"));
        },
        saveInquiries: function (inqs) {
            localStorage.setItem("primecare_inquiries", JSON.stringify(inqs));
        },
        getOrders: function () {
            return JSON.parse(localStorage.getItem("primecare_orders")) || [];
        },
        saveOrders: function (ords) {
            localStorage.setItem("primecare_orders", JSON.stringify(ords));
        },
        getSession: function () {
            return JSON.parse(sessionStorage.getItem("primecare_session")) || null;
        },
        setSession: function (session) {
            sessionStorage.setItem("primecare_session", JSON.stringify(session));
        },
        clearSession: function () {
            sessionStorage.removeItem("primecare_session");
        },
        addInquiry: function (medicineId, message) {
            const meds = this.getMedicines();
            const med = meds.find(m => m.id === parseInt(medicineId));
            const inqs = this.getInquiries();
            const session = this.getSession();
            const clientName = session ? session.fullname : "Anonymous Guest Client";
            const userId = session ? session.id : 0;

            const newInq = {
                id: inqs.length > 0 ? Math.max(...inqs.map(i => i.id)) + 1 : 1,
                user_id: userId,
                client_name: clientName,
                medicine_id: med ? med.id : 0,
                medicine_name: med ? med.name : "Unknown Compound",
                message: message,
                response: "",
                status: "Pending",
                created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
            };

            inqs.unshift(newInq);
            this.saveInquiries(inqs);
            return newInq;
        },
        addOrder: function (fullname, address, contact_number, medicineId, quantity, notes) {
            const meds = this.getMedicines();
            const med = meds.find(m => m.id === parseInt(medicineId));
            const ords = this.getOrders();
            const session = this.getSession();
            const userId = session ? session.id : 0;
            const qty = parseInt(quantity) || 1;

            if (med) {
                med.stock = Math.max(0, med.stock - qty);
                if (med.stock === 0) {
                    med.availability = "Out of Stock";
                }
                this.saveMedicines(meds);
            }

            const newOrd = {
                id: ords.length > 0 ? Math.max(...ords.map(o => o.id)) + 1 : 1,
                user_id: userId,
                fullname: fullname,
                address: address,
                contact_number: contact_number,
                medicine_id: med ? med.id : 0,
                medicine_name: med ? med.name : "Unknown Compound",
                quantity: qty,
                notes: notes,
                status: "Pending",
                stock_deducted: true,
                created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
            };

            ords.unshift(newOrd);
            this.saveOrders(ords);
            return newOrd;
        },
        getCart: function () {
            const session = this.getSession();
            const key = session ? `primecare_cart_${session.id}` : "primecare_cart_guest";
            return JSON.parse(localStorage.getItem(key)) || [];
        },
        saveCart: function (cart) {
            const session = this.getSession();
            const key = session ? `primecare_cart_${session.id}` : "primecare_cart_guest";
            localStorage.setItem(key, JSON.stringify(cart));
            window.dispatchEvent(new Event('cartUpdated'));
        },
        addToCart: function (medicineId, quantity = 1) {
            const meds = this.getMedicines();
            const med = meds.find(m => m.id === parseInt(medicineId));
            if (!med) return false;

            const cart = this.getCart();
            const existing = cart.find(c => c.id === med.id);
            if (existing) {
                if (existing.quantity + parseInt(quantity) > med.stock) {
                    return false;
                }
                existing.quantity = existing.quantity + parseInt(quantity);
            } else {
                if (parseInt(quantity) > med.stock) {
                    return false;
                }
                cart.push({
                    id: med.id,
                    name: med.name,
                    category: med.category,
                    stock: med.stock,
                    price: med.price || 150,
                    quantity: parseInt(quantity)
                });
            }
            this.saveCart(cart);
            return true;
        },
        removeFromCart: function (medId) {
            let cart = this.getCart();
            cart = cart.filter(c => c.id !== parseInt(medId));
            this.saveCart(cart);
        },
        updateCartQuantity: function (medId, quantity) {
            const cart = this.getCart();
            const item = cart.find(c => c.id === parseInt(medId));
            if (item) {
                item.quantity = Math.max(1, Math.min(item.stock, parseInt(quantity)));
                this.saveCart(cart);
            }
        },
        clearCart: function () {
            this.saveCart([]);
        },
        checkoutCart: function (fullname, address, contact_number, notes) {
            const cart = this.getCart();
            if (cart.length === 0) return null;

            const ords = this.getOrders();
            const session = this.getSession();
            const userId = session ? session.id : 0;

            const trackingItems = cart.map(item => ({
                medicine_id: item.id,
                medicine_name: item.name,
                category: item.category,
                quantity: item.quantity,
                price: item.price || 150
            }));

            const firstItem = cart[0];
            const mainName = cart.length > 1 ? `${firstItem.name} (+${cart.length - 1} other compounds)` : firstItem.name;
            const totalQty = cart.reduce((acc, curr) => acc + curr.quantity, 0);

            // Deduct stock immediately from medicines
            const meds = this.getMedicines();
            cart.forEach(item => {
                const med = meds.find(m => m.id === item.id);
                if (med) {
                    med.stock = Math.max(0, med.stock - item.quantity);
                    if (med.stock === 0) {
                        med.availability = "Out of Stock";
                    }
                }
            });
            this.saveMedicines(meds);

            const newOrd = {
                id: ords.length > 0 ? Math.max(...ords.map(o => o.id)) + 1 : 1,
                user_id: userId,
                fullname: fullname,
                address: address,
                contact_number: contact_number,
                medicine_id: firstItem.id,
                medicine_name: mainName,
                quantity: totalQty,
                items: trackingItems,
                notes: notes,
                status: "Pending",
                stock_deducted: true,
                created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
            };

            ords.unshift(newOrd);
            this.saveOrders(ords);
            this.clearCart();
            return newOrd;
        },
        cancelOrder: function (orderId) {
            const ords = this.getOrders();
            const ord = ords.find(o => o.id === parseInt(orderId));
            if (!ord) return false;

            const statusLower = ord.status.toLowerCase();
            if (statusLower === "out for delivery" || statusLower === "delivered" || statusLower === "cancelled" || statusLower === "canceled") {
                return false; // Cannot cancel if already out for delivery, delivered, or cancelled
            }

            ord.status = "Cancelled";

            // Restore stock if it was actually deducted
            if (ord.stock_deducted) {
                const medicines = this.getMedicines();
                if (ord.items && ord.items.length > 0) {
                    ord.items.forEach(item => {
                        const med = medicines.find(m => m.id === item.medicine_id);
                        if (med) {
                            med.stock += item.quantity;
                            med.availability = "Available";
                        }
                    });
                } else if (ord.medicine_id) {
                    const med = medicines.find(m => m.id === ord.medicine_id);
                    if (med) {
                        med.stock += ord.quantity;
                        med.availability = "Available";
                    }
                }
                ord.stock_deducted = false;
                this.saveMedicines(medicines);
            }

            this.saveOrders(ords);
            return true;
        },
        updateOrderStatus: function (orderId, newStatus) {
            const ords = this.getOrders();
            const ord = ords.find(o => o.id === parseInt(orderId));
            if (!ord) return false;

            const oldStatus = ord.status;
            const oldStatusLower = oldStatus.toLowerCase();
            
            // Prevent further changes if the order is already Cancelled or Delivered
            if (oldStatusLower === "cancelled" || oldStatusLower === "canceled") {
                return false;
            }

            ord.status = newStatus;

            const isStockDeductingState = (status) => status === "Out for Delivery" || status === "Delivered";

            // 1. If transitioning to a shipping state and stock has not been deducted yet, deduct it.
            if (isStockDeductingState(newStatus) && !ord.stock_deducted) {
                const meds = this.getMedicines();
                if (ord.items && ord.items.length > 0) {
                    ord.items.forEach(item => {
                        const medToUpdate = meds.find(m => m.id === item.medicine_id);
                        if (medToUpdate) {
                            medToUpdate.stock = Math.max(0, medToUpdate.stock - item.quantity);
                            if (medToUpdate.stock === 0) {
                                medToUpdate.availability = "Out of Stock";
                            }
                        }
                    });
                } else if (ord.medicine_id) {
                    const medToUpdate = meds.find(m => m.id === ord.medicine_id);
                    if (medToUpdate) {
                        medToUpdate.stock = Math.max(0, medToUpdate.stock - ord.quantity);
                        if (medToUpdate.stock === 0) {
                            medToUpdate.availability = "Out of Stock";
                        }
                    }
                }
                ord.stock_deducted = true;
                this.saveMedicines(meds);
            }

            // 2. If transitioning AWAY from shipping states to a status where stock shouldn't be deducted, and it was previously deducted, restore it.
            if (!isStockDeductingState(newStatus) && ord.stock_deducted) {
                const meds = this.getMedicines();
                if (ord.items && ord.items.length > 0) {
                    ord.items.forEach(item => {
                        const medToUpdate = meds.find(m => m.id === item.medicine_id);
                        if (medToUpdate) {
                            medToUpdate.stock += item.quantity;
                            medToUpdate.availability = "Available";
                        }
                    });
                } else if (ord.medicine_id) {
                    const medToUpdate = meds.find(m => m.id === ord.medicine_id);
                    if (medToUpdate) {
                        medToUpdate.stock += ord.quantity;
                        medToUpdate.availability = "Available";
                    }
                }
                ord.stock_deducted = false;
                this.saveMedicines(meds);
            }

            this.saveOrders(ords);
            return true;
        }
    };

    // Auto-inject client Cart and Checkout UI
    document.addEventListener("DOMContentLoaded", function () {
        const session = window.db.getSession();
        if (session && session.role === 'client') {
            const navLinks = document.querySelector(".premium-capsule-nav .nav-links, .navbar .nav-links");
            if (navLinks && !document.getElementById("cartNavLink")) {
                const li = document.createElement("li");
                li.id = "cartNavLink";
                li.style.cssText = "margin-left: 0.5rem; display: flex; align-items: center;";
                li.innerHTML = `
                    <a href="#" onclick="window.primecare_toggleCart(event)" style="background-color: #facc15; color: #001270; font-weight: 800; padding: 0.45rem 1.15rem; border-radius: 99px; display: inline-flex; align-items: center; gap: 0.4rem; text-decoration: none; border: none; font-size: 0.85rem; transition: all 0.2s ease; box-shadow: 0 4px 10px rgba(250, 204, 21, 0.25);">
                        🛒 Cart (<span id="cartCountBadge" style="font-weight: 900; color: #001270;">0</span>)
                    </a>
                `;
                if (navLinks.children.length > 0) {
                    navLinks.insertBefore(li, navLinks.lastElementChild);
                } else {
                    navLinks.appendChild(li);
                }
            }

            if (!document.getElementById("primecareCartModal")) {
                const styleSheet = document.createElement("style");
                styleSheet.textContent = `
                    .cart-modal-overlay {
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background-color: rgba(15, 23, 42, 0.6);
                        display: none;
                        align-items: center;
                        justify-content: center;
                        z-index: 12000;
                        backdrop-filter: blur(4px);
                        padding: 1rem;
                    }
                    .cart-modal-container {
                        background-color: white;
                        border-radius: 12px;
                        width: 100%;
                        max-width: 600px;
                        max-height: 85vh;
                        display: flex;
                        flex-direction: column;
                        box-shadow: 0 20px 25px -5px rgba(0,0,0,0.15), 0 10px 10px -5px rgba(0,0,0,0.04);
                        animation: slideUpPC 0.22s ease-out;
                    }
                    @keyframes slideUpPC {
                        from { opacity: 0; transform: translateY(20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .cart-modal-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 1.25rem 1.5rem;
                        border-bottom: 1px solid #e2e8f0;
                        background-color: #f8fafc;
                        border-top-left-radius: 12px;
                        border-top-right-radius: 12px;
                    }
                    .cart-modal-body {
                        flex: 1;
                        overflow-y: auto;
                        padding: 1.5rem;
                    }
                    .cart-modal-footer {
                        padding: 1rem 1.5rem;
                        border-top: 1px solid #e2e8f0;
                        display: flex;
                        justify-content: flex-end;
                        gap: 0.75rem;
                        background-color: #f8fafc;
                        border-bottom-left-radius: 12px;
                        border-bottom-right-radius: 12px;
                    }
                    .cart-item-row {
                        background: #ffffff;
                        border: 1px solid #e2e8f0;
                        border-radius: 8px;
                        margin-bottom: 0.75rem;
                        padding: 1rem;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        box-shadow: 0 1px 2px rgba(0,0,0,0.02);
                        gap: 0.5rem;
                    }
                    .cart-qty-ctrl {
                        display: flex;
                        align-items: center;
                        gap: 0.25rem;
                    }
                    .cart-qty-btn {
                        width: 28px;
                        height: 28px;
                        border: 1px solid #cbd5e1;
                        border-radius: 4px;
                        background: #f1f5f9;
                        cursor: pointer;
                        font-weight: bold;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        transition: background-color 0.1s;
                    }
                    .cart-qty-btn:hover { background: #cbd5e1; }
                    .cart-qty-val {
                        width: 44px;
                        text-align: center;
                        border: 1px solid #cbd5e1;
                        border-radius: 4px;
                        font-size: 0.85rem;
                        padding: 0.2rem 0;
                        font-weight: 750;
                    }
                    .cart-del-btn {
                        background: #fee2e2;
                        color: #dc2626;
                        border: 1px solid #fecaca;
                        border-radius: 4px;
                        width: 30px;
                        height: 30px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        cursor: pointer;
                        font-size: 0.95rem;
                        transition: background-color 0.15s;
                    }
                    .cart-del-btn:hover { background: #fca5a5; }
                    .checkout-form-box {
                        background-color: #f0fdf4;
                        border: 1px dashed #86efac;
                        border-radius: 8px;
                        padding: 1.25rem;
                        margin-top: 1.5rem;
                    }
                `;
                document.head.appendChild(styleSheet);

                const modal = document.createElement("div");
                modal.id = "primecareCartModal";
                modal.className = "cart-modal-overlay";
                modal.onclick = function(e) {
                    if (e.target === modal) window.primecare_toggleCart();
                };
                modal.innerHTML = `
                    <div class="cart-modal-container">
                        <div class="cart-modal-header">
                            <h3 style="margin:0; font-size:1.3rem; font-weight:800; color:var(--primary-dark)">🛒 My Pharmacy Cart</h3>
                            <button onclick="window.primecare_toggleCart()" style="border:none; background:none; font-size:1.5rem; cursor:pointer; color:#64748b">&times;</button>
                        </div>
                        <div class="cart-modal-body" id="primecareCartBody">
                            <!-- Populated in render -->
                        </div>
                        <div class="cart-modal-footer">
                            <button class="btn btn-outline btn-sm" onclick="window.primecare_toggleCart()" style="background:white; border-color:#cbd5e1">Keep Browsing</button>
                            <button class="btn btn-primary btn-sm" id="cartProceedBtn" onclick="window.primecare_showCheckoutForm()" style="background-color:#1e40af">Proceed to Checkout &raquo;</button>
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);
            }

            window.primecare_toggleCart = function(e) {
                if (e) e.preventDefault();
                const modal = document.getElementById("primecareCartModal");
                if (modal.style.display === "flex") {
                    modal.style.display = "none";
                } else {
                    modal.style.display = "flex";
                    window.primecare_renderCartItems();
                }
            };

            window.primecare_updateCountBadge = function() {
                const count = window.db.getCart().reduce((sum, item) => sum + item.quantity, 0);
                const badge = document.getElementById("cartCountBadge");
                if (badge) badge.textContent = count;
                
                const dtBadge = document.getElementById("detailCartBadge");
                if (dtBadge) dtBadge.textContent = count;
            };

            window.primecare_addToCartAndAlert = function(id, qty = 1, silent = false, event = null) {
                const isAdded = window.db.addToCart(id, qty);
                if (isAdded) {
                    window.primecare_updateCountBadge();
                    
                    // Detect triggering element for fly-to-cart animation
                    const triggerEl = event || (window.event ? window.event.currentTarget || window.event.target : null);
                    if (triggerEl && window.primecare_flyToCart) {
                        window.primecare_flyToCart(triggerEl);
                    }
                    
                    if (!silent) {
                        window.primecare_toast("Medicine successfully added to your Cart! Click 'Cart' to checkout.", "success");
                    }
                } else {
                    window.primecare_toast("Unable to add item to cart. Stock is insufficient or item is invalid.", "danger");
                }
            };

            window.primecare_renderCartItems = function() {
                const body = document.getElementById("primecareCartBody");
                const cart = window.db.getCart();
                const proceedBtn = document.getElementById("cartProceedBtn");

                if (cart.length === 0) {
                    body.innerHTML = `
                        <div style="text-align:center; padding:3rem 1rem; color:#64748b">
                            <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" style="margin:0 auto 1rem; color:#94a3b8"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                            <h4 style="margin:0 0 0.25rem 0; font-weight:700">Your wholesale cart is empty</h4>
                            <p style="font-size:0.85rem; margin-bottom:0">Select medical compounds from the list and press 'Add to Cart' to start compiling wholesale batches.</p>
                        </div>
                    `;
                    if (proceedBtn) proceedBtn.style.display = "none";
                    return;
                }

                if (proceedBtn) proceedBtn.style.display = "inline-flex";

                let cartHtml = `<div style="margin-bottom: 1.5rem">`;
                let totalCost = 0;
                cart.forEach(item => {
                    const rowCost = item.price * item.quantity;
                    totalCost += rowCost;
                    cartHtml += `
                        <div class="cart-item-row">
                            <div style="flex:1">
                                <strong style="color:#1e3a8a; font-size:1.05rem; display:block">${item.name}</strong>
                                <span style="font-size:0.75rem; color:#64748b; background:#f1f5f9; padding:2px 6px; border-radius:4px; font-weight:600">${item.category} Form</span>
                                <span style="font-size:0.75rem; color:#15803d; font-weight:700; margin-left:0.5rem">Price: ₱${item.price}/Box</span>
                            </div>
                            <div class="cart-qty-ctrl">
                                <button type="button" class="cart-qty-btn" onclick="window.primecare_adjustQty(${item.id}, -1)">&minus;</button>
                                <input type="text" class="cart-qty-val" value="${item.quantity}" readonly>
                                <button type="button" class="cart-qty-btn" onclick="window.primecare_adjustQty(${item.id}, 1)">&plus;</button>
                            </div>
                            <div style="text-align:right; min-width:80px">
                                <strong style="color:var(--text-color); font-size:1rem">₱${rowCost}</strong>
                            </div>
                            <div>
                                <button type="button" class="cart-del-btn" onclick="window.primecare_removeCartItem(${item.id})">&times;</button>
                            </div>
                        </div>
                    `;
                });

                const shippingFee = totalCost >= 1000 ? 0 : 50;
                const grandTotal = totalCost + shippingFee;
                const shippingDisplay = shippingFee === 0 ? "FREE (Promo)" : `₱${shippingFee}`;

                cartHtml += `
                    </div>
                    <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:1.25rem; margin-top:1rem; font-size:0.9rem">
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.35rem">
                            <span style="color:#475569">Subtotal:</span>
                            <span style="font-weight:600">₱${totalCost}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; border-bottom:1px solid #cbd5e1; padding-bottom:0.5rem">
                            <span style="color:#475569">Shipping Fee:</span>
                            <span style="font-weight:600; color:${shippingFee === 0 ? '#15803d' : '#475569'}">${shippingDisplay}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:center">
                            <span style="font-weight:700; color:#1e293b">Grand Total:</span>
                            <strong style="font-size:1.3rem; color:#1e40af">₱${grandTotal}</strong>
                        </div>
                    </div>
                    <div id="checkoutFormPlaceholder"></div>
                `;

                body.innerHTML = Math.max(...cart.map(c=>c.id)) ? cartHtml : '';
            };

            window.primecare_adjustQty = function(id, delta) {
                const cart = window.db.getCart();
                const item = cart.find(c => c.id === id);
                if (item) {
                    const newQty = item.quantity + delta;
                    if (newQty > item.stock) {
                        window.primecare_toast(`Only ${item.stock} boxes of ${item.name} are available in active warehouse storage.`, "warning");
                        return;
                    }
                    if (newQty < 1) return;
                    window.db.updateCartQuantity(id, newQty);
                    window.primecare_renderCartItems();
                    window.primecare_updateCountBadge();
                }
            };

            window.primecare_removeCartItem = function(id) {
                window.db.removeFromCart(id);
                window.primecare_renderCartItems();
                window.primecare_updateCountBadge();
            };

            window.primecare_showCheckoutForm = function() {
                const placeholder = document.getElementById("checkoutFormPlaceholder");
                if (!placeholder) return;

                const proceedBtn = document.getElementById("cartProceedBtn");
                if (proceedBtn) proceedBtn.style.display = "none";

                const cart = window.db.getCart();
                const totalCost = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                const summaryHtml = cart.map(item => `• ${item.name} (${item.quantity} Boxes) - ₱${item.price * item.quantity}`).join("<br>");

                const shippingFee = totalCost >= 1000 ? 0 : 50;
                const grandTotal = totalCost + shippingFee;
                const shippingDisplay = shippingFee === 0 ? "FREE" : `₱${shippingFee}`;

                placeholder.innerHTML = `
                    <div class="checkout-form-box">
                        <h4 style="margin:0 0 0.5rem; text-transform:uppercase; font-size:0.8rem; color:#15803d; font-weight:800; letter-spacing:0.05em">Single-Transaction Wholesale Checkout</h4>
                        <p style="font-size:0.8rem; color:#475569; margin-bottom:1rem">Review order totals and fill in shipping details below. All compiled cart items will process as ONE purchase transaction.</p>
                        
                        <div style="background:white; border:1px solid #ccebbe; border-radius:6px; padding:0.75rem; margin-bottom:1rem; font-size:0.85rem; color:#1b4332">
                            <strong>Order Summary Breakdown:</strong><br>
                            ${summaryHtml}<br>
                            <div style="border-top:1px solid #cbd5e1; margin-top:0.5rem; padding-top:0.5rem; display:grid; gap:0.25rem;">
                                <div>Subtotal: ₱${totalCost}</div>
                                <div>Shipping Fee: ${shippingDisplay}</div>
                                <div style="font-weight:800; font-size:0.95rem; color:#1e3a8a">Grand Total: ₱${grandTotal}</div>
                            </div>
                        </div>

                        <form id="pcCheckoutForm" onsubmit="window.primecare_executeCheckout(event)">
                            <div class="form-group" style="margin-bottom:0.75rem">
                                <label style="display:block; font-size:0.75rem; font-weight:700; color:#374151; margin-bottom:0.25rem">Full Name / Hospital Institution</label>
                                <input type="text" id="chkFullname" value="${session.fullname}" required style="width:100%; padding:0.4rem; border:1px solid #cbd5e1; border-radius:4px; font-size:0.85rem">
                            </div>
                            <div class="form-group" style="margin-bottom:0.75rem">
                                <label style="display:block; font-size:0.75rem; font-weight:700; color:#374151; margin-bottom:0.25rem">Contact Phone Number</label>
                                <input type="text" id="chkContact" placeholder="e.g. 0917-XXX-XXXX" required style="width:100%; padding:0.4rem; border:1px solid #cbd5e1; border-radius:4px; font-size:0.85rem">
                            </div>
                            <div class="form-group" style="margin-bottom:0.75rem">
                                <label style="display:block; font-size:0.75rem; font-weight:700; color:#374151; margin-bottom:0.25rem">Delivery Address</label>
                                <textarea id="chkAddress" rows="2" placeholder="Complete hospital or warehouse destination, building, floor..." required style="width:100%; padding:0.4rem; border:1px solid #cbd5e1; border-radius:4px; font-size:0.85rem; resize:vertical"></textarea>
                            </div>
                            <div class="form-group" style="margin-bottom:1rem">
                                <label style="display:block; font-size:0.75rem; font-weight:700; color:#374151; margin-bottom:0.25rem">Optional Delivery / Payment Notes</label>
                                <input type="text" id="chkNotes" placeholder="e.g. Deliver to emergency room storage cabinet B" style="width:100%; padding:0.4rem; border:1px solid #cbd5e1; border-radius:4px; font-size:0.85rem">
                            </div>

                            <button type="submit" class="btn btn-success" style="width:100%; background-color:#16a34a; border-color:#16a34a; color:white; font-size:0.9rem; font-weight:700; padding:0.6rem; cursor:pointer">
                                Confirm & Dispatch Wholesale Order &raquo;
                            </button>
                        </form>
                    </div>
                `;

                placeholder.scrollIntoView({ behavior: 'smooth' });
            };

            window.primecare_executeCheckout = function(e) {
                e.preventDefault();
                const name = document.getElementById("chkFullname").value.trim();
                const contact = document.getElementById("chkContact").value.trim();
                const address = document.getElementById("chkAddress").value.trim();
                const notes = document.getElementById("chkNotes").value.trim();

                const orderPlaced = window.db.checkoutCart(name, address, contact, notes);
                if (orderPlaced) {
                    // Instantly hide the modal container so the user knows it has been processed
                    const modal = document.getElementById("primecareCartModal");
                    if (modal) {
                        modal.style.display = "none";
                    }

                    window.location.href = "client_my_inquiries.html#orders";
                    // If we are already on client_my_inquiries.html, the above hash-link navigation won't reload the page. Force reload.
                    if (window.location.pathname.includes("client_my_inquiries.html")) {
                        window.location.reload();
                    }
                } else {
                    window.primecare_toast("Unable to process checkout. Your cart may be empty.", "danger");
                }
            };

            window.addEventListener('storage', window.primecare_updateCountBadge);
            window.addEventListener('cartUpdated', window.primecare_updateCountBadge);
            window.primecare_updateCountBadge();
        }
    });
})();
