document.addEventListener('DOMContentLoaded', () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const logoutBtn = document.getElementById('logout-btn');
    const currentUserAvatar = document.getElementById('current-user-avatar');
    const currentUserName = document.getElementById('current-user-name');

    const profileHeader = document.getElementById('profile-header');
    const userPostsContainer = document.getElementById('user-posts-container');
    const likedPostsContainer = document.getElementById('liked-posts-container');
    const friendsContainer = document.getElementById('friends-container');
    const tabs = document.querySelectorAll('.tab-link');
    const tabContents = document.querySelectorAll('.tab-content');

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
            const response = await fetch(`/api/profile/${profileUserId}`);
            if (!response.ok) {
                throw new Error('Không thể tải thông tin trang cá nhân.');
            }
            const data = await response.json();

            if (data.success) {
                renderProfile(data.profile);
                updateFriendStatusButton(profileUserId);
                // Sử dụng renderPosts từ utils.js
                renderPosts(data.posts, userPostsContainer, currentUser);
                renderPosts(data.likedPosts, likedPostsContainer, currentUser);
                // Fetch and render friends list
                fetchAndRenderFriends(profileUserId);
            } else {
                profileHeader.innerHTML = `<p>${data.message}</p>`;
            }
        } catch (error) {
            console.error('Lỗi:', error);
            profileHeader.innerHTML = `<p>Đã xảy ra lỗi khi tải trang.</p>`;
        }
    };

    const fetchAndRenderFriends = async (userId) => {
        try {
            const response = await fetch(`/api/friends/${userId}`);
            const friends = await response.json();
            friendsContainer.innerHTML = ''; // Clear previous content

            if (friends.length === 0) {
                friendsContainer.innerHTML = '<p>Chưa có bạn bè nào.</p>';
                return;
            }

            const friendsGrid = document.createElement('div');
            friendsGrid.className = 'friends-grid';

            friends.forEach(friend => {
                const friendCard = document.createElement('div');
                friendCard.className = 'friend-card';
                friendCard.innerHTML = `
                    <a href="/profile?id=${friend.id}">
                        <img src="${friend.avatar}" alt="Avatar">
                        <span>${friend.displayName}</span>
                    </a>
                `;
                friendsGrid.appendChild(friendCard);
            });
            friendsContainer.appendChild(friendsGrid);

        } catch (error) {
            friendsContainer.innerHTML = '<p>Lỗi khi tải danh sách bạn bè.</p>';
        }
    };

    const renderProfile = (profile) => {
        profileHeader.innerHTML = `
            <img src="${profile.avatar}" alt="Avatar" class="avatar-large">
            <h2>${profile.displayName}</h2>
            <div id="friend-status-container"></div>
        `;
        // Add edit button if it's the current user's profile
        if (profile.id === currentUser.id) {
            const editButton = document.createElement('a');
            editButton.href = `/edit-profile`;
            editButton.className = 'edit-profile-btn';
            editButton.textContent = 'Chỉnh sửa trang cá nhân';
            profileHeader.appendChild(editButton);
        }
    };

    const updateFriendStatusButton = async (profileUserId) => {
        const container = document.getElementById('friend-status-container');
        if (!container) return;

        try {
            const response = await fetch(`/api/friend-status/${currentUser.id}/${profileUserId}`);
            const data = await response.json();

            container.innerHTML = ''; // Clear previous button

            if (data.status === 'self') {
                // Don't show any button
            } else if (data.status === 'friends') {
                const unfriendButton = document.createElement('button');
                unfriendButton.className = 'friend-btn danger';
                unfriendButton.textContent = 'Hủy bạn bè';
                unfriendButton.onclick = async () => {
                    if (confirm('Bạn có chắc chắn muốn hủy bạn bè không?')) {
                        // We will implement this endpoint next
                        await fetch('/api/friends', {
                            method: 'DELETE',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ userId1: currentUser.id, userId2: profileUserId })
                        });
                        updateFriendStatusButton(profileUserId);
                    }
                };
                container.appendChild(unfriendButton);
            } else if (data.status === 'request_sent') {
                container.innerHTML = `<button class="friend-btn" disabled>Đã gửi lời mời</button>`;
            } else if (data.status === 'request_received') {
                // In a real app, you might handle this directly here
                container.innerHTML = `<button class="friend-btn" disabled>Yêu cầu đang chờ</button>`;
            } else { // not_friends
                const addButton = document.createElement('button');
                addButton.className = 'friend-btn';
                addButton.textContent = 'Thêm bạn bè';
                addButton.onclick = async () => {
                    await fetch('/api/friend-request', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ senderId: currentUser.id, receiverId: profileUserId })
                    });
                    // Refresh the button state
                    updateFriendStatusButton(profileUserId);
                };
                container.appendChild(addButton);
            }
        } catch (error) {
            container.innerHTML = 'Lỗi tải trạng thái';
        }
    };

    logoutBtn.addEventListener('click', async () => {
        await fetch('/api/logout', { method: 'POST' });
        localStorage.removeItem('currentUser'); // Sử dụng localStorage
        window.location.href = '/login';
    });

    // --- Tab Navigation Logic ---
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and content
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to the clicked tab and corresponding content
            tab.classList.add('active');
            const tabId = tab.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });

    fetchProfileData();
});
