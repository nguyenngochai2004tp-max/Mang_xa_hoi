// Hàm helper để lấy ID ảnh và màu
const getIconId = (reaction) => ({ like: '2zQf2Qp', love: 'G4xOD10', haha: 'P8s7x6I', wow: 'n2x49EY', sad: '5zT0Z8N', angry: '1h1sJg8' }[reaction]);
const getReactionColor = (reaction) => ({ like: '#0866ff', love: '#E0245E', haha: '#F7B125', wow: '#F7B125', sad: '#F7B125', angry: '#E0245E' }[reaction]);
const getReactionEmoji = (reaction) => ({ like: '👍', love: '❤️', haha: '😂', wow: '😮', sad: '😢', angry: '😡' }[reaction]);

// Hàm chính để render danh sách bài đăng
function renderPosts(posts, container, currentUser) {
    // Xóa các bài post cũ, giữ lại form tạo bài post nếu có
    const createPostForm = container.querySelector('.create-post-card');
    container.innerHTML = '';
    if (createPostForm) {
        container.appendChild(createPostForm);
    }


    if (!posts || posts.length === 0) {
        const noPostsEl = document.createElement('p');
        noPostsEl.textContent = 'Không có bài viết nào để hiển thị.';
        container.appendChild(noPostsEl);
        return;
    }

    posts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'post card'; // Thêm class card
        postElement.dataset.postId = post.id;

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

        // Logic để render bài viết thường hoặc bài chia sẻ
        let postContentHTML = '';
        if (post.originalPost) {
            postContentHTML = `
                <div class="shared-post-container">
                    <div class="post-header" data-user-id="${post.originalPost.userId}" style="cursor: pointer;">
                        <img src="${post.originalPost.avatar}" alt="Avatar">
                        <span class="author-name">${post.originalPost.displayName}</span>
                    </div>
                    <div class="post-content">
                        <p>${post.originalPost.content}</p>
                        ${post.originalPost.imageUrl ? `<img src="${post.originalPost.imageUrl}" alt="Hình ảnh bài đăng" class="post-image">` : ''}
                    </div>
                </div>
            `;
        } else {
            postContentHTML = `
                <div class="post-content">
                    <p>${post.content}</p>
                    ${post.imageUrl ? `<img src="${post.imageUrl}" alt="Hình ảnh bài đăng" class="post-image">` : ''}
                </div>
            `;
        }

        // Dropdown menu cho edit/delete
        const optionsMenu = (post.userId === currentUser.id && !post.originalPost) ? `
            <div class="post-menu">
                <button class="post-menu-btn">...</button>
                <div class="post-menu-dropdown">
                    <button class="edit-btn">Chỉnh sửa</button>
                    <button class="delete-btn">Xóa</button>
                </div>
            </div>
        ` : '';

        postElement.innerHTML = `
            <div class="post-header">
                 <div class="post-header-info" data-user-id="${post.userId}" style="cursor: pointer;">
                    <img src="${post.avatar}" alt="Avatar">
                    <span class="author-name">${post.displayName}</span>
                    ${post.originalPost ? 'đã chia sẻ một bài viết' : ''}
                 </div>
                 ${optionsMenu}
            </div>
            ${postContentHTML}
            <div class="post-actions">
                <div class="like-btn">
                    <span>Thích</span>
                    <div class="reactions-panel">
                        <span class="reaction-icon" data-reaction="like">👍</span>
                        <span class="reaction-icon" data-reaction="love">❤️</span>
                        <span class="reaction-icon" data-reaction="haha">😂</span>
                        <span class="reaction-icon" data-reaction="wow">😮</span>
                        <span class="reaction-icon" data-reaction="sad">😢</span>
                        <span class="reaction-icon" data-reaction="angry">😡</span>
                    </div>
                </div>
                <div class="reactions-summary"></div>
                <button class="share-btn">Chia sẻ</button>
            </div>
            <div class="post-comments">
                <h4>Bình luận</h4>
                <div class="comments-list">${commentsHtml}</div>
                <form class="comment-form">
                    <input type="text" name="comment" placeholder="Viết bình luận..." required>
                    <button type="submit">Gửi</button>
                </form>
            </div>
        `;
        container.appendChild(postElement);

        // --- Gắn sự kiện ---
        attachPostEventListeners(postElement, post, currentUser);
    });
}


