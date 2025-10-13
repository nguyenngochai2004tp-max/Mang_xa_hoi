document.addEventListener('DOMContentLoaded', () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const logoutBtn = document.getElementById('logout-btn');
    const currentUserAvatar = document.getElementById('current-user-avatar');
    const currentUserName = document.getElementById('current-user-name');

    const profileHeader = document.getElementById('profile-header');
    const userPostsContainer = document.getElementById('user-posts-container');
    const likedPostsContainer = document.getElementById('liked-posts-container');

    if (!currentUser) {
        window.location.href = '/login';
        return;
    }

    currentUserName.textContent = currentUser.displayName;
    currentUserAvatar.src = currentUser.avatar;

    const params = new URLSearchParams(window.location.search);
    const profileUserId = params.get('id') || currentUser.id;

    const fetchProfileData = async () => {
        try {
            const profileResponse = await fetch(`/api/profile/${profileUserId}`);
            if (!profileResponse.ok) throw new Error('Không thể tải thông tin trang cá nhân.');
            const profileData = await profileResponse.json();

            if (profileData.success) {
                renderProfile(profileData.profile);
                renderPosts(profileData.posts, userPostsContainer, currentUser);
                renderPosts(profileData.likedPosts, likedPostsContainer, currentUser);

                // Nếu xem trang người khác, lấy trạng thái bạn bè
                if (String(profileUserId) !== String(currentUser.id)) {
                    const friendStatusResponse = await fetch(`/api/friendship-status/${profileUserId}?currentUser=${currentUser.id}`);
                    const friendStatusData = await friendStatusResponse.json();
                    if (friendStatusData.success) {
                        renderFriendAction(friendStatusData.status);
                    }
                }
            } else {
                profileHeader.innerHTML = `<p>${profileData.message}</p>`;
            }
        } catch (error) {
            console.error('Lỗi:', error);
            profileHeader.innerHTML = `<p>Đã xảy ra lỗi khi tải trang.</p>`;
        }
    };

    const renderFriendAction = (status) => {
        const container = document.getElementById('friend-action-container');
        let buttonHtml = '';
        switch (status) {
            case 'friends':
                buttonHtml = '<button id="unfriend-btn">Hủy kết bạn</button>';
                break;
            case 'request_sent':
                buttonHtml = '<button id="cancel-request-btn">Hủy yêu cầu</button>';
                break;
            case 'request_received':
                buttonHtml = `
                    <button id="accept-request-btn">Chấp nhận yêu cầu</button>
                    <button id="reject-request-btn">Từ chối yêu cầu</button>
                `;
                break;
            case 'not_friends':
                buttonHtml = '<button id="add-friend-btn">Thêm bạn bè</button>';
                break;
        }
        container.innerHTML = buttonHtml;
        attachFriendActionListeners(status);
    };

    const attachFriendActionListeners = (status) => {
        const actionBtnClickHandler = async (endpoint, successStatus) => {
            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: currentUser.id, friendId: profileUserId })
                });
                const result = await response.json();
                if (result.success) {
                    renderFriendAction(successStatus || result.newStatus);
                } else {
                    alert(`Lỗi: ${result.message}`);
                }
            } catch (error) {
                alert('Lỗi kết nối máy chủ.');
            }
        };

        switch (status) {
            case 'friends':
                document.getElementById('unfriend-btn').onclick = () => actionBtnClickHandler('/api/unfriend', 'not_friends');
                break;
            case 'request_sent':
                document.getElementById('cancel-request-btn').onclick = () => actionBtnClickHandler('/api/cancel-request', 'not_friends');
                break;
            case 'request_received':
                document.getElementById('accept-request-btn').onclick = () => actionBtnClickHandler('/api/accept-request', 'friends');
                document.getElementById('reject-request-btn').onclick = () => actionBtnClickHandler('/api/reject-request', 'not_friends');
                break;
            case 'not_friends':
                document.getElementById('add-friend-btn').onclick = () => actionBtnClickHandler('/api/add-friend', 'request_sent');
                break;
        }
    };

    const renderProfile = (profile) => {
        profileHeader.innerHTML = `
            <img src="${profile.avatar}" alt="Avatar" class="avatar-large">
            <h2>${profile.displayName}</h2>
        `;
        // Chỉ hiển thị nút chỉnh sửa nếu đây là trang của người dùng hiện tại
        if (String(profile.id) === String(currentUser.id)) {
            const editButton = document.createElement('button');
            editButton.id = 'edit-profile-btn';
            editButton.textContent = 'Chỉnh sửa trang cá nhân';
            profileHeader.appendChild(editButton);
            attachEditProfileListeners(profile);
        }
    };

    const attachEditProfileListeners = (profile) => {
        const modal = document.getElementById('edit-profile-modal');
        const editBtn = document.getElementById('edit-profile-btn');
        const closeBtn = modal.querySelector('.close-btn');
        const editForm = document.getElementById('edit-profile-form');
        const errorMessage = document.getElementById('edit-error-message');

        editBtn.onclick = () => {
            // Điền thông tin hiện tại vào form
            document.getElementById('edit-displayName').value = profile.displayName;
            document.getElementById('edit-avatar').value = profile.avatar;
            modal.style.display = 'block';
        };

        closeBtn.onclick = () => {
            modal.style.display = 'none';
        };

        window.onclick = (event) => {
            if (event.target == modal) {
                modal.style.display = 'none';
            }
        };

        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const newDisplayName = e.target.displayName.value;
            const newAvatar = e.target.avatar.value;

            try {
                const response = await fetch(`/api/profile/${currentUser.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ displayName: newDisplayName, avatar: newAvatar })
                });
                const result = await response.json();
                if (result.success) {
                    // Cập nhật lại UI và localStorage
                    localStorage.setItem('currentUser', JSON.stringify(result.user));
                    modal.style.display = 'none';
                    fetchProfileData(); // Tải lại dữ liệu để cập nhật trang
                } else {
                    errorMessage.textContent = result.message;
                }
            } catch (error) {
                errorMessage.textContent = 'Lỗi kết nối máy chủ.';
            }
        });
    };

    logoutBtn.addEventListener('click', async () => {
        await fetch('/api/logout', { method: 'POST' });
        localStorage.removeItem('currentUser'); // Sử dụng localStorage
        window.location.href = '/login';
    });

    fetchProfileData();
});
