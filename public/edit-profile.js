document.addEventListener('DOMContentLoaded', () => {
    const editProfileForm = document.getElementById('edit-profile-form');
    const displayNameInput = document.getElementById('displayName');
    const avatarInput = document.getElementById('avatar');
    const responseMessage = document.getElementById('response-message');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        window.location.href = '/login';
        return;
    }

    // --- Step 1: Fetch current profile data to populate the form ---
    const fetchCurrentData = async () => {
        try {
            // We can get the display name and avatar from localStorage for simplicity
            // or fetch from the server again if we need the absolute latest data.
            // Using localStorage is faster here.
            displayNameInput.value = currentUser.displayName;
            avatarInput.value = currentUser.avatar;
        } catch (error) {
            responseMessage.textContent = 'Không thể tải dữ liệu hiện tại.';
            responseMessage.className = 'response-message error';
        }
    };

    // --- Step 2: Handle form submission ---
    editProfileForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const updatedData = {
            displayName: displayNameInput.value,
            avatar: avatarInput.value
        };

        try {
            const response = await fetch(`/api/profile/${currentUser.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedData)
            });

            const result = await response.json();

            if (result.success) {
                // --- Step 3: Update localStorage and redirect ---
                localStorage.setItem('currentUser', JSON.stringify(result.user));
                window.location.href = `/profile?id=${currentUser.id}`;
            } else {
                responseMessage.textContent = result.message || 'Cập nhật thất bại.';
                responseMessage.className = 'response-message error';
            }
        } catch (error) {
            responseMessage.textContent = 'Không thể kết nối đến máy chủ.';
            responseMessage.className = 'response-message error';
        }
    });

    // --- Initial setup ---
    fetchCurrentData();
});
