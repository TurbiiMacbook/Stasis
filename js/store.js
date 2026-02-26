/**
 * PABLO STORE - PREMIUM ENGINE (V3: AUTO-UNLOCK & DESCRIPTION SYNC)
 */

// 1. MASTER LOCK & COUNTDOWN SYSTEM
async function checkMasterLock() {
    const { data, error } = await _supabase
        .from('site_settings')
        .select('*')
        .eq('id', 1)
        .single();

    if (error) {
        console.error("Lock Check Error:", error);
        return;
    }

    const now = new Date().getTime();
    const targetTime = data.opening_time ? new Date(data.opening_time).getTime() : 0;
    
    // LOGIC: If site is toggled OFF AND we haven't reached the countdown time yet, show Lock Screen.
    if (data && !data.is_open && now < targetTime) {
        renderLockUI(data.opening_time);
    } else {
        // Site is either toggled ON or the Countdown has finished.
        document.body.style.overflow = "auto"; 
        loadDrops();
    }
}

function renderLockUI(openingTime) {
    document.body.innerHTML = `
        <div style="height:100vh; background:#000; color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; font-family:sans-serif; padding:20px;">
            <h1 style="letter-spacing:15px; font-weight:900; font-size: clamp(2rem, 10vw, 4rem); margin:0;">PABLO</h1>
            <p style="color:#444; margin: 20px 0; letter-spacing:3px; font-size:12px; text-transform:uppercase;">Collection Currently Vaulted</p>
            
            <div id="countdown" style="font-family:monospace; font-size: clamp(1.2rem, 5vw, 2.5rem); letter-spacing: 5px; color:#fff; border: 1px solid #222; padding: 25px; margin: 20px 0; min-width: 280px; background: #050505;">
                HMMM....
            </div>
            
            <p style="font-size:10px; color:#222; margin-top:40px; letter-spacing:4px;">PABLOIZZY © 2026</p>
        </div>
    `;
    document.body.style.overflow = "hidden"; 

    if (openingTime) {
        startCountdown(openingTime);
    } else {
        document.getElementById('countdown').innerHTML = "COMING SOON";
    }
}

function startCountdown(targetString) {
    const timerElement = document.getElementById('countdown');
    const targetDate = new Date(targetString).getTime();

    const updateInterval = setInterval(() => {
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance <= 0) {
            clearInterval(updateInterval);
            timerElement.innerHTML = "VAULT OPENING...";
            // Reload page to trigger 'else' block in checkMasterLock
            setTimeout(() => window.location.reload(), 1500);
            return;
        }

        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((distance % (1000 * 60)) / 1000);

        timerElement.innerHTML = `${d}D : ${h.toString().padStart(2, '0')}H : ${m.toString().padStart(2, '0')}M : ${s.toString().padStart(2, '0')}S`;
    }, 1000);
}

// 2. NOTIFICATION SYSTEM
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

// 3. LOAD DROPS (WITH LOW STOCK WARNING & DESCRIPTIONS)
async function loadDrops() {
    const { data, error } = await _supabase.from('products').select('*').order('created_at', { ascending: false });
    const container = document.getElementById("products");

    if (error) return console.error("Cloud Error:", error.message);
    if (!container) return; 
    
    if (!data || data.length === 0) {
        container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:100px; color:#444;">ARCHIVE EMPTY / NEW DROP COMING SOON</div>`;
        return;
    }

    container.innerHTML = data.map(p => {
        const isSoldOut = p.stock <= 0;
        const isLowStock = p.stock > 0 && p.stock <= 5;
        
        return `
        <div class="product-card">
            <img src="${p.image}" class="product-image" alt="${p.name}" style="${isSoldOut ? 'filter: grayscale(1); opacity: 0.4;' : ''}">
            <div class="product-info">
                <div style="display: flex; justify-content: space-between; align-items: baseline;">
                    <h3 style="margin:0; font-size:1.1rem; letter-spacing: 1px;">${p.name.toUpperCase()}</h3>
                    <p style="color:#fff; margin:0; font-weight: 700;">₦${p.price.toLocaleString()}</p>
                </div>

                <p style="font-size: 0.7rem; color: #666; margin: 12px 0; text-transform: uppercase; letter-spacing: 1px; line-height: 1.5; font-weight: 500;">
                    ${p.description || "PABLO SEASONAL DROP — LIMITED AVAILABILITY"}
                </p>

                <div style="margin: 12px 0; min-height: 18px;">
                    ${isSoldOut ? 
                        '<span style="color: #ff4444; font-size: 0.7rem; font-weight: 900; letter-spacing: 2px;">SOLD OUT</span>' : 
                        isLowStock ? 
                        `<span class="pulse-warning" style="color: #ff8c00; font-size: 0.7rem; font-weight: 900; letter-spacing: 1px;">⚠️ ONLY ${p.stock} LEFT</span>` : 
                        '<span style="color: #444; font-size: 0.7rem; letter-spacing: 1px;">IN STOCK</span>'
                    }
                </div>
                
                <button 
                    class="${isSoldOut ? 'btn-sold' : 'btn-premium'}" 
                    ${isSoldOut ? 'disabled' : `onclick="addToBag('${p.id}', '${p.name}', ${p.price}, '${p.image}', ${p.stock})"`}
                    style="${isSoldOut ? 'background: #111; color: #444; cursor: not-allowed; border: 1px solid #222; width:100%;' : 'width:100%;'}">
                    ${isSoldOut ? 'OUT OF STOCK' : 'ADD TO BAG'}
                </button>
            </div>
        </div>
    `;
    }).join('');
}

// 4. ADD TO BAG
function addToBag(id, name, price, image, stock) {
    if (stock <= 0) return showToast("SOLD OUT 😡");

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let existing = cart.find(item => item.id === id);

    if (existing) {
        if (existing.qty >= stock) {
            return showToast("Limited stock reached");
        }
        existing.qty++;
    } else {
        cart.push({ id, name, price, image, qty: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateUI();
    
    if (window.event && window.event.target) {
        const btn = window.event.target;
        const originalText = btn.innerText;
        btn.innerText = "ADDED";
        setTimeout(() => { btn.innerText = originalText; }, 1000);
    }
}

// 5. UPDATE UI
function updateUI() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const badge = document.getElementById("cart-count");
    if (badge) badge.innerText = count;
}

// --- INITIALIZE ---
checkMasterLock(); 
updateUI();

// --- SUPPORT & REFUND LOGIC ---
function contactSupport() {
    const email = "support@pabloizzy.com";
    const subject = "PABLO VAULT - CUSTOMER INQUIRY";
    const body = "Order Number (if applicable): \n\nInquiry:";
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function showRefundPolicy() {
    const modal = document.getElementById('refund-modal');
    if(modal) modal.style.display = "block";
}

function closeModal() {
    const modal = document.getElementById('refund-modal');
    if(modal) modal.style.display = "none";
}

window.onclick = function(event) {
    const modal = document.getElementById('refund-modal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}