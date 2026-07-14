document.addEventListener("DOMContentLoaded", function() {
    // Ensure this ID matches the <form> ID in your login.html
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function(event) {
            event.preventDefault();

            // Ensure these IDs match the <input> IDs in your login.html
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;

            const loginData = {
                email: email,
                password: password
            };

            fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginData)
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Invalid email or password.');
                    }
                    return response.json();
                })
                .then(data => {
                    // Save the JWT token to the browser's local storage
                    localStorage.setItem('token', data.token);

                    if (data.userId) {
                        localStorage.setItem('userId', data.userId);
                    }

                    // Redirect to the feed page upon successful login
                    window.location.href = '/feed';
                })
                .catch(error => {
                    console.error('Login error:', error);
                    alert(error.message);
                });
        });
    }
});