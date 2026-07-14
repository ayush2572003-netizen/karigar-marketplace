document.addEventListener("DOMContentLoaded", function() {
    loadCurrentUserData();
    setupSettingsForm();
});

// --- 1. PRE-FILL THE FORM WITH EXISTING DATA ---
function loadCurrentUserData() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login';
        return;
    }

    fetch('/api/users/me', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error("Could not fetch user data");
            return response.json();
        })
        .then(data => {
            // Pre-fill Name
            if (data.fullName) {
                document.getElementById("fullName").value = data.fullName;
            }

            // Show existing avatar if they have one
            if (data.avatarUrl) {
                const preview = document.getElementById("currentAvatarPreview");
                preview.src = data.avatarUrl;
                preview.style.display = "block";
                document.getElementById("avatarPlaceholder").style.display = "none";
            }
        })
        .catch(error => console.error("Error loading user data:", error));
}

// --- 2. HANDLE FORM SUBMISSION ---
function setupSettingsForm() {
    const form = document.getElementById("settingsForm");
    const saveBtn = document.getElementById("saveBtn");

    if (form) {
        form.addEventListener("submit", function(event) {
            event.preventDefault();

            const token = localStorage.getItem('token');
            const fullName = document.getElementById("fullName").value;
            const imageFile = document.getElementById("profileImage").files[0];

            const formData = new FormData();
            formData.append("fullName", fullName);
            if (imageFile) {
                formData.append("file", imageFile);
            }

            saveBtn.innerText = "Saving...";
            saveBtn.disabled = true;

            fetch('/api/users/update', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            })
                .then(response => {
                    if (!response.ok) throw new Error("Failed to update profile");
                    return response.json();
                })
                .then(data => {
                    alert("Profile updated successfully!");
                    // Grab the user ID to redirect them to their specific profile page
                    const userId = data.userId || localStorage.getItem('userId');
                    if (userId) {
                        window.location.href = `/profile/${userId}`;
                    } else {
                        window.location.href = '/feed';
                    }
                })
                .catch(error => {
                    console.error("Update error:", error);
                    alert("An error occurred while updating your profile.");
                })
                .finally(() => {
                    saveBtn.innerText = "Save Changes";
                    saveBtn.disabled = false;
                });
        });
    }
}