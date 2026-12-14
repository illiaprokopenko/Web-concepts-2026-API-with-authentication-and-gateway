function GetData(link)
{
  let promise = fetch(link).then(response=>
  {
    if(!response.ok)
    {
      console.log("Data couldn't be loaded");
      return;
    }
    return response.json();
  }).catch(e =>
  {
    console.log("Connection couldn't be established!")
    return;
  })

  return promise;
}

GetPage(1);

function GetPage(pageNumber)
{
  GetData(`https://http-api-1.zavhorodnii.org/api/products?page=${pageNumber}&limit=10`).then(linkData =>
  {
    const data = linkData["data"];
    const pagin = linkData["pagination"];
    const main = document.getElementById("container");
    const navigation = document.getElementById("pagination");
    const productsList = document.getElementById("products");

    navigation.classList.add("pagination")

    productsList.replaceChildren();
    navigation.replaceChildren();
    for(let i in data)
    {
      const product = CreateProductInStock(data[i]);
      productsList.append(product);
    }

    const next = createNextButton(pagin);
    const back = createBackButton(pagin);

    const pageInfo = document.createElement('span');
    pageInfo.textContent = `Page ${pagin.page} of 7`;
    pageInfo.classList.add("page-info");
    navigation.append(back);
    navigation.append(pageInfo);
    navigation.append(next);
  }).catch(error =>
  {
    productsList.replaceChildren();
    navigation.replaceChildren();
    console.log("Connection is unstable!");
    return;
  })
}

function CreateProductInStock(data)
{
  const productArticle = document.createElement('article');
  const productImage = document.createElement('div');
  const productBody = CreateProductBody(data);


  productArticle.classList.add("product");
  if(data.stock_quantity == 0)
  {
    productArticle.classList.add("out-of-stock");
    const mute = document.createElement("span");
    mute.textContent = "Sold out";
    mute.classList.add("tag");
    mute.classList.add("tag-muted");
    productImage.append(mute);
  }
  else if(data.is_featured == 1)
  {
    productArticle.classList.add("featured");
    const feature = document.createElement('span');
    feature.textContent = "featured";
    feature.classList.add('tag');

    productImage.append(feature);
  }

  if(data.sale_price != null)
    {
        const tagSale = document.createElement('span');
        tagSale.classList.add("tag");
        tagSale.classList.add("tag-sale");

        tagSale.textContent = `-${Math.round((data.price - data.sale_price)/data.price * 100)}%`;
        productImage.append(tagSale);

    }

  productImage.classList.add("product-image")
 

  productArticle.append(productImage);
  productArticle.append(productBody);

  return productArticle;
}


function CreateProductBody(data)
{
  const body = document.createElement('div');
  const title = document.createElement('h2');
  const desc = document.createElement('p');
  const meta = document.createElement('p');
  const bodyPrice = createPriceInStock(data);

  title.textContent = data.name;
  desc.textContent = data.description;
  if(data.stock_quantity == 0)
  {
    meta.textContent = `★ ${data.rating_average}(${data.rating_count}) · Out of stock`
  }
  else {
    meta.textContent = `★ ${data.rating_average}(${data.rating_count}) · In stock: ${data.stock_quantity}`
    }

  desc.classList.add("product-desc");
  title.classList.add("product-title");
  meta.classList.add("product-meta");
  bodyPrice.classList.add("price");
  body.classList.add("product-body");

  body.append(title);
  body.append(desc);
  body.append(meta);
  body.append(bodyPrice);

  return body;
}

function createPriceInStock(data)
{
  const price = document.createElement('p');
  const cartButton = createCartButton(data);
  
  if(data.sale_price != null && data.sale_price < data.price)
  {
    const salePrice = document.createElement('span');
    const oldPrice = document.createElement('span');

    salePrice.textContent = `${data.sale_price}$ `;
    oldPrice.textContent = ` ${data.price}$`;

    salePrice.classList.add('sale');
    oldPrice.classList.add('old-price');
    
    price.append(oldPrice);
    price.append(salePrice);
  }
  else
  {
    price.textContent = `${data.price}$ `;
  }
  
  price.append(cartButton);

  return price;
}

function createPriceOutStock(data)
{
  const price = document.createElement('p');  
  if(data.sale_price != null && data.sale_price < data.price)
  {
    const salePrice = document.createElement('span');
    const oldPrice = document.createElement('span');

    salePrice.textContent = `${data.sale_price}$ `;
    oldPrice.textContent = ` ${data.price}$`;

    salePrice.classList.add('sale');
    oldPrice.classList.add('old-price');
    
    price.append(oldPrice);
    price.append(salePrice);
  }
  else
  {
    price.textContent = `${data.price}$ `;
  }
  return price;
}

function createCartButton(data)
{
  const cartButton = document.createElement('button');

  cartButton.textContent = "Add to cart";

  cartButton.type = "button";
  cartButton.classList.add("btn");
  cartButton.classList.add("btn-primary");
  cartButton.classList.add("btn-sm");

  if(data.stock_quantity == 0)
  {
    cartButton.disabled = true;
  }

  return cartButton;
}

function createNextButton(pagination)
{
  const nextButton = document.createElement('button');
  nextButton.addEventListener('click', () => {
    GetPage(pagination.page + 1);
    });
  nextButton.textContent = "Next →";

  if(pagination.hasNext == true)
  {
    nextButton.disabled = false;
  }
  else
  {
    nextButton.disabled = true;
  }

  nextButton.type = "button";
  nextButton.classList.add("btn");

  return nextButton;
}

function createBackButton(pagination)
{
  const backButton = document.createElement('button');
  backButton.addEventListener('click', () => {
    GetPage(pagination.page - 1);
    });
  backButton.textContent = "← Prev";

  if(pagination.hasPrev == true)
  {
    backButton.disabled = false;
  }
  else
  {
    backButton.disabled = true;
  }

  backButton.type = "button";
  backButton.classList.add("btn");

  return backButton;
}

