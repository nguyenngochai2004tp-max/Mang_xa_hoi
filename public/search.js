document.addEventListener('DOMContentLoaded', () => {
    const userResultsContainer = document.getElementById('user-results-container');
    const postResultsContainer = document.getElementById('post-results-container');
    const searchQuerySpan = document.getElementById('search-query');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');

    if (!query) {
        userResultsContainer.innerHTML = '<p>Vui lòng nhập từ khóa tìm kiếm.</p>';
        return;
    }

    searchQuerySpan.textContent = query;

    const performSearch = async () => {
        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            const results = await response.json();

            renderUserResults(results.users);
            renderPosts(results.posts, postResultsContainer, currentUser);

        } catch (error) {
            userResultsContainer.innerHTML = '<p>Lỗi khi tìm kiếm.</p>';
        }
    };

    const renderUserResults = (users) => {
        userResultsContainer.innerHTML = '';
        if (users.length === 0) {
            userResultsContainer.innerHTML = '<p>Không tìm thấy người dùng nào.</p>';
            return;
        }
        users.forEach(user => {
            const userCard = document.createElement('div');
            userCard.className = 'friend-card'; // Re-use the friend-card style
            userCard.innerHTML = `
                <a href="/profile?id=${user.id}">
                    <img src="${user.avatar}" alt="Avatar">
                    <span>${user.displayName}</span>
                </a>
            `;
            userResultsContainer.appendChild(userCard);
        });
    };

    performSearch();
});
