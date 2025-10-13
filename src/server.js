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

// Serve trang đăng nhập
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'login.html'));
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
