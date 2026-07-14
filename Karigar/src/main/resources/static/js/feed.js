document.addEventListener("DOMContentLoaded", function() {
    loadMyProductsForDropdown();
    loadFeed();
    setupPostForm();
    setupCheckoutForm(); // NEW
});

function loadMyProductsForDropdown() {
    const token = localStorage.getItem('token');
    if (!token) return;

    fetch('/api/users/me', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json())
        .then(user => {
            // --- NEW: POPULATE THE LINKEDIN-STYLE SIDEBAR ---
            document.getElementById("sidebarName").innerText = user.fullName || "Karigar Artisan";
            if (user.avatarUrl) {
                document.getElementById("sidebarAvatar").src = user.avatarUrl;
            }
            document.getElementById("sidebarProfileBtn").href = `/profile/${user.userId}`;

            return fetch(`/api/profile/${user.userId}`, { headers: { 'Authorization': `Bearer ${token}` } });
        })
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById("taggedProduct");
            if (data.creations && data.creations.length > 0) {
                data.creations.forEach(item => {
                    const opt = document.createElement("option");
                    opt.value = item.creationId;
                    opt.text = item.title;
                    select.appendChild(opt);
                });
            } else {
                select.innerHTML = '<option value="">(No products in shop)</option>';
                select.disabled = true;
            }
        })
        .catch(err => console.error("Error loading user data:", err));
}
function setupPostForm() {
    const postForm = document.getElementById("createPostForm");
    const postButton = document.getElementById("postButton");

    if (postForm) {
        postForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const token = localStorage.getItem('token');
            const caption = document.getElementById("postCaption").value;
            const imageFile = document.getElementById("postImage").files[0];
            const taggedProductId = document.getElementById("taggedProduct").value;

            const formData = new FormData();
            formData.append("caption", caption);
            if (imageFile) formData.append("file", imageFile);
            if (taggedProductId) formData.append("creationId", taggedProductId);

            postButton.innerText = "Posting...";
            postButton.disabled = true;

            fetch('/api/posts', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            })
                .then(response => {
                    if (!response.ok) throw new Error("Failed to create post.");
                    return response.json();
                })
                .then(() => {
                    document.getElementById("postCaption").value = "";
                    document.getElementById("postImage").value = "";
                    document.getElementById("taggedProduct").value = "";
                    loadFeed();
                })
                .catch(error => alert(error.message))
                .finally(() => {
                    postButton.innerText = "Post";
                    postButton.disabled = false;
                });
        });
    }
}

function loadFeed() {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login'; return; }

    fetch('/api/posts/feed', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error("Failed to fetch feed.");
            return response.json();
        })
        .then(data => renderFeed(data))
        .catch(error => console.error("Error loading feed:", error));
}

