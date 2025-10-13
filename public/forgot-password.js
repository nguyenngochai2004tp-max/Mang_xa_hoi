document.addEventListener('DOMContentLoaded', () => {
    const forgotPasswordForm = document.getElementById('forgot-password-form');
    const responseMessage = document.getElementById('response-message');

    forgotPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = forgotPasswordForm.username.value;

        try {
            const response = await fetch('/api/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username })
            });

            const data = await response.json();

            if (data.success) {
                responseMessage.textContent = data.message;
                responseMessage.className = 'response-message success';
            } else {
                responseMessage.textContent = data.message || 'Đã xảy ra lỗi.';
                responseMessage.className = 'response-message error';
            }
        } catch (error) {
            responseMessage.textContent = 'Không thể kết nối đến máy chủ.';
            responseMessage.className = 'response-message error';
        }
    });
});
