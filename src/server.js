const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Dữ liệu giả
const users = [
    {
        id: 1,
        username: 'user1',
        password: 'password1',
        displayName: 'Mitsuha Miyamizu',
        avatar: 'https://i.pinimg.com/236x/64/20/fc/6420fceebd11e2663402a8d6b1404ed2.jpg'
    },
    {
        id: 2,
        username: 'user2',
        password: 'password2',
        displayName: 'Taki Tachibana',
        avatar: 'https://i.pinimg.com/736x/46/a6/dd/46a6dd3f57ea129eafb6b6099767f3e5.jpg'
    }
];

const posts = [
    {
        id: 1,
        userId: 2,
        content: 'Tìm kiếm một điều gì đó, một người nào đó... thật khó!',
        imageUrl: 'https://cdn2.tuoitre.vn/zoom/700_438/471584752817336320/data/teen360/news/2019/07/24/56092/1563939301_bg_01_koj10595.jpg',
        comments: [
            { userId: 1, content: 'Cậu đang tìm ai vậy?' }
        ],
        reactions: {
            like: 1,
            love: 0,
            haha: 0,
            wow: 0,
            sad: 1,
            angry: 0,
            users: { '1': 'like', '2': 'sad' } // Key is userId, value is reaction
        }
    },
    {
        id: 2,
        userId: 1,
        content: 'Khung cảnh hoàng hôn hôm nay thật đẹp. Ước gì có ai đó cùng ngắm nhìn.',
        imageUrl: 'https://kenh14cdn.com/2016/4-1479015124201.jpg',
        comments: [
            { userId: 2, content: 'Thật đẹp!' }
        ],
        reactions: {
            like: 0,
            love: 1,
            haha: 0,
            wow: 1,
            sad: 0,
            angry: 0,
            users: { '2': 'love', '1': 'wow' }
        }
    }
];

// Dữ liệu giả cho bạn bè và yêu cầu kết bạn
const friendships = [
    // { userId1: 1, userId2: 2 } // Example friendship
];

const friendRequests = [
    // { id: 1, senderId: 2, receiverId: 1, status: 'pending' } // Example request
];

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// API Endpoints
// Endpoint đăng nhập
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        res.json({ success: true, user: { id: user.id, displayName: user.displayName, avatar: user.avatar } });
    } else {
        res.status(401).json({ success: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
    }
});

// Endpoint đăng ký
app.post('/api/register', (req, res) => {
    const { username, password, displayName } = req.body;
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ success: false, message: 'Tên đăng nhập đã tồn tại.' });
    }
    const newUser = {
        id: users.length + 1,
        username,
        password,
        displayName,
        avatar: 'https://i.pinimg.com/236x/64/20/fc/6420fceebd11e2663402a8d6b1404ed2.jpg' // Default avatar
    };
    users.push(newUser);
    res.json({ success: true, message: 'Đăng ký thành công.' });
});

// Endpoint quên mật khẩu (giả lập)
app.post('/api/forgot-password', (req, res) => {
    const { username } = req.body;
    // In a real application, you would handle password reset logic here (e.g., sending an email).
    // For this mock, we'll just check if the user exists.
    if (users.find(u => u.username === username)) {
        res.json({ success: true, message: 'Nếu tài khoản tồn tại, một email hướng dẫn đã được gửi.' });
    } else {
        // We send the same message to avoid user enumeration attacks
        res.json({ success: true, message: 'Nếu tài khoản tồn tại, một email hướng dẫn đã được gửi.' });
    }
});

// --- Post Endpoints ---

// Endpoint để tạo bài viết mới
app.post('/api/posts', (req, res) => {
    const { userId, content, imageUrl } = req.body;

    if (!content) {
        return res.status(400).json({ success: false, message: 'Nội dung không được để trống.' });
    }

    const newPost = {
        id: posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1,
        userId,
        content,
        imageUrl: imageUrl || null,
        comments: [],
        reactions: {
            like: 0, love: 0, haha: 0, wow: 0, sad: 0, angry: 0,
            users: {}
        }
    };
    posts.push(newPost);
    res.json({ success: true, message: 'Tạo bài viết thành công.', post: newPost });
});

// Endpoint để chỉnh sửa bài viết
app.put('/api/posts/:id', (req, res) => {
    const postId = parseInt(req.params.id, 10);
    const { content } = req.body;
    const post = posts.find(p => p.id === postId);

    if (!post) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết.' });
    }

    post.content = content;
    res.json({ success: true, message: 'Cập nhật thành công.', post });
});

