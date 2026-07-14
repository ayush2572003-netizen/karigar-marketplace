document.getElementById('creatorForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    // 1. Get the User ID from the form
    const userId = document.getElementById('userId').value;

    // 2. Gather the profile data
    const profileData = {
        businessName: document.getElementById('businessName').value,
        specialty: document.getElementById('specialty').value,
        location: document.getElementById('location').value,
        bio: document.getElementById('bio').value
    };

    try {
        // 3. Send data to the backend API
        // Notice how we inject the userId directly into the URL!
        const response = await fetch(`/api/profiles/${userId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profileData)
        });

        // 4. Handle the response
        if (response.ok) {
            alert("Creator Profile Saved Successfully!");
            document.getElementById('creatorForm').reset();
        } else {
            alert("Failed to save profile. Make sure you entered a valid User ID.");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong. Check the console.");
    }
});