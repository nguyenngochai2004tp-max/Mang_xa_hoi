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
        <div class="post-content" id="post-content-${post.id}">
                    <p>${post.content}</p>
                    ${post.imageUrl ? `<img src="${post.imageUrl}" alt="Hình ảnh bài đăng" class="post-image">` : ''}
                </div>
            `;
        }

// Add edit/delete dropdown if the current user is the author
let postMenuHTML = '';
if (currentUser && post.userId === currentUser.id) {
    postMenuHTML = `
        <div class="post-menu">
            <button class="menu-btn">...</button>
            <div class="menu-content">
                <a href="#" class="edit-post-btn">Chỉnh sửa</a>
                <a href="#" class="delete-post-btn">Xóa</a>
            </div>
        </div>
    `;
}

        postElement.innerHTML = `
            <div class="post-header" data-user-id="${post.userId}" style="cursor: pointer;">
                <img src="${post.avatar}" alt="Avatar">
                <span class="author-name">${post.displayName}</span>
                 ${post.originalPost ? 'đã chia sẻ một bài viết' : ''}
        ${postMenuHTML}
            </div>
            ${postContentHTML}
            <div class="post-actions">
                <div class="like-btn">
                    <span>Thích</span>
                    <div class="reactions-panel">
                        <img class="reaction-icon" data-reaction="like" src="https://png.pngtree.com/element_our/sm/20180626/sm_5b321ca743d4a.jpg" alt="Thích">
                        <img class="reaction-icon" data-reaction="love" src="https://png.pngtree.com/element_our/sm/20180626/sm_5b321ca7a1ca4.png" alt="Yêu thích">
                        <img class="reaction-icon" data-reaction="haha" src=https://i.pinimg.com/736x/60/93/6e/60936edb3698429c00f830f4e35a0cbd.jpg" alt="Haha">
                        <img class="reaction-icon" data-reaction="wow" src="https://png.pngtree.com/png-clipart/20190516/original/pngtree-facebook-wow-icon-png-image_3584866.jpg" alt="Wow">
                        <img class="reaction-icon" data-reaction="sad" src="https://emojiisland.com/cdn/shop/products/Sad_Face_Emoji_large.png?v=1571606037" alt="Buồn">
                        <img class="reaction-icon" data-reaction="angry" src="https://www.google.com/url?sa=i&url=https%3A%2F%2Fpngtree.com%2Ffree-png-vectors%2Fangry-icon&psig=AOvVaw3b2Ow1ax131fd3RAp-EGVT&ust=1760459991193000&source=images&cd=vfe&opi=89978449&ved=0CBIQjRxqFwoTCNiFvNXOoZADFQAAAAAdAAAAABAE" alt="Phẫn nộ">
                    </div>
                </div>
                <div class="reactions-summary"></div>
                <button class="share-btn">Chia sẻ</button>
            </div>
            <div class="post-comments">
                <h4>Bình luận</h4>
                ${commentsHtml}
                <form class="comment-form">
                    <input type="text" class="comment-input" placeholder="Viết bình luận..." required>
                    <button type="submit">Gửi</button>
                </form>
            </div>
        `;
        container.appendChild(postElement);

        // --- Gắn sự kiện ---
        attachPostEventListeners(postElement, post, currentUser);
    });

    // Gắn sự kiện click cho tất cả các post-header sau khi đã render
    container.querySelectorAll('.post-header').forEach(header => {
        header.addEventListener('click', (e) => {
            // Ensure clicking the menu doesn't navigate
            if (e.target.closest('.post-menu')) {
                return;
            }
            const userId = header.getAttribute('data-user-id');
            if (userId) {
                window.location.href = `/profile?id=${userId}`;
            }
        });
    });
}

// Hàm để chỉnh sửa post
function enablePostEditing(postElement, post, currentUser) {
    const contentDiv = document.getElementById(`post-content-${post.id}`);
    const currentContent = contentDiv.querySelector('p').textContent;
    const postImage = contentDiv.querySelector('.post-image');

    contentDiv.innerHTML = `
        <textarea class="edit-textarea">${currentContent}</textarea>
        <button class="save-edit-btn">Lưu</button>
        <button class="cancel-edit-btn">Hủy</button>
    `;

    contentDiv.querySelector('.save-edit-btn').addEventListener('click', async () => {
        const newContent = contentDiv.querySelector('.edit-textarea').value;
        try {
            const response = await fetch(`/api/posts/${post.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: newContent })
            });
            const result = await response.json();
            if (result.success) {
                // Restore original content view
                contentDiv.innerHTML = `<p>${result.post.content}</p>`;
                if (postImage) {
                    contentDiv.appendChild(postImage); // Re-append the image if it existed
                }
            } else {
                alert(`Lỗi: ${result.message}`);
            }
        } catch (error) {
            alert('Không thể lưu thay đổi.');
        }
    });

    contentDiv.querySelector('.cancel-edit-btn').addEventListener('click', () => {
         // Restore original content view
        contentDiv.innerHTML = `<p>${currentContent}</p>`;
        if (postImage) {
            contentDiv.appendChild(postImage);
        }
    });
}

// Hàm để xóa post
async function deletePost(postId, postElement) {
    if (confirm('Bạn có chắc chắn muốn xóa bài viết này không?')) {
        try {
            const response = await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
            const result = await response.json();
            if (result.success) {
                postElement.remove(); // Remove the post from the DOM
            } else {
                alert(`Lỗi: ${result.message}`);
            }
        } catch (error) {
            alert('Không thể xóa bài viết.');
        }
    }
}


// Hàm để gắn các sự kiện vào một post element
function attachPostEventListeners(postElement, post, currentUser) {
    // --- Edit/Delete Logic ---
    const editBtn = postElement.querySelector('.edit-post-btn');
    const deleteBtn = postElement.querySelector('.delete-post-btn');
    const menuBtn = postElement.querySelector('.menu-btn');
    const menuContent = postElement.querySelector('.menu-content');

    if (menuBtn) {
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent the header click event
            menuContent.classList.toggle('show');
        });
    }

    if (editBtn) {
        editBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            menuContent.classList.remove('show');
            enablePostEditing(postElement, post, currentUser);
        });
    }
    if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            deletePost(post.id, postElement);
        });
    }

    // --- Comment Form Logic ---
    const commentForm = postElement.querySelector('.comment-form');
    commentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const commentInput = commentForm.querySelector('.comment-input');
        const content = commentInput.value;

        if (!content) return;

        try {
            const response = await fetch(`/api/posts/${post.id}/comment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id, content })
            });
            const result = await response.json();
            if (result.success) {
                // simple reload to see the new comment
                window.location.reload();
            } else {
                alert(`Lỗi: ${result.message}`);
            }
        } catch (error) {
            alert('Không thể gửi bình luận.');
        }
    });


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
