document.addEventListener('DOMContentLoaded', function() {
    let products = [];
    let currentPage = 1;
    let totalPages = 1;
    let categories = [];
    let currentCategory = 0;
    
    const productToCategoryMap = {
        'Молоко': 'Еда',
        'Колбаса': 'Еда', 
        'Сыр': 'Еда',
        'Кружка': 'Посуда',
        'Сервиз обеденный': 'Посуда',
        'Чайник заварочный': 'Посуда',
        'Телевизор': 'Электроника',
        'Посудомоечная машина': 'Электроника',
        'Кофемашина': 'Электроника'
    };
    
    const productsGrid = document.getElementById('products-grid');
    const categoryFilter = document.getElementById('category');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const pageInfo = document.getElementById('page-info');
    const cartLink = document.querySelector('.cart-link');
    const productModal = document.getElementById('product-modal');
    const modalBody = document.getElementById('modal-body');
    const closeModal = document.querySelector('.close');

    init();

    async function init() {
        await loadCategories();
        await loadProducts(currentPage, currentCategory);
        setupEventListeners();
    }

    async function loadCategories() {
        const response = await fetch(`${BASE_URL}/category?api_key=${API_KEY}`);
        categories = await response.json();
        populateCategoryFilter();
    }

    function populateCategoryFilter() {
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categoryFilter.appendChild(option);
        });
    }

    async function loadProducts(page, categoryId = 0) {
        const url = `${BASE_URL}/product?api_key=${API_KEY}&page=${page}&category_id=${categoryId}`;
        const response = await fetch(url);
        const data = await response.json();
        
        products = data.items;
        currentPage = data.page;
        totalPages = data.total_pages;
        
        renderProducts();
        updatePagination();
    }

    async function loadProductDetails(productId) {
        const url = `${BASE_URL}/product/${productId}?api_key=${API_KEY}`;
        const response = await fetch(url);
        return await response.json();
    }

    function renderProducts() {
        productsGrid.innerHTML = '';
        
        products.forEach(product => {
            const productCard = createProductCard(product);
            productsGrid.appendChild(productCard);
        });
    }

    function getCategoryForProduct(productName) {
        for (const [productKey, categoryName] of Object.entries(productToCategoryMap)) {
            if (productName.includes(productKey)) {
                return categoryName;
            }
        }
        return 'Без категории';
    }

    function createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        const categoryName = getCategoryForProduct(product.name);
        const formattedPrice = product.price.toFixed(2) + ' ₽';
        
        card.innerHTML = `
            <div class="product-image-container">
                <div class="product-image-placeholder">Нет изображения</div>
                ${product.img ? `<img src="${product.img}" alt="${product.name}">` : ''}
            </div>
            <h3>${product.name}</h3>
            <div class="price">${formattedPrice}</div>
            <div class="category">${categoryName}</div>
            <div class="rating">
                ${renderRating(product.rating)}
                <span>${product.rating.toFixed(1)}</span>
            </div>
        `;
        
        card.addEventListener('click', () => openProductModal(product.id));
        return card;
    }

    function renderRating(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.floor(rating)) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    async function openProductModal(productId) {
        modalBody.innerHTML = `<p>Загрузка...</p>`;
        productModal.style.display = 'block';
        
        const product = await loadProductDetails(productId);
        const categoryName = getCategoryForProduct(product.name);
        const formattedPrice = product.price.toFixed(2) + ' ₽';
        const ratingCount = product.rating_count || 0;
        
        modalBody.innerHTML = `
            <div style="display:flex; gap:20px; margin-bottom:20px;">
                <div class="modal-image-container">
                    <div class="modal-image-placeholder">Нет изображения</div>
                    ${product.img ? `<img src="${product.img}" alt="${product.name}">` : ''}
                </div>
                <div style="flex: 1;">
                    <h2>${product.name}</h2>
                    <div class="price">${formattedPrice}</div>
                    <div><strong>Категория:</strong> ${categoryName}</div>
                    <div><strong>Рейтинг:</strong> ${renderRating(product.rating)} ${product.rating.toFixed(1)} / 5</div>
                    <div><strong>Количество оценок:</strong> ${ratingCount}</div>
                </div>
            </div>
            ${product.description ? `<div><h3>Описание</h3><div>${product.description}</div></div>` : ''}
        `;
    }

    function updatePagination() {
        prevBtn.disabled = currentPage <= 1;
        nextBtn.disabled = currentPage >= totalPages;
        pageInfo.textContent = `Страница ${currentPage} из ${totalPages}`;
    }

    function setupEventListeners() {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                loadProducts(currentPage, currentCategory);
            }
        });
        
        nextBtn.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                loadProducts(currentPage, currentCategory);
            }
        });
        
        categoryFilter.addEventListener('change', function() {
            currentCategory = parseInt(this.value) || 0;
            currentPage = 1;
            loadProducts(currentPage, currentCategory);
        });
        
        closeModal.addEventListener('click', () => {
            productModal.style.display = 'none';
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === productModal) {
                productModal.style.display = 'none';
            }
        });
        
        cartLink.addEventListener('click', (e) => {
            e.preventDefault();
            alert('Корзина находится в разработке');
        });
    }
});