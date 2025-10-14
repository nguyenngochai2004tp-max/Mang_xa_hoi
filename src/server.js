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
        avatar: 'https://i.pinimg.com/236x/64/20/fc/6420fceebd11e2663402a8d6b1404ed2.jpg',
        friends: [2, 3, 4],
        friendRequests: [],
        notifications: []
    },
    {
        id: 2,
        username: 'user2',
        password: 'password2',
        displayName: 'Taki Tachibana',
        avatar: 'https://i.pinimg.com/736x/46/a6/dd/46a6dd3f57ea129eafb6b6099767f3e5.jpg',
        friends: [1, 5],
        friendRequests: [4],
        notifications: []
    },
    {
        id: 3,
        username: 'user3',
        password: 'password3',
        displayName: 'Okudera Miki',
        avatar: 'https://mywaifulist.moe/storage/waifus/2196/a8a704988c83c3165b4c50215a4a9f8f3c121118b32990a4270f2f796a5789f2_thumb.jpg',
        friends: [1],
        friendRequests: [],
        notifications: []
    },
    {
        id: 4,
        username: 'user4',
        password: 'password4',
        displayName: 'Fujii Tsukasa',
        avatar: 'https://pbs.twimg.com/profile_images/1285220023245418496/N4a8j32p_400x400.jpg',
        friends: [1],
        friendRequests: [],
        notifications: []
    },
    {
        id: 5,
        username: 'user5',
        password: 'password5',
        displayName: 'Natori Sayaka',
        avatar: 'https://cdn.anisearch.com/images/character/screen/61/61793/full/400619.jpg',
        friends: [2],
        friendRequests: [],
        notifications: []
    }
];

let notificationIdCounter = 1;
const createNotification = (userId, message, link) => {
    const user = users.find(u => u.id === userId);
    if (user) {
        if (!user.notifications) user.notifications = [];
        const newNotification = {
            id: notificationIdCounter++,
            message,
            link,
            read: false,
            timestamp: new Date().toISOString()
        };
        user.notifications.unshift(newNotification); // Add to the beginning
    }
};

const posts = [
    {
        id: 1,
        userId: 2,
        content: 'Tìm kiếm một điều gì đó, một người nào đó... thật khó!',
        imageUrl: 'https://cdn2.tuoitre.vn/zoom/700_438/471584752817336320/data/teen360/news/2019/07/24/56092/1563939301_bg_01_koj10595.jpg',
        comments: [
            { userId: 1, content: 'Cậu đang tìm ai vậy?' },
            { userId: 3, content: 'Hãy tiếp tục tìm kiếm nhé!' }
        ],
        reactions: {
            like: 2, love: 0, haha: 0, wow: 0, sad: 1, angry: 0,
            users: { '1': 'like', '2': 'sad', '3': 'like' }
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
            like: 0, love: 1, haha: 0, wow: 1, sad: 0, angry: 0,
            users: { '2': 'love', '1': 'wow' }
        }
    },
    {
        id: 3,
        userId: 3,
        content: 'Một ngày làm việc thật hiệu quả tại quán cafe. Mọi người có gợi ý quán nào có view đẹp không?',
        imageUrl: null,
        comments: [
            { userId: 1, content: 'Quán cafe XYZ trên tầng thượng có view đẹp lắm đó!' }
        ],
        reactions: {
            like: 1, love: 0, haha: 0, wow: 0, sad: 0, angry: 0,
            users: { '1': 'like' }
        }
    },
    {
        id: 4,
        userId: 4,
        content: 'Cuối tuần đi chơi bóng rổ thôi nào!',
        imageUrl: 'https://i.ytimg.com/vi/WnzmwH2t_gM/maxresdefault.jpg',
        comments: [],
        reactions: {
            like: 1, love: 0, haha: 0, wow: 0, sad: 0, angry: 0,
            users: { '2': 'like' }
        }
    },
    {
        id: 5,
        userId: 1,
        originalPostId: 4, // Bài share
        content: 'Bạn này chơi bóng rổ hay quá!',
        comments: [],
        reactions: { like: 1, love: 0, haha: 0, wow: 0, sad: 0, angry: 0, users: { '3': 'like' } }
    }
];

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// API Endpoints
// Endpoint đăng ký
app.post('/api/register', (req, res) => {
    const { displayName, username, password } = req.body;

    // Validation cơ bản
    if (!displayName || !username || !password) {
        return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin.' });
    }

    if (users.find(u => u.username === username)) {
        return res.status(400).json({ success: false, message: 'Tên đăng nhập đã tồn tại.' });
    }

    const newUser = {
        id: users.length + 1,
        username,
        password, // Chú ý: trong ứng dụng thực tế cần mã hóa mật khẩu
        displayName,
        avatar: 'https://i.pinimg.com/236x/64/20/fc/6420fceebd11e2663402a8d6b1404ed2.jpg', // Avatar mặc định
        friends: [],
        friendRequests: []
    };

    users.push(newUser);
    console.log('New user registered:', newUser);
    res.status(201).json({ success: true, message: 'Đăng ký thành công!' });
});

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

