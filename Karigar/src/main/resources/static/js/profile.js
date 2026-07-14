document.addEventListener("DOMContentLoaded", function() {
    // Extract the ID from the end of the URL path
    const pathParts = window.location.pathname.split('/');
    const profileUserId = pathParts[pathParts.length - 1];

    loadProfileData(profileUserId);
});

function loadProfileData(userId) {
    const token = localStorage.getItem('token');

    fetch(`/api/profile/${userId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("Profile not found.");
            }
            return response.json();
        })
        .then(data => {
            renderHeader(data);
            renderPosts(data.posts);
            renderCreations(data.creations);
        })
        .catch(error => {
            console.error("Error loading profile:", error);
            document.getElementById("headerName").innerText = "User not found";
        });
}

function renderHeader(data) {
    document.getElementById("headerName").innerText = data.fullName;

    if (data.avatarUrl) {
        const imgEl = document.getElementById("headerAvatar");
        imgEl.src = data.avatarUrl;
        imgEl.style.display = "block";
        document.getElementById("headerAvatarPlaceholder").style.display = "none";
    }
}

function renderPosts(posts) {
    const container = document.getElementById("postsContainer");
    container.innerHTML = '';

    if (posts.length === 0) {
        container.innerHTML = '<p style="color: gray;">No posts yet.</p>';
        return;
    }

    posts.forEach(post => {
        const postDate = new Date(post.createdAt).toLocaleDateString();
        const imageHtml = post.mediaUrl ? `<img src="${post.mediaUrl}" alt="Post image">` : '';

        container.innerHTML += `
            <div class="post-card">
                <small style="color: gray;">${postDate}</small>
                <p style="margin: 10px 0;">${post.caption || ''}</p>
                ${imageHtml}
            </div>
        `;
    });
}

function renderCreations(creations) {
    const container = document.getElementById("creationsContainer");
    container.innerHTML = '';

    if (creations.length === 0) {
        container.innerHTML = '<p style="color: gray; grid-column: 1 / -1;">Shop is empty.</p>';
        return;
    }

    creations.forEach(item => {
        const imageHtml = item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.title}">` : '<div style="height: 150px; background: #eee;"></div>';

        container.innerHTML += `
            <div class="shop-card">
                ${imageHtml}
                <h4 style="margin: 10px 0 5px 0;">${item.title}</h4>
                <div class="price-tag">₹${item.price}</div>
            </div>
        `;
    });
}