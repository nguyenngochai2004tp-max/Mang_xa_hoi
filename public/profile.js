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
            const response = await fetch(`/api/profile/${profileUserId}`);
            if (!response.ok) {
                throw new Error('Không thể tải thông tin trang cá nhân.');
            }
            const data = await response.json();

            if (data.success) {
                renderProfile(data.profile);
                // Sử dụng renderPosts từ utils.js
                renderPosts(data.posts, userPostsContainer, currentUser);
                renderPosts(data.likedPosts, likedPostsContainer, currentUser);
            } else {
                profileHeader.innerHTML = `<p>${data.message}</p>`;
            }
        } catch (error) {
            console.error('Lỗi:', error);
            profileHeader.innerHTML = `<p>Đã xảy ra lỗi khi tải trang.</p>`;
        }
    };

    const renderProfile = (profile) => {
        profileHeader.innerHTML = `
            <img src="${profile.avatar}" alt="Avatar" class="avatar-large">
            <h2>${profile.displayName}</h2>
        `;
    };

    logoutBtn.addEventListener('click', async () => {
        await fetch('/api/logout', { method: 'POST' });
        localStorage.removeItem('currentUser'); // Sử dụng localStorage
        window.location.href = '/login';
    });

    fetchProfileData();
});
