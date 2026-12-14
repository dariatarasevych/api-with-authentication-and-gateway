const TOKEN_KEY = 'jwt_token';

const loginSection = document.getElementById('login-section');
const loginForm = document.getElementById('login-form');
const loginInput = document.getElementById('login-input');
const passwordInput = document.getElementById('password-input');
const loginError = document.getElementById('login-error');

const appContent = document.getElementById('app-content');
const userBar = document.getElementById('user-bar');
const userLoginEl = document.getElementById('user-login');
const logoutBtn = document.getElementById('logout-btn');

const container = document.getElementById('products');
const pagination = document.getElementById('pagination');
const prevButton = pagination.querySelectorAll('.btn')[0];
const nextButton = pagination.querySelectorAll('.btn')[1];
const pageInfo = pagination.querySelector('.page-info');
let currentPage = 1;

//decode jwt payload in browser to read user's login
function parseJwtPayload(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(base64));
    } catch {
        return null;
    }
}

function showLogin(message ='') {
    localStorage.removeItem(TOKEN_KEY);
    loginSection.hidden = false;
    appContent.hidden = true;
    userBar.hidden = true;
    loginError.textContent = message;
}

function showApp(token) {
    const payload = parseJwtPayload(token);
    if(!payload) {
        showLogin('Invalid token!');
        return;
    }

    userLoginEl.textContent = payload.login;
    loginSection.hidden = true;
    appContent.hidden = false;
    userBar.hidden = false;
    loginError.textContent = '';

    currentPage = 1;
    loadPageProducts(currentPage);
}

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginError.textContent = '';

    try {
        const response = await fetch('/auth', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({login: loginInput.value.trim(), password: passwordInput.value})
        });

         const data = await response.json();

         if (!response.ok) {
            loginError.textContent = data.error || 'Login failed';
            return;
        }

        localStorage.setItem(TOKEN_KEY, data.token);
        passwordInput.value = '';
        showApp(data.token);
    } catch {
        loginError.textContent = 'Server connection error';
    }
});

async function loadPageProducts(page) {

    const token = localStorage.getItem(TOKEN_KEY);
    if(!token) {
        showLogin();
        return;
    }

    try{
        const response = await fetch(`/api/products?page=${page}&limit=10`, {
            headers: {Authorization: `Bearer ${token}`}
        });

        if(response.status === 401) {
            showLogin('Session expired. Please sign in again.');
            return;
        }

        if(!response.ok) {
            throw new Error('Cannot load products!');
        }

        const json_data = await response.json();

        const products = json_data.data;
        const paginationInfo = json_data.pagination;

        container.textContent = '';

        products.forEach(product => {
            const article = document.createElement('article');
            article.classList.add('product');
            if(product.is_featured === 1) article.classList.add('featured');
            if(product.stock_quantity === 0) article.classList.add('out-of-stock');

            const imgBlock = document.createElement('div');
            imgBlock.classList.add('product-image');

            if(product.stock_quantity === 0){
                const tagMuted = document.createElement('span');
                tagMuted.className = 'tag tag-muted';
                tagMuted.textContent = 'Sold out';
                imgBlock.appendChild(tagMuted);
            }else{
                if(product.is_featured === 1){
                    const tag = document.createElement('span');
                    tag.className = 'tag';
                    tag.textContent = 'Featured';
                    imgBlock.appendChild(tag);
                }
                if(product.sale_price !== null){
                    const tagSale = document.createElement('span');
                    tagSale.className = 'tag tag-sale';
                    const discount = Math.round((1-product.sale_price/product.price) * 100);
                    tagSale.textContent = `-${discount}%`;
                    imgBlock.appendChild(tagSale);
                }
            }

            const body = document.createElement('div');
            body.classList.add('product-body');

            const title = document.createElement('h2');
            title.classList.add('product-title');
            title.textContent = product.name;

            const desc = document.createElement('p');
            desc.classList.add('product-desc');
            desc.textContent = product.description;

            const meta = document.createElement('p');
            meta.classList.add('product-meta');
            const textStock = product.stock_quantity === 0 ? 'Out of stock' : `In stock: ${product.stock_quantity}`;
            meta.textContent = `★ ${product.rating_average} (${product.rating_count}) · ${textStock}`;

            const footer = document.createElement('div');
            footer.classList.add('product-footer');

            const price = document.createElement('p');
            price.classList.add('price');
            if(product.sale_price !== 0){
                const oldPrice = document.createElement('span');
                oldPrice.className = 'old-price';
                oldPrice.textContent = `$${product.price}`

                const newPrice = document.createElement('span');
                newPrice.className = 'sale';
                newPrice.textContent = `$${product.sale_price}`;

                price.appendChild(oldPrice);
                price.appendChild(newPrice);
            }else{
                price.textContent = `$${product.price}`;
            }

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-primary btn-sm';
            button.textContent = 'Add to cart';
            if(product.stock_quantity === 0) button.disabled = true;

            footer.appendChild(price);
            footer.appendChild(button);
            body.appendChild(title);
            body.appendChild(desc);
            body.appendChild(meta);
            article.appendChild(imgBlock);
            article.appendChild(body);
            article.appendChild(footer);
            container.appendChild(article);
        });

        pageInfo.textContent = `Page ${paginationInfo.page} of ${paginationInfo.totalPages}`;
        prevButton.disabled = !paginationInfo.hasPrev;
        nextButton.disabled = !paginationInfo.hasNext;
    } catch (error){
        console.error(error);
        container.textContent = 'Error while loading products!';
    }
    
}

logoutBtn.addEventListener('click', () => {
    showLogin();
});

prevButton.addEventListener('click', () => {
    currentPage--;
    loadPageProducts(currentPage);
});

nextButton.addEventListener('click', () => {
    currentPage++;
    loadPageProducts(currentPage);
});

const savedToken = localStorage.getItem(TOKEN_KEY);
if(savedToken) {
    showApp(savedToken);
} else {
    showLogin();
}

// loadPageProducts(currentPage);