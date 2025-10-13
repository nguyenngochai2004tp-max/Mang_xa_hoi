document.addEventListener('DOMContentLoaded', () => {
    const resultsContainer = document.getElementById('results-container');
    const searchQuerySpan = document.getElementById('search-query');

    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');
    searchQuerySpan.textContent = query;

    const fetchSearchResults = async () => {
        if (!query) {
            resultsContainer.innerHTML = '<p>Vui lòng nhập từ khóa tìm kiếm.</p>';
            return;
        }

        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            if (!response.ok) {
                throw new Error('Không thể tải kết quả tìm kiếm.');
            }
            const data = await response.json();

            if (data.success) {
                renderResults(data.users);
            } else {
                resultsContainer.innerHTML = `<p>${data.message}</p>`;
            }
        } catch (error) {
            console.error('Lỗi:', error);
            resultsContainer.innerHTML = `<p>Đã xảy ra lỗi khi tải trang.</p>`;
        }
    };

    const renderResults = (users) => {
        if (users.length === 0) {
            resultsContainer.innerHTML = '<p>Không tìm thấy người dùng nào.</p>';
            return;
        }

        resultsContainer.innerHTML = users.map(user => `
            <div class="user-item" onclick="window.location.href='/profile?id=${user.id}'">
                <img src="${user.avatar}" alt="Avatar">
                <span>${user.displayName}</span>
            </div>
        `).join('');
    };

    fetchSearchResults();
});