// Endpoint để xóa bài viết
app.delete('/api/posts/:id', (req, res) => {
    const postId = parseInt(req.params.id, 10);
    const postIndex = posts.findIndex(p => p.id === postId);

    if (postIndex === -1) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết.' });
    }

    posts.splice(postIndex, 1);
    res.json({ success: true, message: 'Xóa bài viết thành công.' });
});

// --- Search Endpoint ---
app.get('/api/search', (req, res) => {
    const query = (req.query.q || '').toLowerCase();

    if (!query) {
        return res.status(400).json({ users: [], posts: [] });
    }

    // Search users
    const userResults = users.filter(u =>
        u.displayName.toLowerCase().includes(query)
    ).map(u => ({ id: u.id, displayName: u.displayName, avatar: u.avatar }));

    // Search posts (and enrich them with user info)
    const postResults = posts.filter(p =>
        p.content.toLowerCase().includes(query)
    ).map(post => { // Enrich post data
        const user = users.find(u => u.id === post.userId);
        return {
            ...post,
            displayName: user ? user.displayName : 'Unknown User',
            avatar: user ? user.avatar : ''
        };
    });

    res.json({ users: userResults, posts: postResults });
});


// Endpoint để thêm bình luận
app.post('/api/posts/:id/comment', (req, res) => {
    const postId = parseInt(req.params.id, 10);
    const { userId, content } = req.body;
    const post = posts.find(p => p.id === postId);

    if (!post) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết.' });
    }
    if (!content) {
        return res.status(400).json({ success: false, message: 'Nội dung bình luận không được để trống.' });
    }

    const newComment = { userId, content };
    post.comments.push(newComment);
    res.json({ success: true, message: 'Bình luận thành công.', comment: newComment });
});


// Endpoint lấy danh sách bài đăng
app.get('/api/posts', (req, res) => {
    // Sắp xếp bài đăng theo thứ tự mới nhất (giả lập ID lớn hơn là mới hơn)
    const sortedPosts = [...posts].sort((a, b) => b.id - a.id);

    // Thêm thông tin người đăng và thông tin bài gốc (nếu là share)
    const postsWithFullInfo = sortedPosts.map(post => {
        const user = users.find(u => u.id === post.userId);
        const commentsWithUserInfo = post.comments.map(comment => {
            const commentUser = users.find(u => u.id === comment.userId);
            return {
                ...comment,
                displayName: commentUser ? commentUser.displayName : 'Người dùng không xác định',
                avatar: commentUser ? commentUser.avatar : ''
            };
        });

        let originalPostInfo = null;
        if (post.originalPostId) {
            const originalPost = posts.find(p => p.id === post.originalPostId);
            if (originalPost) {
                const originalPostUser = users.find(u => u.id === originalPost.userId);
                originalPostInfo = {
                    ...originalPost,
                    displayName: originalPostUser ? originalPostUser.displayName : 'Người dùng không xác định',
                    avatar: originalPostUser ? originalPostUser.avatar : ''
                };
            }
        }

        return {
            ...post,
            displayName: user ? user.displayName : 'Người dùng không xác định',
            avatar: user ? user.avatar : '',
            comments: commentsWithUserInfo,
            originalPost: originalPostInfo // Thêm thông tin bài gốc
        };
    });
    res.json(postsWithFullInfo);
});

// Endpoint để react với một bài viết
app.post('/api/posts/:id/react', (req, res) => {
    const postId = parseInt(req.params.id, 10);
    const { userId, reactionType } = req.body; // reactionType: 'like', 'love', etc.

    const post = posts.find(p => p.id === postId);
    if (!post) {
        return res.status(404).json({ success: false, message: 'Bài viết không tồn tại.' });
    }

    const userHasReacted = post.reactions.users[userId];
    const oldReaction = userHasReacted;

    // Nếu người dùng đã react trước đó
    if (userHasReacted) {
        // Giảm đếm của reaction cũ
        if (post.reactions[oldReaction] > 0) {
            post.reactions[oldReaction]--;
        }
        // Nếu reaction mới trùng với reaction cũ -> người dùng đang unlike
        if (reactionType === oldReaction) {
            delete post.reactions.users[userId];
        }
        // Nếu reaction mới khác reaction cũ -> người dùng đổi reaction
        else {
            post.reactions.users[userId] = reactionType;
            post.reactions[reactionType]++;
        }
    }
    // Nếu người dùng chưa react
    else {
        post.reactions[reactionType]++;
        post.reactions.users[userId] = reactionType;
    }

    res.json({ success: true, reactions: post.reactions });
});

