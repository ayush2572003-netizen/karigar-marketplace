document.addEventListener("DOMContentLoaded", function() {
    // 1. INJECT FONTAWESOME FOR ICONS
    const fontAwesome = `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">`;

    // 2. THE MASSIVE DARK THEME & ANIMATION CSS INJECTION
    const globalStyles = `
        <style>
            body { background-color: #0b0c10 !important; color: #c5c6c7 !important; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important; margin-top: 0 !important; overflow-x: hidden; }
            .craft-bg { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: -1; background: radial-gradient(circle at 50% 50%, #1f2833 0%, #0b0c10 100%); overflow: hidden; }
            .floating-item { position: absolute; font-size: 2.5rem; opacity: 0.1; animation: float linear infinite; filter: grayscale(20%); }
            .item-1 { top: 15%; left: 10%; animation-duration: 25s; } .item-2 { top: 70%; left: 85%; animation-duration: 20s; animation-direction: reverse; } .item-3 { top: 40%; left: 90%; animation-duration: 30s; } .item-4 { top: 80%; left: 15%; animation-duration: 22s; } .item-5 { top: 20%; left: 70%; animation-duration: 28s; animation-direction: reverse; }
            @keyframes float { 0% { transform: translateY(0) rotate(0deg) scale(1); } 50% { transform: translateY(-120px) rotate(180deg) scale(1.1); } 100% { transform: translateY(0) rotate(360deg) scale(1); } }
            
            .global-nav { background: rgba(31, 40, 51, 0.85) !important; backdrop-filter: blur(12px); border-bottom: 1px solid rgba(102, 252, 241, 0.2); color: white; padding: 15px 30px; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 1000; }
            .create-post-box, .post-card, .column, .settings-wrapper, .profile-header, .shop-card, .modal-content, .profile-widget { background: rgba(31, 40, 51, 0.6) !important; backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.05) !important; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3) !important; color: #fff !important; border-radius: 12px !important; transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease; }
            .post-card:hover, .shop-card:hover { transform: translateY(-8px); box-shadow: 0 15px 45px rgba(102, 252, 241, 0.15) !important; border: 1px solid rgba(102, 252, 241, 0.4) !important; }
            
            input, textarea, select { background: rgba(11, 12, 16, 0.8) !important; border: 1px solid rgba(197, 198, 199, 0.2) !important; color: #fff !important; border-radius: 6px !important; transition: all 0.3s ease; }
            input:focus, textarea:focus, select:focus { outline: none; border-color: #45a29e !important; box-shadow: 0 0 12px rgba(102, 252, 241, 0.3) !important; }
            
            .btn-primary, .btn-success { background: linear-gradient(45deg, #45a29e, #66fcf1) !important; color: #0b0c10 !important; border: none !important; box-shadow: 0 4px 15px rgba(102, 252, 241, 0.2); transition: all 0.3s ease !important; text-transform: uppercase; letter-spacing: 1px; }
            .btn-primary:hover, .btn-success:hover { transform: scale(1.05); box-shadow: 0 6px 20px rgba(102, 252, 241, 0.5); background: linear-gradient(45deg, #66fcf1, #45a29e) !important; }
            
            .nav-brand { font-size: 24px; font-weight: bold; text-decoration: none; color: #66fcf1; letter-spacing: 2px; }
            .nav-links { display: flex; gap: 25px; align-items: center; }
            
            /* --- NEW: ICON ALIGNMENT --- */
            .nav-links a { color: #c5c6c7; text-decoration: none; font-weight: 600; transition: color 0.3s; display: flex; align-items: center; gap: 8px; }
            .nav-links a i { font-size: 1.2em; }
            .nav-links a:hover { color: #66fcf1; }
            
            .btn-logout { display: flex; align-items: center; gap: 8px; background: transparent; border: 2px solid #66fcf1; color: #66fcf1; padding: 6px 16px; border-radius: 4px; cursor: pointer; font-weight: bold; transition: all 0.3s; }
            .btn-logout:hover { background: #66fcf1; color: #0b0c10; }
            h1, h2, h3, h4, strong { color: #66fcf1 !important; } p, small, label, div { color: #c5c6c7 !important; } .price-tag { color: #66fcf1 !important; }
        </style>
    `;

    const bgHtml = `
        <div class="craft-bg">
            <span class="floating-item item-1">✂️</span><span class="floating-item item-2">🧵</span><span class="floating-item item-3">🎨</span><span class="floating-item item-4">🧶</span><span class="floating-item item-5">📐</span>
        </div>
    `;

    // 3. INJECT THE NAVBAR HTML (NOW WITH ICONS)
    const navbarHtml = `
        <nav class="global-nav">
            <a href="/feed" class="nav-brand"><i class="fa-solid fa-scissors" style="margin-right: 10px;"></i>KARIGAR</a>
            <div class="nav-links">
                <a href="/feed"><i class="fa-solid fa-house"></i> Feed</a>
                <a href="/shop"><i class="fa-solid fa-store"></i> Marketplace</a>
                <a href="#" id="navProfileLink"><i class="fa-solid fa-user"></i> My Profile</a>
                <a href="/settings"><i class="fa-solid fa-gear"></i> Settings</a>
                <button class="btn-logout" id="navLogoutBtn"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
            </div>
        </nav>
    `;

    document.head.insertAdjacentHTML('beforeend', fontAwesome);
    document.body.insertAdjacentHTML('afterbegin', globalStyles + bgHtml + navbarHtml);

    const userId = localStorage.getItem('userId');
    const profileLink = document.getElementById("navProfileLink");
    if (userId) {
        profileLink.href = `/profile/${userId}`;
    } else {
        profileLink.style.display = 'none';
    }

    document.getElementById("navLogoutBtn").addEventListener("click", function() {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        window.location.href = '/login';
    });
});