document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('register-form');
    const errorMessage = document.getElementById('error-message');

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const displayName = registerForm.displayName.value;
        const username = registerForm.username.value;
        const password = registerForm.password.value;
        const confirmPassword = registerForm.confirmPassword.value;

        if (password !== confirmPassword) {
            errorMessage.textContent = 'Mật khẩu xác nhận không khớp.';
            return;
        }

        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ displayName, username, password })
            });

            const data = await response.json();

            if (data.success) {
                // Chuyển hướng đến trang đăng nhập sau khi đăng ký thành công
                window.location.href = '/login';
            } else {
                errorMessage.textContent = data.message || 'Đã xảy ra lỗi trong quá trình đăng ký.';
            }
        } catch (error) {
            errorMessage.textContent = 'Không thể kết nối đến máy chủ.';
        }
    });
});
