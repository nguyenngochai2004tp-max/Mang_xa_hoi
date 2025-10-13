document.addEventListener('DOMContentLoaded', () => {
    const requestsContainer = document.getElementById('friend-requests-container');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        window.location.href = '/login';
        return;
    }

    const fetchFriendRequests = async () => {
        try {
            const response = await fetch(`/api/friend-requests/${currentUser.id}`);
            const requests = await response.json();

            if (requests.length === 0) {
                requestsContainer.innerHTML += '<p>Bạn không có lời mời kết bạn nào.</p>';
                return;
            }

            requests.forEach(request => {
                const requestElement = document.createElement('div');
                requestElement.className = 'friend-request-card';
                requestElement.id = `request-${request.id}`;

                requestElement.innerHTML = `
                    <div class="request-info">
                        <img src="${request.sender.avatar}" alt="Avatar">
                        <span><strong>${request.sender.displayName}</strong> đã gửi cho bạn lời mời kết bạn.</span>
                    </div>
                    <div class="request-actions">
                        <button class="accept-btn">Chấp nhận</button>
                        <button class="reject-btn">Từ chối</button>
                    </div>
                `;

                requestsContainer.appendChild(requestElement);

                // Add event listeners for the buttons
                requestElement.querySelector('.accept-btn').addEventListener('click', () => handleRequest(request.id, 'accept'));
                requestElement.querySelector('.reject-btn').addEventListener('click', () => handleRequest(request.id, 'reject'));
            });

        } catch (error) {
            requestsContainer.innerHTML += '<p>Lỗi khi tải lời mời kết bạn.</p>';
        }
    };

    const handleRequest = async (requestId, action) => {
        try {
            const response = await fetch(`/api/friend-request/${requestId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action })
            });
            const result = await response.json();

            if (result.success) {
                // Remove the card from the UI
                const cardToRemove = document.getElementById(`request-${requestId}`);
                if (cardToRemove) {
                    cardToRemove.innerHTML = `<p>${result.message}</p>`;
                    setTimeout(() => cardToRemove.remove(), 2000);
                }
            } else {
                alert(`Lỗi: ${result.message}`);
            }
        } catch (error) {
            alert('Không thể kết nối đến máy chủ.');
        }
    };

    fetchFriendRequests();
});
