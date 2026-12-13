const container = document.getElementById('products');
const pagination = document.getElementById('pagination');
const prevButton = pagination.querySelectorAll('.btn')[0];
const nextButton = pagination.querySelectorAll('.btn')[1];
const pageInfo = pagination.querySelector('.page-info');
let currentPage = 1;


async function loadPageProducts(page) {
    try{
        const response = await fetch(`https://http-api-1.zavhorodnii.org/api/products?page=${page}&limit=10`);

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

prevButton.addEventListener('click', () => {
    currentPage--;
    loadPageProducts(currentPage);
});

nextButton.addEventListener('click', () => {
    currentPage++;
    loadPageProducts(currentPage);
});

loadPageProducts(currentPage);