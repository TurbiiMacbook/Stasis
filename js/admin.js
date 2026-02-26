/**
 * PABLO ADMIN - ENGINE (V2: STOCK MANAGEMENT + DESCRIPTIONS)
 */

async function logout() {
    await _supabase.auth.signOut();
    window.location.replace("login.html");
}

// --- NEW: LOAD INVENTORY WITH STOCK INPUTS ---
async function loadInventory() {
    const { data, error } = await _supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Fetch error:", error);
        return;
    }

    const container = document.getElementById("admin-inventory");
    if (!container) return;

    if (!data || data.length === 0) {
        container.innerHTML = `<p style="color:#444; padding:20px;">NO PRODUCTS FOUND.</p>`;
        return;
    }

    container.innerHTML = data.map(item => `
        <div class="inventory-item" style="border-bottom: 1px solid #222; padding: 20px 0; display: flex; align-items: flex-start; justify-content: space-between;">
            <div style="flex: 1; padding-right: 20px;">
                <span style="font-weight:900; font-size: 13px; color:#fff;">${item.name.toUpperCase()}</span>
                <br>
                <span style="font-size:10px; color:#666; text-transform: uppercase;">
                   ID: ${item.id.substring(0,8)}... | ₦${Number(item.price).toLocaleString()}
                </span>
                <p style="font-size: 9px; color: #444; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 1px;">
                    ${item.description ? item.description.substring(0, 40) + '...' : 'NO DESCRIPTION'}
                </p>
            </div>

            <div style="display: flex; align-items: center; gap: 8px;">
                <div style="display: flex; flex-direction: column; align-items: center;">
                    <label style="font-size: 8px; color: #555; margin-bottom: 4px; letter-spacing: 1px;">STOCK</label>
                    <input type="number" id="stock-${item.id}" value="${item.stock}" 
                        style="width: 55px; background: #000; border: 1px solid #333; color: #fff; padding: 6px; text-align: center; font-family: monospace; font-size: 12px;">
                </div>
                
                <button onclick="updateStock('${item.id}')" 
                    style="background: #fff; color: #000; border: none; padding: 8px 12px; font-weight: 900; font-size: 9px; cursor: pointer; border-radius: 2px; margin-top: 12px;">
                    SAVE
                </button>

                <button class="btn-delete" onclick="deleteItem('${item.id}')" 
                    style="margin-top: 12px; height: 28px; display: flex; align-items: center; justify-content: center;">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

// --- NEW: UPDATE STOCK FUNCTION ---
async function updateStock(id) {
    const stockInput = document.getElementById(`stock-${id}`);
    const newStock = parseInt(stockInput.value);
    
    // UI Feedback
    const btn = window.event.target;
    const originalText = btn.innerText;
    btn.innerText = "...";
    btn.disabled = true;

    const { error } = await _supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', id);

    if (error) {
        alert("DATABASE ERROR: " + error.message);
        btn.innerText = "RETRY";
        btn.disabled = false;
    } else {
        btn.innerText = "DONE";
        btn.style.background = "#00c851"; // Success Green
        btn.style.color = "#fff";
        
        setTimeout(() => {
            btn.innerText = originalText;
            btn.style.background = "#fff";
            btn.style.color = "#000";
            btn.disabled = false;
            loadInventory(); // Refresh view
        }, 1000);
    }
}

async function deleteItem(id) {
    if (!confirm("PERMANENTLY REMOVE THIS ITEM?")) return;
    
    const { error } = await _supabase.from('products').delete().eq('id', id);
    
    if (error) {
        alert("DATABASE ERROR: " + error.message);
    } else {
        loadInventory();
    }
}

async function handlePublish() {
    const name = document.getElementById('name').value;
    const price = document.getElementById('price').value;
    const stock = document.getElementById('stock').value;
    const description = document.getElementById('description').value;
    const imageFile = document.getElementById('image').files[0];
    const btn = document.getElementById('pubBtn');

    if (!name || !price || !stock || !imageFile) {
        alert("NAME, PRICE, STOCK, AND IMAGE ARE REQUIRED");
        return;
    }

    btn.innerText = "UPLOADING...";
    btn.disabled = true;

    try {
        const cleanName = imageFile.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
        const fileName = `${Date.now()}-${cleanName}`;

        const { data: imgData, error: imgErr } = await _supabase.storage
            .from('product-images')
            .upload(fileName, imageFile);

        if (imgErr) throw imgErr;

        const { data: urlData } = _supabase.storage.from('product-images').getPublicUrl(fileName);
        const imageUrl = urlData.publicUrl;

        const { error: dbErr } = await _supabase.from('products').insert([
            { 
                name, 
                price: Number(price), 
                stock: Number(stock), 
                description: description, 
                image: imageUrl 
            }
        ]);

        if (dbErr) throw dbErr;

        alert("COLLECTION UPDATED");
        location.reload();

    } catch (err) {
        alert("SYSTEM ERROR: " + err.message);
        btn.innerText = "PUBLISH TO SHOP";
        btn.disabled = false;
    }
}

_supabase.auth.onAuthStateChange((event, session) => {
    if (session) {
        loadInventory();
    } else {
        window.location.replace("login.html");
    }
});

// --- PUSH ALL FUNCTIONS TO GLOBAL WINDOW ---
window.deleteItem = deleteItem;
window.updateStock = updateStock; // Added to Global
window.logout = logout;
window.handlePublish = handlePublish;