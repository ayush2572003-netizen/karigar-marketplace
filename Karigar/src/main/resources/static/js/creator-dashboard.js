// We need to store the profile ID globally so we can attach new creations to it
let currentProfileId = null;

async function loadDashboard() {
    const userId = document.getElementById('loginUserId').value;
    if (!userId) { alert("Please enter a User ID"); return; }

    try {
        const response = await fetch(`/api/profiles/${userId}`);
        if (response.ok) {
            const profile = await response.json();
            if (!profile) {
                alert("No profile found for this User ID.");
                return;
            }

            // 1. Display Profile Info
            document.getElementById('displayBusinessName').textContent = profile.businessName;
            document.getElementById('displaySpecialty').textContent = profile.specialty;
            document.getElementById('displayLocation').textContent = profile.location;
            document.getElementById('displayBio').textContent = profile.bio;

            // 2. SAVE THE PROFILE ID for later use
            currentProfileId = profile.profileId;

            // 3. Switch UI
            document.getElementById('loginSection').style.display = 'none';
            document.getElementById('dashboardContent').style.display = 'block';

            // 4. Fetch their existing creations
            loadPortfolioItems();

        } else {
            alert("Error loading profile. Check the User ID.");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Could not connect to the server.");
    }
}

// Handle adding a new creation
document.getElementById('creationForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!currentProfileId) {
        alert("System error: Profile ID is missing.");
        return;
    }

    const creationData = {
        title: document.getElementById('creationTitle').value,
        category: document.getElementById('creationCategory').value,
        price: document.getElementById('creationPrice').value,
        description: document.getElementById('creationDescription').value,
        imageUrl: document.getElementById('creationImageUrl').value
    };

    try {
        const response = await fetch(`/api/creations/${currentProfileId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(creationData)
        });

        if (response.ok) {
            alert("Added to portfolio!");
            document.getElementById('creationForm').reset();
            loadPortfolioItems(); // Refresh the list instantly
        } else {
            alert("Failed to add creation.");
        }
    } catch (error) {
        console.error("Error:", error);
    }
});

// Fetch and display all creations for this profile
async function loadPortfolioItems() {
    if (!currentProfileId) return;

    try {
        const response = await fetch(`/api/creations/profile/${currentProfileId}`);
        if (response.ok) {
            const creations = await response.json();
            const listDiv = document.getElementById('portfolioList');
            listDiv.innerHTML = ""; // Clear out the old list

            if (creations.length === 0) {
                listDiv.innerHTML = "<p>Your portfolio is empty. Add something above!</p>";
                return;
            }

            // Loop through creations and build HTML
            creations.forEach(item => {
                const itemHtml = `
                    <div class="portfolio-item">
                        <h4>${item.title} - ₹${item.price}</h4>
                        <p><strong>Category:</strong> ${item.category}</p>
                        <p>${item.description}</p>
                        ${item.imageUrl ? `<img src="${item.imageUrl}" alt="item image" style="max-width: 200px;">` : ""}
                    </div>
                `;
                listDiv.innerHTML += itemHtml;
            });
        }
    } catch (error) {
        console.error("Failed to load portfolio:", error);
    }
}