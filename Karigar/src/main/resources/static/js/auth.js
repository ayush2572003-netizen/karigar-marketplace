// Registration Logic
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            password: document.getElementById('password').value
        };

        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            alert("Registration successful! Redirecting to login.");
            window.location.href = "/login";
        } else {
            alert("Registration failed.");
        }
    });
}

// Login Logic
// Login Logic
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const authData = {
            email: document.getElementById('email').value,
            password: document.getElementById('password').value
        };

        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(authData)
        });

        if (response.ok) {
            const data = await response.json();

            // Store the ID Badge and User ID in the browser's memory!
            localStorage.setItem("jwtToken", data.token);
            localStorage.setItem("userId", data.userId);

            window.location.href = "/feed";
        } else {
            alert("Invalid email or password.");
        }
    });
}