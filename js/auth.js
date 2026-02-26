/**
 * PABLO STORE - ADMIN AUTH SYSTEM
 */

// LOGIN FUNCTION
async function adminLogin() {
    const email = document.getElementById('admin-email').value;
    const password = document.getElementById('admin-password').value;

    const { data, error } = await _supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (error) {
        showToast("ACCESS DENIED: " + error.message.toUpperCase());
    } else {
        showToast("ACCESS GRANTED");
        setTimeout(() => { window.location.href = 'p-admin.html'; }, 1000);
    }
}

// PROTECTION FUNCTION (Run this on your p-admin.html page)
async function checkAuth() {
    const { data: { session } } = await _supabase.auth.getSession();
    if (!session) {
        window.location.href = 'login.html'; // Kick out intruders
    }
}

// LOGOUT FUNCTION
async function adminLogout() {
    await _supabase.auth.signOut();
    window.location.href = 'index.html';
}