// Endpoint quên mật khẩu
const passwordResetTokens = {}; // Lưu trữ token giả: { username: token }

app.post('/api/forgot-password', (req, res) => {
    const { username } = req.body;
    const user = users.find(u => u.username === username);

    if (user) {
        // Tạo một token giả, ngẫu nhiên
        const token = Math.random().toString(36).substring(2);
        passwordResetTokens[username] = token;
        console.log(`Reset token for ${username}: ${token}`);
        // Trong ứng dụng thực tế, bạn sẽ gửi email/SMS chứa link với token này
        res.json({ success: true, message: 'Yêu cầu đặt lại mật khẩu đã được gửi.', token });
    } else {
        // Luôn trả về thông báo thành công để tránh lộ thông tin người dùng có tồn tại hay không
        res.json({ success: true, message: 'Nếu tài khoản tồn tại, hướng dẫn sẽ được gửi.' });
    }
});

app.post('/api/reset-password', (req, res) => {
    const { username, token, password } = req.body;

    // Kiểm tra token
    if (!passwordResetTokens[username] || passwordResetTokens[username] !== token) {
        return res.status(400).json({ success: false, message: 'Token không hợp lệ hoặc đã hết hạn.' });
    }

    const user = users.find(u => u.username === username);
    if (user) {
        user.password = password; // Cập nhật mật khẩu mới
        delete passwordResetTokens[username]; // Xóa token sau khi sử dụng
        console.log(`Password for ${username} has been reset.`);
        res.json({ success: true, message: 'Mật khẩu đã được đặt lại thành công.' });
    } else {
        res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }
});

