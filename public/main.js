document.addEventListener('DOMContentLoaded', () => {
    const userPanel = document.getElementById('user-panel');
    const timeline = document.getElementById('timeline');

    // Kiểm tra xem người dùng đã đăng nhập chưa
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        window.location.href = '/login';
        return;
    }

    // Show the create post form now that we know the user is logged in
    const createPostCard = document.querySelector('.create-post-card');
    if (createPostCard) {
        createPostCard.style.display = 'block';
    }

    // Hiển thị thông tin người dùng
    function displayUserInfo() {
        userPanel.innerHTML = `
            <div class="user-profile">
                <img src="${currentUser.avatar}" alt="Avatar">
                <h2>${currentUser.displayName}</h2>
                <a href="/friend-requests" class="friend-requests-link">Lời mời kết bạn</a>
                <button id="logout-btn" class="logout-btn">Đăng xuất</button>
            </div>
        `;

        document.getElementById('logout-btn').addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            fetch('/api/logout', { method: 'POST' });
            window.location.href = '/login';
        });

        const userProfileElement = userPanel.querySelector('.user-profile');
        userProfileElement.style.cursor = 'pointer';
        userProfileElement.addEventListener('click', (e) => {
            if (e.target.id !== 'logout-btn') {
                window.location.href = `/profile?id=${currentUser.id}`;
            }
        });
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
    displayUserInfo();
    fetchAndDisplayPosts();
    // --- Handle Create Post ---
    const createPostForm = document.getElementById('create-post-form');
    if (createPostForm) {
        createPostForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const content = document.getElementById('post-content').value;
        const imageUrl = document.getElementById('post-image-url').value;

        if (!content) return;

        try {
            const response = await fetch('/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id, content, imageUrl })
            });
            const result = await response.json();
            if (result.success) {
                // Refresh the posts list
                fetchAndDisplayPosts();
                createPostForm.reset(); // Clear the form
            } else {
                alert(`Lỗi: ${result.message}`);
            }
        } catch (error) {
            alert('Không thể tạo bài viết.');
        }
    });
});
