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
        avatar: 'https://i.pinimg.com/originals/9a/c3/3f/9ac33f7de4140a3e811f0c576c99c567.jpg'
    },
    {
        id: 2,
        username: 'user2',
        password: 'password2',
        displayName: 'Taki Tachibana',
        avatar: 'https://i.pinimg.com/736x/2b/35/83/2b35836021d1552a45a33722247b952a.jpg'
    }
];

const posts = [
    {
        id: 1,
        userId: 2,
        content: 'Tìm kiếm một điều gì đó, một người nào đó... thật khó!',
        imageUrl: 'https://staticg.sportskeeda.com/editor/2023/04/00732-16812232959891-1920.jpg',
        comments: [
            { userId: 1, content: 'Cậu đang tìm ai vậy?' }
        ]
    },
    {
        id: 2,
        userId: 1,
        content: 'Khung cảnh hoàng hôn hôm nay thật đẹp. Ước gì có ai đó cùng ngắm nhìn.',
        imageUrl: 'https://wallpapercave.com/wp/wp1819663.jpg',
        comments: [
            { userId: 2, content: 'Thật đẹp!' }
        ]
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
    // Thêm thông tin người đăng vào mỗi bài post
    const postsWithUserInfo = posts.map(post => {
        const user = users.find(u => u.id === post.userId);
        const commentsWithUserInfo = post.comments.map(comment => {
            const commentUser = users.find(u => u.id === comment.userId);
            return {
                ...comment,
                displayName: commentUser ? commentUser.displayName : 'Người dùng không xác định',
                avatar: commentUser ? commentUser.avatar : ''
            };
        });
        return {
            ...post,
            displayName: user ? user.displayName : 'Người dùng không xác định',
            avatar: user ? user.avatar : '',
            comments: commentsWithUserInfo
        };
    });
    res.json(postsWithUserInfo);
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

// Khởi động server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
