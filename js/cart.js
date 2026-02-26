/**
 * PABLO CART - ENGINE (FINAL VERSION: ORDERS + STOCK + ADDRESS)
 */

// 1. NOTIFICATION SYSTEM
function showToast(message, duration = 3000) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// 2. RENDER CART
function renderCart() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const container = document.getElementById("cart-items");
    const totalEl = document.getElementById("total-price");
    if (!container) return;
    if (cart.length === 0) {
        container.innerHTML = `<p style="color:#444; padding:50px 0; text-align:center;">YOUR BAG IS CURRENTLY EMPTY.</p>`;
        if(totalEl) totalEl.innerText = "₦0";
        return;
    }
    let total = 0;
    container.innerHTML = cart.map((item, index) => {
        const itemTotal = Number(item.price) * Number(item.qty);
        total += itemTotal;
        return `
            <div class="cart-item" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <img src="${item.image}" class="cart-img" style="width:60px; height:60px; object-fit:cover;">
                <div style="flex:1; margin-left:15px;">
                    <h4 style="margin:0; font-size:11px; letter-spacing:1px;">${item.name.toUpperCase()}</h4>
                    <p style="color:#666; font-size:0.7rem; margin:5px 0;">QTY: ${item.qty}</p>
                    <button onclick="removeItem(${index})" style="background:none; border:none; color:red; cursor:pointer; padding:0; font-size:0.7rem; text-decoration:underline;">REMOVE</button>
                </div>
                <div style="font-weight:700; font-size:11px;">₦${itemTotal.toLocaleString()}</div>
            </div>
        `;
    }).join('');
    if(totalEl) totalEl.innerText = `₦${total.toLocaleString()}`;
}

// 3. REMOVE ITEM
function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
    showToast("ITEM REMOVED");
}

// --- NEW: COMBINED SYNC FUNCTION ---
async function finalizeOrder(email, address, cart, total, reference) {
    try {
        // 1. SAVE TO ORDERS TABLE
        const { error: orderError } = await _supabase.from('orders').insert([{
            customer_email: email,
            shipping_address: address,
            items: cart,
            total_amount: total,
            payment_ref: reference,
            status: 'PAID'
        }]);

        if (orderError) throw orderError;

        // 2. UPDATE PRODUCT STOCK
        for (const item of cart) {
            const { data: p } = await _supabase.from('products').select('stock').eq('id', item.id).single();
            if (p) {
                const newStock = Math.max(0, p.stock - item.qty);
                await _supabase.from('products').update({ stock: newStock }).eq('id', item.id);
            }
        }
        return true;
    } catch (err) {
        console.error("Order Sync Error:", err);
        return false;
    }
}

// 4. PAYSTACK CHECKOUT
function payWithPaystack() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const email = document.getElementById("customer-email")?.value.trim();
    const address = document.getElementById("customer-address")?.value.trim();
    
    // VALIDATIONS
    if (cart.length === 0) return showToast("BAG IS EMPTY");
    if (!email || !email.includes("@")) return showToast("VALID EMAIL REQUIRED");
    if (!address || address.length < 10) return showToast("FULL DELIVERY ADDRESS REQUIRED");

    const total = cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.qty)), 0);
    const btn = document.querySelector('button[onclick="payWithPaystack()"]');
    
    btn.innerText = "OPENING GATEWAY...";
    btn.disabled = true;

    try {
        const handler = PaystackPop.setup({
            key: 'pk_test_1d119d2364a3c2b0290bd293a6e818906ee1eed4',
            email: email,
            amount: Math.round(total * 100),
            currency: 'NGN',
            callback: function(response) {
                showToast("PAYMENT SUCCESSFUL. PROCESSING...");
                
                finalizeOrder(email, address, cart, total, response.reference).then(() => {
                    localStorage.removeItem("cart");
                    window.location.href = "index.html";
                });
            },
            onClose: function() {
                showToast("PAYMENT CANCELLED");
                btn.innerText = "SECURE CHECKOUT";
                btn.disabled = false;
            }
        });

        handler.openIframe();

    } catch (err) {
        console.error("Paystack Init Error:", err);
        showToast("INITIALIZATION ERROR");
        btn.innerText = "SECURE CHECKOUT";
        btn.disabled = false;
    }
}

// 5. BOOTSTRAP
document.addEventListener("DOMContentLoaded", renderCart);