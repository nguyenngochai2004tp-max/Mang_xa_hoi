document.addEventListener('DOMContentLoaded', () => {
    const userPanel = document.getElementById('user-panel');
    const timeline = document.getElementById('timeline');

    // Kiểm tra xem người dùng đã đăng nhập chưa
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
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
            const response = await fetch(`/api/posts?userId=${currentUser.id}`);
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
    initializeNotifications();

    // Xử lý form tạo bài đăng
    const createPostForm = document.getElementById('create-post-form');
    createPostForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const content = e.target.content.value;
        const imageUrl = e.target.imageUrl.value;

        if (!content.trim()) {
            alert('Nội dung bài viết không được để trống.');
            return;
        }

        try {
            const response = await fetch('/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser.id,
                    content,
                    imageUrl: imageUrl || null
                })
            });

            if (response.ok) {
                createPostForm.reset();
                fetchAndDisplayPosts(); // Tải lại danh sách bài đăng
            } else {
                const errorData = await response.json();
                alert(`Lỗi khi đăng bài: ${errorData.message}`);
            }
        } catch (error) {
            alert('Không thể kết nối đến máy chủ.');
        }
    });

    // --- LOGIC CHO THÔNG BÁO ---
    function initializeNotifications() {
        const notifIcon = document.getElementById('notification-icon');
        const notifCount = document.getElementById('notification-count');
        const notifDropdown = document.getElementById('notification-dropdown');

        const fetchNotifications = async () => {
            try {
                const response = await fetch(`/api/notifications/${currentUser.id}`);
                const data = await response.json();
                if (data.success) {
                    updateNotificationUI(data.notifications);
                }
            } catch (error) {
                console.error("Lỗi khi tải thông báo:", error);
            }
        };

        const updateNotificationUI = (notifications) => {
            const unreadCount = notifications.filter(n => !n.read).length;
            notifCount.textContent = unreadCount;
            notifCount.style.display = unreadCount > 0 ? 'block' : 'none';

            if (notifications.length === 0) {
                notifDropdown.innerHTML = '<li>Không có thông báo nào.</li>';
                return;
            }

            notifDropdown.innerHTML = notifications.map(n => `
                <li class="${n.read ? 'read' : 'unread'}" data-id="${n.id}">
                    <a href="${n.link}">${n.message}</a>
                </li>
            `).join('');
        };

        notifIcon.addEventListener('click', () => {
            const isVisible = notifDropdown.style.display === 'block';
            notifDropdown.style.display = isVisible ? 'none' : 'block';

            if (!isVisible) { // Mark as read when opening
                const unreadNotifs = Array.from(notifDropdown.querySelectorAll('.unread'));
                const unreadIds = unreadNotifs.map(li => parseInt(li.dataset.id));

                if (unreadIds.length > 0) {
                    fetch('/api/notifications/mark-read', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ userId: currentUser.id, notificationIds: unreadIds })
                    }).then(() => {
                        unreadNotifs.forEach(li => li.classList.remove('unread'));
                        notifCount.textContent = '0';
                        notifCount.style.display = 'none';
                    });
                }
            }
        });

        fetchNotifications();
    }
});
