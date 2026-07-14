document.getElementById('regForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const userData = {
        fullName: document.getElementById('fullName').value,
        phoneNumber: document.getElementById('phoneNumber').value,
        userType: document.getElementById('userType').value
    };

    const response = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });

    if (response.ok) {
        alert("Registration Successful!");
        document.getElementById('regForm').reset();
    } else {
        alert("Registration Failed!");
    }
});