// Endpoint để chia sẻ một bài viết
app.post('/api/posts/:id/share', (req, res) => {
    const originalPostId = parseInt(req.params.id, 10);
    const { userId } = req.body; // Người chia sẻ

    const originalPost = posts.find(p => p.id === originalPostId);
    if (!originalPost) {
        return res.status(404).json({ success: false, message: 'Bài viết gốc không tồn tại.' });
    }

    // Tạo bài viết chia sẻ mới
    const newPost = {
        id: posts.length + 1, // ID mới
        userId: userId,
        originalPostId: originalPostId,
        content: '', // Người dùng có thể thêm content khi share, tạm để rỗng
        comments: [],
        reactions: {
            like: 0, love: 0, haha: 0, wow: 0, sad: 0, angry: 0,
            users: {}
        }
    };

    posts.push(newPost);

    res.json({ success: true, message: 'Chia sẻ thành công.', newPost: newPost });
});


// Endpoint lấy thông tin trang cá nhân
app.get('/api/profile/:id', (req, res) => {
    const userId = parseInt(req.params.id, 10);
    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    // Hàm helper để thêm thông tin đầy đủ cho một bài post
    const enrichPost = (post) => {
        const user = users.find(u => u.id === post.userId);
        const commentsWithUserInfo = post.comments.map(comment => {
            const commentUser = users.find(u => u.id === comment.userId);
            return { ...comment, displayName: commentUser?.displayName || 'Unknown User', avatar: commentUser?.avatar || '' };
        });

        let originalPostInfo = null;
        if (post.originalPostId) {
            const originalPost = posts.find(p => p.id === post.originalPostId);
            if (originalPost) {
                const originalPostUser = users.find(u => u.id === originalPost.userId);
                originalPostInfo = {
                    ...originalPost,
                    displayName: originalPostUser?.displayName || 'Unknown User',
                    avatar: originalPostUser?.avatar || ''
                };
            }
        }

        return {
            ...post,
            displayName: user?.displayName || 'Unknown User',
            avatar: user?.avatar || '',
            comments: commentsWithUserInfo,
            originalPost: originalPostInfo
        };
    };

    // Lấy các bài đăng của người dùng và sắp xếp
    const userPosts = posts.filter(p => p.userId === userId)
                           .sort((a, b) => b.id - a.id)
                           .map(enrichPost);

    // Lấy các bài đã thích của người dùng bằng cách lọc từ tất cả các bài đăng
    const likedPosts = posts.filter(p => p.reactions.users[userId])
                            .sort((a, b) => b.id - a.id)
                            .map(enrichPost);


    res.json({
        success: true,
        profile: {
            id: user.id,
            displayName: user.displayName,
            avatar: user.avatar
        },
        posts: userPosts,
        likedPosts: likedPosts
    });
});

// Endpoint đăng xuất (giả lập)
app.post('/api/logout', (req, res) => {
    res.json({ success: true, message: 'Đăng xuất thành công.' });
});

// Endpoint cập nhật thông tin cá nhân
app.put('/api/profile/:id', (req, res) => {
    const userId = parseInt(req.params.id, 10);
    const { displayName, avatar } = req.body;

    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    // Update user data
    user.displayName = displayName || user.displayName;
    user.avatar = avatar || user.avatar;

    // Return the updated user info
    res.json({ success: true, user: { id: user.id, displayName: user.displayName, avatar: user.avatar } });
});

// --- Friend Request Endpoints ---

