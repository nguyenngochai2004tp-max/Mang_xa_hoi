document.addEventListener('DOMContentLoaded', () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const friendsContainer = document.getElementById('friends-container');

    if (!currentUser) {
        window.location.href = '/login';
        return;
    }

    const fetchFriends = async () => {
        try {
            const response = await fetch(`/api/friends/${currentUser.id}`);
            if (!response.ok) {
                throw new Error('Không thể tải danh sách bạn bè.');
            }
            const data = await response.json();

            if (data.success) {
                renderFriends(data.friends);
            } else {
                friendsContainer.innerHTML = `<p>${data.message}</p>`;
            }
        } catch (error) {
            console.error('Lỗi:', error);
            friendsContainer.innerHTML = `<p>Đã xảy ra lỗi khi tải trang.</p>`;
        }
    };

    const renderFriends = (friends) => {
        if (friends.length === 0) {
            friendsContainer.innerHTML = '<p>Bạn chưa có bạn bè nào.</p>';
            return;
        }

        friendsContainer.innerHTML = friends.map(friend => `
            <div class="friend-item">
                <img src="${friend.avatar}" alt="Avatar">
                <span>${friend.displayName}</span>
            </div>
        `).join('');
    };

    fetchFriends();
});
