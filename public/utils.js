// Hàm helper để lấy ID ảnh và màu
const getIconId = (reaction) => ({ like: '2zQf2Qp', love: 'G4xOD10', haha: 'P8s7x6I', wow: 'n2x49EY', sad: '5zT0Z8N', angry: '1h1sJg8' }[reaction]);
const getReactionColor = (reaction) => ({ like: '#0866ff', love: '#E0245E', haha: '#F7B125', wow: '#F7B125', sad: '#F7B125', angry: '#E0245E' }[reaction]);

// Hàm chính để render danh sách bài đăng
function renderPosts(posts, container, currentUser) {
    container.innerHTML = ''; // Xóa nội dung cũ

    if (!posts || posts.length === 0) {
        container.innerHTML = '<p>Không có bài viết nào để hiển thị.</p>';
        return;
    }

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

        postElement.innerHTML = `
            <div class="post-header" data-user-id="${post.userId}" style="cursor: pointer;">
                <img src="${post.avatar}" alt="Avatar">
                <span class="author-name">${post.displayName}</span>
                 ${post.originalPost ? 'đã chia sẻ một bài viết' : ''}
            </div>
            ${postContentHTML}
            <div class="post-actions">
                <div class="like-btn">
                    <span>Thích</span>
                    <div class="reactions-panel">
                        <img class="reaction-icon" data-reaction="like" src="https://i.imgur.com/2zQf2Qp.png" alt="Thích">
                        <img class="reaction-icon" data-reaction="love" src="https://i.imgur.com/G4xOD10.png" alt="Yêu thích">
                        <img class="reaction-icon" data-reaction="haha" src="https://i.imgur.com/P8s7x6I.png" alt="Haha">
                        <img class="reaction-icon" data-reaction="wow" src="https://i.imgur.com/n2x49EY.png" alt="Wow">
                        <img class="reaction-icon" data-reaction="sad" src="https://i.imgur.com/5zT0Z8N.png" alt="Buồn">
                        <img class="reaction-icon" data-reaction="angry" src="https://i.imgur.com/1h1sJg8.png" alt="Phẫn nộ">
                    </div>
                </div>
                <div class="reactions-summary"></div>
                <button class="share-btn">Chia sẻ</button>
            </div>
            <div class="post-comments">
                <h4>Bình luận</h4>
                ${commentsHtml}
            </div>
        `;
        container.appendChild(postElement);

        // --- Gắn sự kiện ---
        attachPostEventListeners(postElement, post, currentUser);
    });

    // Gắn sự kiện click cho tất cả các post-header sau khi đã render
    container.querySelectorAll('.post-header').forEach(header => {
        header.addEventListener('click', () => {
            const userId = header.getAttribute('data-user-id');
            if (userId) {
                window.location.href = `/profile?id=${userId}`;
            }
        });
    });
}

// Hàm để gắn các sự kiện vào một post element
function attachPostEventListeners(postElement, post, currentUser) {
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
                summaryHTML += `<img src="https://i.imgur.com/${getIconId(type)}.png" alt="${type}">`;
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
        const initialUserReaction = post.reactions.users[currentUser.id];
        updateReactionUI(post.reactions, initialUserReaction);

        reactionIcons.forEach(icon => {
            icon.addEventListener('click', async () => {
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
            try {
                const response = await fetch(`/api/posts/${post.id}/share`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: currentUser.id })
                });
                const result = await response.json();
                if (result.success) {
                    alert('Chia sẻ thành công!');
                    window.location.reload();
                } else {
                    alert(`Lỗi: ${result.message}`);
                }
            } catch (error) {
                console.error('Lỗi khi chia sẻ:', error);
                alert('Đã xảy ra lỗi khi chia sẻ.');
            }
        });
    }
}