// Endpoint để kiểm tra trạng thái bạn bè
app.get('/api/friend-status/:currentUserId/:profileUserId', (req, res) => {
    const currentUserId = parseInt(req.params.currentUserId, 10);
    const profileUserId = parseInt(req.params.profileUserId, 10);

    if (currentUserId === profileUserId) {
        return res.json({ status: 'self' });
    }

    // Check if they are already friends
    const areFriends = friendships.some(f =>
        (f.userId1 === currentUserId && f.userId2 === profileUserId) ||
        (f.userId1 === profileUserId && f.userId2 === currentUserId)
    );
    if (areFriends) {
        return res.json({ status: 'friends' });
    }

    // Check if there's a pending request
    const sentRequest = friendRequests.find(r => r.senderId === currentUserId && r.receiverId === profileUserId && r.status === 'pending');
    if (sentRequest) {
        return res.json({ status: 'request_sent' });
    }

    const receivedRequest = friendRequests.find(r => r.senderId === profileUserId && r.receiverId === currentUserId && r.status === 'pending');
    if (receivedRequest) {
        return res.json({ status: 'request_received', requestId: receivedRequest.id });
    }

    res.json({ status: 'not_friends' });
});


// Endpoint để gửi lời mời kết bạn
app.post('/api/friend-request', (req, res) => {
    const { senderId, receiverId } = req.body;

    // Basic validation
    if (senderId === receiverId) {
        return res.status(400).json({ success: false, message: "Không thể tự kết bạn." });
    }
    // Check for existing request or friendship
    // ... (omitted for brevity, should be implemented in a real app)

    const newRequest = {
        id: friendRequests.length + 1,
        senderId,
        receiverId,
        status: 'pending'
    };
    friendRequests.push(newRequest);
    res.json({ success: true, message: 'Đã gửi lời mời kết bạn.', request: newRequest });
});

// Endpoint để lấy danh sách lời mời đã nhận
app.get('/api/friend-requests/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    const receivedRequests = friendRequests
        .filter(r => r.receiverId === userId && r.status === 'pending')
        .map(r => {
            const sender = users.find(u => u.id === r.senderId);
            return {
                ...r,
                sender: {
                    displayName: sender.displayName,
                    avatar: sender.avatar
                }
            };
        });
    res.json(receivedRequests);
});

// Endpoint để chấp nhận/từ chối lời mời
app.put('/api/friend-request/:requestId', (req, res) => {
    const requestId = parseInt(req.params.requestId, 10);
    const { action } = req.body; // 'accept' or 'reject'

    const request = friendRequests.find(r => r.id === requestId);
    if (!request) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy lời mời.' });
    }

    if (action === 'accept') {
        request.status = 'accepted';
        // Add to friendships list
        friendships.push({ userId1: request.senderId, userId2: request.receiverId });
        res.json({ success: true, message: 'Đã chấp nhận lời mời.' });
    } else if (action === 'reject') {
        request.status = 'rejected';
        res.json({ success: true, message: 'Đã từ chối lời mời.' });
    } else {
        res.status(400).json({ success: false, message: 'Hành động không hợp lệ.' });
    }
});

// Endpoint để lấy danh sách bạn bè của một user
app.get('/api/friends/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    const friendIds = [];

    friendships.forEach(f => {
        if (f.userId1 === userId) {
            friendIds.push(f.userId2);
        } else if (f.userId2 === userId) {
            friendIds.push(f.userId1);
        }
    });

    const friends = users.filter(u => friendIds.includes(u.id))
                         .map(u => ({ id: u.id, displayName: u.displayName, avatar: u.avatar }));

    res.json(friends);
});

// Endpoint để hủy bạn bè
app.delete('/api/friends', (req, res) => {
    const { userId1, userId2 } = req.body;
    const initialLength = friendships.length;

    // Filter out the friendship
    friendships = friendships.filter(f =>
        !((f.userId1 === userId1 && f.userId2 === userId2) || (f.userId1 === userId2 && f.userId2 === userId1))
    );

    if (friendships.length < initialLength) {
        res.json({ success: true, message: 'Đã hủy bạn bè.' });
    } else {
        res.status(404).json({ success: false, message: 'Không tìm thấy quan hệ bạn bè.' });
    }
});


// Serve trang đăng nhập
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'login.html'));
});

// Serve trang đăng ký
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'register.html'));
});

// Serve trang quên mật khẩu
app.get('/forgot-password', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'forgot-password.html'));
});

// Serve trang chỉnh sửa trang cá nhân
app.get('/edit-profile', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'edit-profile.html'));
});

// Serve trang lời mời kết bạn
app.get('/friend-requests', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'friend-requests.html'));
});

// Serve trang tìm kiếm
app.get('/search', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'search.html'));
});

// Serve trang chính
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Serve trang cá nhân
app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'profile.html'));
});

// Khởi động server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
