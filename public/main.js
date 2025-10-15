document.addEventListener('DOMContentLoaded', () => {
    const userInfoHeader = document.getElementById('user-info-header');
    const timeline = document.getElementById('timeline');
    const createPostAvatar = document.querySelector('.create-post-header img');

    // Kiểm tra xem người dùng đã đăng nhập chưa
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        window.location.href = '/login';
        return;
    }

    // Cập nhật thông tin người dùng trong header
    function updateHeaderUserInfo() {
        userInfoHeader.innerHTML = `
            <i class="icon-notifications"></i>
            <i class="icon-settings"></i>
            <span id="user-display-name">${currentUser.displayName}</span>
            <img src="${currentUser.avatar}" alt="User Avatar" class="avatar" id="user-avatar">
            <button id="logout-btn" style="margin-left: 15px;">Đăng xuất</button>
        `;

        document.getElementById('logout-btn').addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            fetch('/api/logout', { method: 'POST' });
            window.location.href = '/login';
        });

        // Add click event to go to profile
        document.getElementById('user-display-name').style.cursor = 'pointer';
        document.getElementById('user-avatar').style.cursor = 'pointer';

        document.getElementById('user-display-name').addEventListener('click', () => {
             window.location.href = `/profile?id=${currentUser.id}`;
        });
         document.getElementById('user-avatar').addEventListener('click', () => {
             window.location.href = `/profile?id=${currentUser.id}`;
        });
    }

    function updateCreatePostAvatar() {
        if(createPostAvatar) {
            createPostAvatar.src = currentUser.avatar;
        }
    }


    // Lấy và hiển thị các bài đăng bằng cách sử dụng hàm renderPosts từ utils.js
    async function fetchAndDisplayPosts() {
        try {
            const response = await fetch('/api/posts');
            if (!response.ok) {
                throw new Error('Không thể tải bài đăng.');
            }
            const posts = await response.json();
            // Gọi hàm renderPosts từ utils.js
            renderPosts(posts, timeline, currentUser);
        } catch (error) {
            timeline.innerHTML = `<p style="color: #ff5252;">Lỗi: ${error.message}</p>`;
        }
    }

    // Chạy các hàm khởi tạo
    updateHeaderUserInfo();
    updateCreatePostAvatar();
    fetchAndDisplayPosts();
});