// Endpoint lấy danh sách bài đăng
app.get('/api/posts', (req, res) => {
    const currentUserId = parseInt(req.query.userId, 10);
    const currentUser = users.find(u => u.id === currentUserId);

    if (!currentUser) {
        return res.status(403).json({ success: false, message: 'Người dùng không hợp lệ.' });
    }

    // Lọc bài viết: chỉ lấy của currentUser và bạn bè của họ
    const friendIds = currentUser.friends || [];
    const allowedUserIds = [currentUserId, ...friendIds];

    const filteredPosts = posts.filter(post => allowedUserIds.includes(post.userId));

    // Sắp xếp bài đăng theo thứ tự mới nhất (giả lập ID lớn hơn là mới hơn)
    const sortedPosts = filteredPosts.sort((a, b) => b.id - a.id);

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

// Endpoint tạo bài viết mới
app.post('/api/posts', (req, res) => {
    const { userId, content, imageUrl } = req.body;

    if (!content || !content.trim()) {
        return res.status(400).json({ success: false, message: 'Nội dung bài viết không được để trống.' });
    }

    const newPost = {
        id: posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1,
        userId,
        content,
        imageUrl,
        comments: [],
        reactions: { like: 0, love: 0, haha: 0, wow: 0, sad: 0, angry: 0, users: {} }
    };

    posts.push(newPost);
    res.status(201).json({ success: true, post: newPost });
});

// Endpoint chỉnh sửa bài viết
app.put('/api/posts/:id', (req, res) => {
    const postId = parseInt(req.params.id, 10);
    const { content, imageUrl } = req.body;

    const post = posts.find(p => p.id === postId);
    if (!post) {
        return res.status(404).json({ success: false, message: 'Bài viết không tồn tại.' });
    }

    // Trong một ứng dụng thực tế, bạn sẽ kiểm tra quyền sở hữu ở đây
    post.content = content;
    post.imageUrl = imageUrl;

    res.json({ success: true, post });
});

// Endpoint xóa bài viết
app.delete('/api/posts/:id', (req, res) => {
    const postId = parseInt(req.params.id, 10);
    const postIndex = posts.findIndex(p => p.id === postId);

    if (postIndex === -1) {
        return res.status(404).json({ success: false, message: 'Bài viết không tồn tại.' });
    }

    // Trong một ứng dụng thực tế, bạn sẽ kiểm tra quyền sở hữu ở đây
    posts.splice(postIndex, 1);
    res.status(200).json({ success: true, message: 'Xóa bài viết thành công.' });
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
    if (userId !== post.userId) {
        const reactor = users.find(u => u.id === userId);
        createNotification(post.userId, `${reactor.displayName} đã bày tỏ cảm xúc về bài viết của bạn.`, `/`);
    }
});

// Endpoint để bình luận một bài viết
app.post('/api/posts/:id/comment', (req, res) => {
    const postId = parseInt(req.params.id, 10);
    const { userId, content } = req.body;

    const post = posts.find(p => p.id === postId);
    if (!post) {
        return res.status(404).json({ success: false, message: 'Bài viết không tồn tại.' });
    }

    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    const newComment = {
        userId,
        content,
        // Thêm thông tin người dùng vào bình luận để trả về cho client
        displayName: user.displayName,
        avatar: user.avatar
    };

    post.comments.push(newComment);
    res.status(201).json({ success: true, comment: newComment });
    if (userId !== post.userId) {
        createNotification(post.userId, `${user.displayName} đã bình luận về bài viết của bạn.`, `/`);
    }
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

// --- API cho hệ thống bạn bè ---

app.get('/api/friendship-status/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    const currentUserId = parseInt(req.query.currentUser, 10);

    const currentUser = users.find(u => u.id === currentUserId);
    const profileUser = users.find(u => u.id === userId);

    if (!currentUser || !profileUser) {
        return res.status(404).json({ success: false, message: "User not found." });
    }

    let status = 'not_friends';
    if (currentUser.friends && currentUser.friends.includes(userId)) {
        status = 'friends';
    } else if (currentUser.friendRequests && currentUser.friendRequests.includes(userId)) {
        status = 'request_received';
    } else if (profileUser.friendRequests && profileUser.friendRequests.includes(currentUserId)) {
        status = 'request_sent';
    }

    res.json({ success: true, status });
});

// Helper function for friend actions
const handleFriendAction = (req, res, action) => {
    const { userId, friendId } = req.body;
    const currentUser = users.find(u => u.id === userId);
    const friendUser = users.find(u => u.id === friendId);

    if (!currentUser || !friendUser) {
        return res.status(404).json({ success: false, message: 'User not found.' });
    }

    action(currentUser, friendUser);
    res.json({ success: true });
};

app.post('/api/add-friend', (req, res) => {
    handleFriendAction(req, res, (currentUser, friendUser) => {
        if (!friendUser.friendRequests) friendUser.friendRequests = [];
        if (!friendUser.friendRequests.includes(currentUser.id)) {
            friendUser.friendRequests.push(currentUser.id);
            createNotification(friendUser.id, `${currentUser.displayName} đã gửi cho bạn lời mời kết bạn.`, `/profile?id=${currentUser.id}`);
        }
    });
});

app.post('/api/accept-request', (req, res) => {
    handleFriendAction(req, res, (currentUser, friendUser) => {
        // Add to each other's friends list
        if (!currentUser.friends) currentUser.friends = [];
        if (!friendUser.friends) friendUser.friends = [];
        currentUser.friends.push(friendUser.id);
        friendUser.friends.push(currentUser.id);

        // Remove from current user's friend requests
        if (!currentUser.friendRequests) currentUser.friendRequests = [];
        currentUser.friendRequests = currentUser.friendRequests.filter(id => id !== friendUser.id);
        createNotification(friendUser.id, `${currentUser.displayName} đã chấp nhận lời mời kết bạn của bạn.`, `/profile?id=${currentUser.id}`);
    });
});

app.post('/api/reject-request', (req, res) => {
    handleFriendAction(req, res, (currentUser, friendUser) => {
        if (!currentUser.friendRequests) currentUser.friendRequests = [];
        currentUser.friendRequests = currentUser.friendRequests.filter(id => id !== friendUser.id);
    });
});

app.post('/api/cancel-request', (req, res) => {
    handleFriendAction(req, res, (currentUser, friendUser) => {
        if (!friendUser.friendRequests) friendUser.friendRequests = [];
        friendUser.friendRequests = friendUser.friendRequests.filter(id => id !== currentUser.id);
    });
});

app.post('/api/unfriend', (req, res) => {
    handleFriendAction(req, res, (currentUser, friendUser) => {
        if (!currentUser.friends) currentUser.friends = [];
        if (!friendUser.friends) friendUser.friends = [];
        currentUser.friends = currentUser.friends.filter(id => id !== friendUser.id);
        friendUser.friends = friendUser.friends.filter(id => id !== currentUser.id);
    });
});

// --- API cho hệ thống thông báo ---

app.get('/api/notifications/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    const user = users.find(u => u.id === userId);
    if (user && user.notifications) {
        res.json({ success: true, notifications: user.notifications });
    } else {
        res.status(404).json({ success: false, message: 'User not found or no notifications.' });
    }
});

app.post('/api/notifications/mark-read', (req, res) => {
    const { userId, notificationIds } = req.body;
    const user = users.find(u => u.id === userId);
    if (user && user.notifications) {
        notificationIds.forEach(notifId => {
            const notification = user.notifications.find(n => n.id === notifId);
            if (notification) {
                notification.read = true;
            }
        });
        res.json({ success: true });
    } else {
        res.status(404).json({ success: false, message: 'User not found.' });
    }
});

// Endpoint tìm kiếm người dùng
app.get('/api/search', (req, res) => {
    const query = (req.query.q || '').toLowerCase();
    if (!query) {
        return res.json({ success: true, users: [] });
    }
    const results = users.filter(user => user.displayName.toLowerCase().includes(query));
    res.json({ success: true, users: results });
});

app.get('/api/friends/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const friends = user.friends.map(friendId => {
        const friend = users.find(u => u.id === friendId);
        return {
            id: friend.id,
            displayName: friend.displayName,
            avatar: friend.avatar
        };
    });

    res.json({ success: true, friends });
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

    // Cập nhật thông tin
    if (displayName) {
        user.displayName = displayName;
    }
    if (avatar) {
        user.avatar = avatar;
    }

    console.log('User profile updated:', user);
    // Trả về thông tin user đã cập nhật để frontend có thể cập nhật localStorage
    res.json({ success: true, user: { id: user.id, displayName: user.displayName, avatar: user.avatar } });
});

// Serve trang đăng ký
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'register.html'));
});

// Serve trang đăng nhập
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'login.html'));
});

// Serve trang quên mật khẩu
app.get('/forgot-password', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'forgot-password.html'));
});

// Serve trang đặt lại mật khẩu
app.get('/reset-password', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'reset-password.html'));
});

// Serve trang chính
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Serve trang cá nhân
app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'profile.html'));
});

// Serve trang bạn bè
app.get('/friends', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'friends.html'));
});

// Serve trang tìm kiếm
app.get('/search', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'search.html'));
});

// Khởi động server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
