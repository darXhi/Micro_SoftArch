const AUTH_URL = 'http://localhost:3001';
const PRODUCT_URL = 'http://localhost:3002';
const TRANSACTION_URL = 'http://localhost:3003';

async function runTests() {
  console.log('--- STARTING FLOW TESTS ---');

  // 1. Test registration validation failures
  console.log('\nTesting registration validations...');
  const badRegisterData = {
    first_name: 'John123', // digits not allowed
    last_name: 'Doe',
    email: 'john@example.invalid', // invalid domain
    password: 'short' // too short, no digits
  };

  const regFailRes = await fetch(`${AUTH_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(badRegisterData)
  });
  const regFailJson = await regFailRes.json();
  console.log('Bad register response (expected 400 with validations):', JSON.stringify(regFailJson, null, 2));

  // 2. Register a valid user
  console.log('\nRegistering a valid customer...');
  const customerEmail = `customer_${Date.now()}@jomoro.com`;
  const goodRegisterData = {
    first_name: 'Customer',
    last_name: 'One',
    email: customerEmail,
    password: 'customer123'
  };

  const regOkRes = await fetch(`${AUTH_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(goodRegisterData)
  });
  const regOkJson = await regOkRes.json();
  console.log('Good register response:', JSON.stringify(regOkJson, null, 2));

  // 3. Login as Admin
  console.log('\nLogging in as Admin...');
  const adminLoginRes = await fetch(`${AUTH_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@jomoro.com', password: 'admin12345' })
  });
  const adminLoginJson = await adminLoginRes.json();
  const adminToken = adminLoginJson.token;
  console.log('Admin login response:', adminToken ? 'Token received' : adminLoginJson);

  // 4. Login as Customer
  console.log('\nLogging in as Customer...');
  const customerLoginRes = await fetch(`${AUTH_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: customerEmail, password: 'customer123' })
  });
  const customerLoginJson = await customerLoginRes.json();

  const customerToken = customerLoginJson.token;
  console.log('Customer login response:', customerToken ? 'Token received' : customerLoginJson);

  if (!customerToken || !adminToken) {
    console.error('Tokens are missing, aborting rest of tests.');
    return;
  }

  // 5. Profile Check
  console.log('\nFetching customer profile from transaction service...');
  const profileRes = await fetch(`${TRANSACTION_URL}/profiles`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${customerToken}` }
  });
  const profileJson = await profileRes.json();
  console.log('Profile response:', JSON.stringify(profileJson, null, 2));

  // 6. View Catalog
  console.log('\nFetching products (catalog) from product service...');
  const productsRes = await fetch(`${PRODUCT_URL}/products`);
  const productsJson = await productsRes.json();
  console.log(`Products fetched: ${productsJson.length} products`);

  // 7. Admin CRUD
  console.log('\nAdmin creating a new product...');
  const newProductData = {
    name: 'Standard Laptop Stand Extra', // at least 3 words
    description: 'Ergonomic aluminum laptop stand with adjustable height levels', // at least 20 chars
    price: 150000,
    stock: 50,
    image_url: 'https://example.com/stand.jpg',
    category_id: 1
  };
  const createProdRes = await fetch(`${PRODUCT_URL}/admin/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify(newProductData)
  });
  const createProdJson = await createProdRes.json();
  console.log('Create product response:', JSON.stringify(createProdJson, null, 2));

  // Let's get the products again to find the ID of the new product
  const products2Res = await fetch(`${PRODUCT_URL}/products`);
  const products2Json = await products2Res.json();
  const createdProd = products2Json.find(p => p.name === newProductData.name);
  console.log('Created product details in catalog:', createdProd);

  if (!createdProd) {
    console.error('Created product not found in catalog, aborting cart tests.');
    return;
  }

  // 8. Add Item to Cart
  console.log('\nCustomer adding the new product to cart...');
  const addToCartRes = await fetch(`${TRANSACTION_URL}/cart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${customerToken}`
    },
    body: JSON.stringify({
      product_id: createdProd.id,
      quantity: 2
    })
  });
  const addToCartJson = await addToCartRes.json();
  console.log('Add to cart response:', JSON.stringify(addToCartJson, null, 2));

  // 9. Retrieve Cart
  console.log('\nCustomer retrieving cart...');
  const getCartRes = await fetch(`${TRANSACTION_URL}/cart`, {
    headers: { 'Authorization': `Bearer ${customerToken}` }
  });
  const getCartJson = await getCartRes.json();
  console.log('Get cart response:', JSON.stringify(getCartJson, null, 2));

  // 10. Checkout Process
  console.log('\nCustomer checking out...');
  const checkoutRes = await fetch(`${TRANSACTION_URL}/orders`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${customerToken}` }
  });
  const checkoutJson = await checkoutRes.json();
  console.log('Checkout response:', JSON.stringify(checkoutJson, null, 2));

  // 11. Verify Stock was reduced
  console.log('\nVerifying product stock was reduced in product service...');
  const checkProdRes = await fetch(`${PRODUCT_URL}/products/${createdProd.id}`);
  const checkProdJson = await checkProdRes.json();
  console.log(`Product stock before: ${createdProd.stock}, stock after checkout: ${checkProdJson.stock}`);

  // 12. Check order history
  console.log('\nCustomer checking order history...');
  const ordersRes = await fetch(`${TRANSACTION_URL}/orders`, {
    headers: { 'Authorization': `Bearer ${customerToken}` }
  });
  const ordersJson = await ordersRes.json();
  console.log('Orders history response:', JSON.stringify(ordersJson, null, 2));

  // 13. Fetch Order Details
  if (ordersJson && ordersJson.length > 0) {
    const orderId = ordersJson[0].id;
    console.log(`\nFetching order details for order ID ${orderId}...`);
    const orderDetailRes = await fetch(`${TRANSACTION_URL}/orders/${orderId}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    const orderDetailJson = await orderDetailRes.json();
    console.log('Order detail response:', JSON.stringify(orderDetailJson, null, 2));
  }

  console.log('\n--- FLOW TESTS COMPLETED ---');
}

runTests().catch(console.error);
