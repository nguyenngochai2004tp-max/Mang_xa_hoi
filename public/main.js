document.addEventListener('DOMContentLoaded', () => {
    const userPanel = document.getElementById('user-panel');
    const timeline = document.getElementById('timeline');

    // Kiểm tra xem người dùng đã đăng nhập chưa
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        // Nếu chưa, chuyển hướng về trang đăng nhập
        window.location.href = '/login';
        return;
    }

    // Hiển thị thông tin người dùng
    function displayUserInfo() {
        userPanel.innerHTML = `
            <div class="user-profile">
                <img src="${currentUser.avatar}" alt="Avatar">
                <h2>${currentUser.displayName}</h2>
                <button id="logout-btn" class="logout-btn">Đăng xuất</button>
            </div>
        `;

        // Thêm sự kiện cho nút đăng xuất
        document.getElementById('logout-btn').addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            fetch('/api/logout', { method: 'POST' }); // Thông báo cho server (tùy chọn)
            window.location.href = '/login';
        });
    }

    // Lấy và hiển thị các bài đăng
    async function fetchAndDisplayPosts() {
        try {
            const response = await fetch('/api/posts');
            if (!response.ok) {
                throw new Error('Không thể tải bài đăng.');
            }
            const posts = await response.json();

            timeline.innerHTML = ''; // Xóa nội dung cũ
            posts.forEach(post => {
                const postElement = document.createElement('div');
                postElement.className = 'post';

                // Tạo HTML cho các bình luận
                let commentsHtml = '';
                if (post.comments && post.comments.length > 0) {
                    commentsHtml = post.comments.map(comment => `
                        <div class="comment">
                            <img src="${comment.avatar}" alt="Avatar">
                            <div class="comment-content">
                                <strong>${comment.displayName}</strong>
                                <p>${comment.content}</p>
                            </div>
                        </div>
                    `).join('');
                }

                postElement.innerHTML = `
                    <div class="post-header">
                        <img src="${post.avatar}" alt="Avatar">
                        <span class="author-name">${post.displayName}</span>
                    </div>
                    <div class="post-content">
                        <p>${post.content}</p>
                        ${post.imageUrl ? `<img src="${post.imageUrl}" alt="Hình ảnh bài đăng" class="post-image">` : ''}
                    </div>
                    <div class="post-comments">
                        <h4>Bình luận</h4>
                        ${commentsHtml}
                    </div>
                `;
                timeline.appendChild(postElement);
            });

        } catch (error) {
            timeline.innerHTML = `<p style="color: #ff5252;">Lỗi: ${error.message}</p>`;
        }
    }

    // Chạy các hàm khởi tạo
    displayUserInfo();
    fetchAndDisplayPosts();
});
