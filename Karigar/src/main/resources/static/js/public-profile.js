// Global variable to store the profile ID we are looking at
let currentShopProfileId = null;

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const profileId = urlParams.get('id');

    if (!profileId) {
        document.getElementById('errorMessage').textContent = "Shop not found. No ID provided.";
        document.getElementById('errorMessage').style.display = 'block';
        return;
    }

    try {
        // 1. Fetch Profile Info
        const profileResponse = await fetch(`/api/profiles/${profileId}`);
        if (!profileResponse.ok) throw new Error("Profile not found.");
        const profile = await profileResponse.json();

        currentShopProfileId = profile.profileId; // Save it globally

        document.getElementById('shopName').textContent = profile.businessName;
        document.getElementById('shopSpecialty').textContent = profile.specialty;
        document.getElementById('shopLocation').textContent = profile.location;
        document.getElementById('shopBio').textContent = profile.bio;
        document.getElementById('shopContent').style.display = 'block';

        // 2. Fetch Follower Data
        updateFollowerCount();

        // 3. Fetch Creations
        const creationsResponse = await fetch(`/api/creations/profile/${currentShopProfileId}`);
        if (creationsResponse.ok) {
            const creations = await creationsResponse.json();
            const grid = document.getElementById('portfolioGrid');

            if (creations.length === 0) {
                grid.innerHTML = "<p>This creator hasn't posted anything yet.</p>";
                return;
            }

            creations.forEach(item => {
                const card = `
                    <div class="item-card">
                        <h3>${item.title}</h3>
                        <p class="price-tag">₹${item.price}</p>
                        <p><small>${item.category}</small></p>
                        <p>${item.description}</p>
                        ${item.imageUrl ? `<img src="${item.imageUrl}" style="width:100%; border-radius:5px; margin-top: 10px;">` : ''}
                        <button class="buy-btn">Buy Now / Inquire</button>
                    </div>
                `;
                grid.innerHTML += card;
            });
        }
    } catch (error) {
        document.getElementById('errorMessage').textContent = "Error loading shop: " + error.message;
        document.getElementById('errorMessage').style.display = 'block';
    }
});

// --- NEW FOLLOW SYSTEM FUNCTIONS ---

async function updateFollowerCount() {
    if (!currentShopProfileId) return;
    try {
        const response = await fetch(`/api/follow/count/${currentShopProfileId}`);
        const count = await response.text();
        document.getElementById('followerCountDisplay').textContent = count;
    } catch (error) {
        console.error("Error fetching follower count:", error);
    }
}

async function checkFollowStatus() {
    const viewerId = document.getElementById('viewerUserId').value;
    if (!viewerId || !currentShopProfileId) return;

    try {
        const response = await fetch(`/api/follow/status/${viewerId}/${currentShopProfileId}`);
        const isFollowing = (await response.text()) === 'true'; // Convert text response to boolean

        const btn = document.getElementById('followBtn');
        if (isFollowing) {
            btn.textContent = "Following";
            btn.classList.add('following');
        } else {
            btn.textContent = "Follow";
            btn.classList.remove('following');
        }
    } catch (error) {
        console.error("Error checking follow status:", error);
    }
}

async function toggleFollow() {
    const viewerId = document.getElementById('viewerUserId').value;
    if (!viewerId) {
        alert("Please enter your User ID at the top right to follow this shop!");
        return;
    }

    try {
        const response = await fetch(`/api/follow/${viewerId}/${currentShopProfileId}`, { method: 'POST' });
        if (response.ok) {
            // Update the UI instantly
            checkFollowStatus();
            updateFollowerCount();
        }
    } catch (error) {
        console.error("Error toggling follow:", error);
    }
}