// Hàm để gắn các sự kiện vào một post element
function attachPostEventListeners(postElement, post, currentUser) {
    const postHeaderInfo = postElement.querySelector('.post-header-info');
    if (postHeaderInfo) {
        postHeaderInfo.addEventListener('click', () => {
            const userId = postHeaderInfo.getAttribute('data-user-id');
            if (userId) {
                window.location.href = `/profile?id=${userId}`;
            }
        });
    }
    // ----- LOGIC CHO REACTIONS -----
    const likeBtn = postElement.querySelector('.like-btn');
    const reactionIcons = postElement.querySelectorAll('.reaction-icon');

    const updateReactionUI = (currentReactions, userReaction) => {
        const summaryEl = postElement.querySelector('.reactions-summary');
        const likeBtnSpan = likeBtn.querySelector('span');

        let totalReactions = 0;
        let summaryHTML = '';
        for (const type in currentReactions) {
            if (typeof currentReactions[type] === 'number' && currentReactions[type] > 0) {
                totalReactions += currentReactions[type];
                summaryHTML += `<span class="reaction-summary-icon">${getReactionEmoji(type)}</span>`;
            }
        }
        summaryEl.innerHTML = `${summaryHTML} ${totalReactions > 0 ? totalReactions : ''}`;

        if (userReaction) {
            likeBtn.classList.add('liked');
            likeBtnSpan.textContent = userReaction.charAt(0).toUpperCase() + userReaction.slice(1);
            likeBtnSpan.style.color = getReactionColor(userReaction);
        } else {
            likeBtn.classList.remove('liked');
            likeBtnSpan.textContent = 'Thích';
            likeBtnSpan.style.color = '';
        }
    };

    if (post.reactions) {
        const reactionsPanel = postElement.querySelector('.reactions-panel');
        const initialUserReaction = post.reactions.users[currentUser.id];
        updateReactionUI(post.reactions, initialUserReaction);

        likeBtn.addEventListener('click', (e) => {
            // Ngăn việc click vào nút "Thích" kích hoạt event listener của icon bên trong
            if (e.target.classList.contains('reaction-icon')) {
                return;
            }
            // Toggle visibility của reaction panel
            reactionsPanel.classList.toggle('visible');
        });

        reactionIcons.forEach(icon => {
            icon.addEventListener('click', async () => {
                reactionsPanel.classList.remove('visible'); // Ẩn panel sau khi chọn
                const reactionType = icon.getAttribute('data-reaction');
                try {
                    const response = await fetch(`/api/posts/${post.id}/react`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ userId: currentUser.id, reactionType })
                    });
                    const result = await response.json();
                    if (result.success) {
                        const newUserReaction = result.reactions.users[currentUser.id];
                        updateReactionUI(result.reactions, newUserReaction);
                        post.reactions = result.reactions; // Cập nhật lại đối tượng post gốc
                    }
                } catch (error) {
                    console.error('Lỗi khi gửi reaction:', error);
                }
            });
        });
    }

    // ----- LOGIC CHO SHARE -----
    const shareBtn = postElement.querySelector('.share-btn');
    if (post.originalPost) {
        shareBtn.disabled = true;
        shareBtn.style.cursor = 'not-allowed';
        shareBtn.style.opacity = '0.6';
    } else {
        shareBtn.addEventListener('click', async () => {
            if (confirm('Bạn có muốn chia sẻ bài viết này?')) {
                try {
                    const response = await fetch(`/api/posts/${post.id}/share`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ userId: currentUser.id })
                    });
                    const result = await response.json();
                    if (result.success) {
                        alert('Chia sẻ thành công!');
                        if (window.location.pathname === '/') {
                            window.location.reload();
                        }
                    } else {
                        alert(`Lỗi: ${result.message}`);
                    }
                } catch (error) {
                    console.error('Lỗi khi chia sẻ:', error);
                    alert('Đã xảy ra lỗi khi chia sẻ.');
                }
            }
        });
    }

    // ----- LOGIC CHO EDIT/DELETE -----
    const editBtn = postElement.querySelector('.edit-btn');
    const deleteBtn = postElement.querySelector('.delete-btn');

    if (editBtn) {
        editBtn.addEventListener('click', () => showEditPostModal(post, postElement));
    }

    if (deleteBtn) {
        deleteBtn.addEventListener('click', async () => {
            if (confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
                try {
                    const response = await fetch(`/api/posts/${post.id}`, { method: 'DELETE' });
                    if (response.ok) {
                        postElement.remove();
                    } else {
                        alert('Lỗi: Không thể xóa bài viết.');
                    }
                } catch (error) {
                    alert('Lỗi kết nối khi xóa bài viết.');
                }
            }
        });
    }

    // ----- LOGIC CHO COMMENT -----
    const commentForm = postElement.querySelector('.comment-form');
    if (commentForm) {
        commentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const commentContent = e.target.comment.value;
            if (!commentContent.trim()) return;

            try {
                const response = await fetch(`/api/posts/${post.id}/comment`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: currentUser.id, content: commentContent })
                });
                const result = await response.json();
                if (result.success) {
                    // Thêm bình luận mới vào DOM
                    const commentsList = postElement.querySelector('.comments-list');
                    const newCommentEl = document.createElement('div');
                    newCommentEl.className = 'comment';
                    newCommentEl.innerHTML = `
                        <img src="${result.comment.avatar}" alt="Avatar">
                        <div class="comment-content">
                            <strong>${result.comment.displayName}</strong>
                            <p>${result.comment.content}</p>
                        </div>
                    `;
                    commentsList.appendChild(newCommentEl);
                    e.target.comment.value = ''; // Xóa input
                } else {
                    alert(`Lỗi: ${result.message}`);
                }
            } catch (error) {
                alert('Lỗi kết nối khi gửi bình luận.');
            }
        });
    }
}

