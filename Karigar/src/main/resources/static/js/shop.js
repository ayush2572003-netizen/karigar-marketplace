document.addEventListener("DOMContentLoaded", function() {
    loadCreations();
    setupCreationForm();
});

// --- 1. HANDLE PRODUCT UPLOADS ---
function setupCreationForm() {
    const creationForm = document.getElementById("creationForm");
    const uploadBtn = document.getElementById("uploadBtn");

    if (creationForm) {
        creationForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const token = localStorage.getItem('token');
            if (!token) {
                alert("You must be logged in to list a product.");
                window.location.href = '/login';
                return;
            }

            const title = document.getElementById("creationTitle").value;
            const description = document.getElementById("creationDescription").value;
            const price = document.getElementById("creationPrice").value;
            const imageFile = document.getElementById("creationImage").files[0];

            // Package data to send files and text together
            const formData = new FormData();
            formData.append("title", title);
            formData.append("description", description);
            formData.append("price", price);
            formData.append("file", imageFile);

            uploadBtn.innerText = "Publishing...";
            uploadBtn.disabled = true;

            fetch('/api/creations', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            })
                .then(response => {
                    if (!response.ok) throw new Error("Failed to list product.");
                    return response.json();
                })
                .then(data => {
                    console.log("Product listed successfully!", data);
                    creationForm.reset(); // Clear the form
                    loadCreations();      // Refresh the grid
                })
                .catch(error => {
                    console.error("Upload error:", error);
                    alert(error.message);
                })
                .finally(() => {
                    uploadBtn.innerText = "Publish to Marketplace";
                    uploadBtn.disabled = false;
                });
        });
    }
}

// --- 2. FETCH AND RENDER PRODUCTS ---
function loadCreations() {
    const token = localStorage.getItem('token');

    // We still pass the token in case you want to lock the shop to logged-in users only
    fetch('/api/creations', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error("Failed to load marketplace.");
            return response.json();
        })
        .then(data => {
            const productGrid = document.getElementById("productGrid");
            productGrid.innerHTML = '';

            if (data.length === 0) {
                productGrid.innerHTML = '<p style="color: gray;">No products available yet. Be the first to list one!</p>';
                return;
            }

            // Loop through the data and build a card for each product
            data.forEach(item => {
                const card = document.createElement("div");
                card.className = "product-card";

                const author = item.user && item.user.fullName ? item.user.fullName : 'Karigar Artisan';
                const imageHtml = item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.title}">` : '<div style="height: 200px; background: #eee; display:flex; align-items:center; justify-content:center;">No Image</div>';

                card.innerHTML = `
                <div>
                    ${imageHtml}
                    <h3 style="margin: 15px 0 5px 0;">${item.title}</h3>
                    <p style="font-size: 0.9em; color: #777; margin: 0 0 10px 0;">By ${author}</p>
                    <p style="font-size: 0.95em; text-align: left; color: #333;">${item.description}</p>
                </div>
                <div>
                    <div class="price-tag">₹${item.price}</div>
                    <button class="btn-primary" onclick="alert('Checkout feature coming soon!')">Buy Now</button>
                </div>
            `;

                productGrid.appendChild(card);
            });
        })
        .catch(error => console.error("Error loading creations:", error));
}