function renderFeed(posts) {
    const feedContainer = document.getElementById("feedContainer");
    if (!feedContainer) return;

    feedContainer.innerHTML = '';

    if (posts.length === 0) {
        feedContainer.innerHTML = '<p style="text-align: center; color: gray;">No posts yet.</p>';
        return;
    }

    posts.forEach(post => {
        const postElement = document.createElement("div");
        postElement.className = "post-card";

        const authorName = post.user ? post.user.fullName || 'Unknown User' : 'Unknown User';
        const postDate = new Date(post.createdAt).toLocaleString();
        const caption = post.caption || '';
        const imageHtml = post.mediaUrl ? `<img src="${post.mediaUrl}" alt="Post image" style="max-width: 100%; border-radius: 8px; margin-top: 10px;">` : '';

        // --- NEW: WIRED UP THE BUY NOW BUTTON ---
        let productCardHtml = '';
        if (post.taggedCreation) {
            const productImg = post.taggedCreation.imageUrl ? `<img src="${post.taggedCreation.imageUrl}" style="width: 70px; height: 70px; object-fit: cover; border-radius: 4px; border: 1px solid #ccc;">` : '';
            // Escape single quotes in the title to prevent JS errors when passing to the function
            const safeTitle = post.taggedCreation.title.replace(/'/g, "\\'");

            productCardHtml = `
                <div style="border: 1px solid #e0e0e0; background: #fafafa; padding: 12px; border-radius: 8px; margin-top: 15px; display: flex; align-items: center; gap: 15px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    ${productImg}
                    <div style="flex-grow: 1;">
                        <h4 style="margin: 0 0 5px 0; color: #333;">${post.taggedCreation.title}</h4>
                        <p style="margin: 0; color: #28a745; font-weight: bold; font-size: 1.1em;">₹${post.taggedCreation.price}</p>
                    </div>
                    <button style="background: #28a745; color: white; border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer; font-weight: bold; white-space: nowrap;" 
                            onclick="openCheckout('${safeTitle}', ${post.taggedCreation.price})">Buy Now</button>
                </div>
            `;
        }

        postElement.innerHTML = `
            <div class="post-header" style="margin-bottom: 10px;">
                <strong>${authorName}</strong>
                <br>
                <small style="color: gray;">${postDate}</small>
            </div>
            <div class="post-body">
                <p style="margin: 0;">${caption}</p>
                ${imageHtml}
                ${productCardHtml}
            </div>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 15px 0 10px 0;">
            <div class="post-actions" style="display: flex; gap: 15px;">
                <button onclick="toggleLike(${post.postId}, this)" style="background:none; border:none; cursor:pointer; font-size: 16px; padding: 5px;">🤍 Like</button>
                <button onclick="toggleComments(${post.postId})" style="background:none; border:none; cursor:pointer; font-size: 16px; padding: 5px;">💬 Comment</button>
            </div>
            
            <div id="comments-section-${post.postId}" style="display: none; margin-top: 15px; border-top: 1px dashed #ccc; padding-top: 15px;">
                <div id="comments-list-${post.postId}" style="margin-bottom: 15px; font-size: 0.9em;"></div>
                <div style="display: flex; gap: 10px;">
                    <input type="text" id="comment-input-${post.postId}" placeholder="Write a comment..." style="flex-grow: 1; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                    <button onclick="postComment(${post.postId})" style="background: #1a73e8; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; font-weight: bold;">Post</button>
                </div>
            </div>
        `;

        feedContainer.appendChild(postElement);
    });
}

// --- EXISTING LIKES/COMMENTS LOGIC ---
window.toggleLike = function(postId, buttonElement) {
    const token = localStorage.getItem('token');
    fetch(`/api/posts/${postId}/like`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` } })
        .then(response => { if (!response.ok) throw new Error("Failed to toggle like"); return response.text(); })
        .then(message => { buttonElement.innerText = message === "Liked" ? "❤️ Liked" : "🤍 Like"; })
        .catch(error => console.error("Error toggling like:", error));
};

window.toggleComments = function(postId) {
    const section = document.getElementById(`comments-section-${postId}`);
    if (section.style.display === "none") {
        section.style.display = "block";
        loadComments(postId);
    } else {
        section.style.display = "none";
    }
};

window.loadComments = function(postId) {
    const token = localStorage.getItem('token');
    fetch(`/api/posts/${postId}/comments`, { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json())
        .then(comments => {
            const list = document.getElementById(`comments-list-${postId}`);
            list.innerHTML = '';
            if (comments.length === 0) {
                list.innerHTML = '<p style="color: gray; margin: 0;">No comments yet.</p>';
                return;
            }
            comments.forEach(c => {
                list.innerHTML += `<div style="margin-bottom: 8px; background: #f4f4f5; padding: 10px; border-radius: 6px;"><strong>${c.authorName}</strong>: ${c.content}</div>`;
            });
        })
        .catch(err => console.error("Error loading comments:", err));
};

window.postComment = function(postId) {
    const token = localStorage.getItem('token');
    const input = document.getElementById(`comment-input-${postId}`);
    const content = input.value.trim();
    if (!content) return;

    fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content })
    })
        .then(res => {
            if (!res.ok) throw new Error("Failed to post comment");
            input.value = '';
            loadComments(postId);
        })
        .catch(err => console.error("Error posting comment:", err));
};

// --- NEW: CHECKOUT MODAL LOGIC ---
window.openCheckout = function(title, price) {
    document.getElementById("checkoutProductName").innerText = title;
    document.getElementById("checkoutProductPrice").innerText = "₹" + price.toFixed(2);
    document.getElementById("checkoutModal").style.display = "flex";
};

window.closeCheckout = function() {
    document.getElementById("checkoutModal").style.display = "none";
    document.getElementById("checkoutForm").reset();
};

function setupCheckoutForm() {
    const checkoutForm = document.getElementById("checkoutForm");
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", function(event) {
            event.preventDefault(); // Prevent page refresh
            alert("Payment Successful! Your order has been placed.");
            closeCheckout();
        });
    }
}