// --- MODAL CHO CHỈNH SỬA BÀI VIẾT ---

function ensureEditModalExists() {
    if (document.getElementById('edit-post-modal')) return;

    const modalHTML = `
    <div id="edit-post-modal" class="modal" style="display: none;">
        <div class="modal-content">
            <span class="close-btn">&times;</span>
            <h2>Chỉnh sửa bài viết</h2>
            <form id="edit-post-form">
                <textarea name="content" required></textarea>
                <input type="text" name="imageUrl" placeholder="URL hình ảnh (tùy chọn)">
                <input type="hidden" name="postId">
                <button type="submit">Lưu thay đổi</button>
                <p id="edit-post-error-message" class="error-message"></p>
            </form>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const modal = document.getElementById('edit-post-modal');
    const closeBtn = modal.querySelector('.close-btn');
    closeBtn.onclick = () => modal.style.display = 'none';
    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    });
}

function showEditPostModal(post, postElement) {
    ensureEditModalExists();

    const modal = document.getElementById('edit-post-modal');
    const form = document.getElementById('edit-post-form');

    form.content.value = post.content;
    form.imageUrl.value = post.imageUrl || '';
    form.postId.value = post.id;

    modal.style.display = 'block';

    form.onsubmit = async (e) => {
        e.preventDefault();
        const updatedContent = form.content.value;
        const updatedImageUrl = form.imageUrl.value;
        const errorMessage = document.getElementById('edit-post-error-message');
        errorMessage.textContent = '';

        try {
            const response = await fetch(`/api/posts/${post.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: updatedContent, imageUrl: updatedImageUrl })
            });
            const result = await response.json();

            if (result.success) {
                // Cập nhật DOM trực tiếp
                const postContentP = postElement.querySelector('.post-content p');
                if (postContentP) postContentP.textContent = result.post.content;

                let postImage = postElement.querySelector('.post-image');
                if (result.post.imageUrl) {
                    if (postImage) {
                        postImage.src = result.post.imageUrl;
                    } else {
                        const newImg = document.createElement('img');
                        newImg.src = result.post.imageUrl;
                        newImg.className = 'post-image';
                        postElement.querySelector('.post-content').appendChild(newImg);
                    }
                } else if (postImage) {
                    postImage.remove();
                }
                modal.style.display = 'none';
            } else {
                errorMessage.textContent = result.message;
            }
        } catch (error) {
            errorMessage.textContent = 'Lỗi kết nối máy chủ.';
        }
    };
}
