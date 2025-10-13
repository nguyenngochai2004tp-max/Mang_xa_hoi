document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = loginForm.username.value;
        const password = loginForm.password.value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (data.success) {
                // Lưu thông tin người dùng vào localStorage để sử dụng ở trang chủ
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                // Chuyển hướng đến trang chủ
                window.location.href = '/';
            } else {
                errorMessage.textContent = data.message || 'Đã xảy ra lỗi.';
            }
        } catch (error) {
            errorMessage.textContent = 'Không thể kết nối đến máy chủ.';
        }
    });
});
