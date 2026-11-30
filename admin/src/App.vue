<script setup>
import { computed, onMounted, reactive, ref } from 'vue';

const apiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const adminKey = ref('');
const loginKey = ref('');
const isLoggedIn = ref(false);
const products = ref([]);
const orders = ref([]);
const loading = ref(false);
const error = ref('');
const notice = ref('');
const activeTab = ref('products');
const editingId = ref('');
const saving = ref(false);
const form = reactive({ name: '', price: '', image: '', description: '', category: 'Lifestyle', sizes: '36, 37, 38, 39, 40, 41, 42' });
const totalRevenue = computed(() => orders.value.reduce((sum, order) => sum + Number(order.totalPrice || 0), 0));

async function request(path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(adminKey.value ? { 'x-admin-key': adminKey.value } : {}), ...options.headers }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

async function loadData() {
  loading.value = true;
  error.value = '';
  try {
    const [productData, orderData] = await Promise.all([request('/api/products'), request('/api/orders')]);
    products.value = productData;
    orders.value = orderData;
  } catch (err) {
    error.value = `${err.message} Check that the API is running and VITE_API_URL is correct.`;
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  Object.assign(form, { name: '', price: '', image: '', description: '', category: 'Lifestyle', sizes: '36, 37, 38, 39, 40, 41, 42' });
  editingId.value = '';
}

function editProduct(product) {
  editingId.value = product._id;
  Object.assign(form, {
    name: product.name,
    price: product.price,
    image: product.image || '',
    description: product.description || '',
    category: product.category || 'Lifestyle',
    sizes: (product.sizes || []).join(', ')
  });
  activeTab.value = 'products';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function saveProduct() {
  saving.value = true;
  error.value = '';
  try {
    const payload = { ...form, price: Number(form.price), sizes: form.sizes.split(',').map(size => size.trim()).filter(Boolean) };
    await request(editingId.value ? `/api/products/${editingId.value}` : '/api/products', {
      method: editingId.value ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    });
    notice.value = editingId.value ? 'Product changes saved.' : 'Product added to your catalog.';
    resetForm();
    await loadData();
    window.setTimeout(() => { notice.value = ''; }, 3000);
  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
  }
}

async function deleteProduct(product) {
  if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return;
  error.value = '';
  try {
    await request(`/api/products/${product._id}`, { method: 'DELETE' });
    products.value = products.value.filter(item => item._id !== product._id);
    if (editingId.value === product._id) resetForm();
    notice.value = 'Product deleted.';
    window.setTimeout(() => { notice.value = ''; }, 3000);
  } catch (err) {
    error.value = err.message;
  }
}

function money(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
}

function dateLabel(value) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

async function login() {
  adminKey.value = loginKey.value;
  try { await request('/api/admin/check'); isLoggedIn.value = true; await loadData(); }
  catch (err) { adminKey.value = ''; isLoggedIn.value = false; error.value = 'Invalid admin key. Please try again.'; }
}

function logout() { adminKey.value = ''; loginKey.value = ''; isLoggedIn.value = false; products.value = []; orders.value = []; }

onMounted(() => {});
</script>

<template>
  <div v-if="!isLoggedIn" class="login-shell"><form class="login-card" @submit.prevent="login"><span class="brand-mark">SS</span><p class="eyebrow">SETHA SHOES · ADMIN</p><h1>Welcome back</h1><p class="subtitle">Enter your admin key to manage products and orders.</p><label>Admin key<input v-model="loginKey" type="password" required autocomplete="current-password" placeholder="Enter admin key" /></label><p v-if="error" class="alert">{{ error }}</p><button class="primary-button" type="submit">Open dashboard ↗</button><a href="/">← Back to store</a></form></div>
  <div v-else class="admin-shell">
    <aside class="sidebar">
      <a class="brand" href="#"><span class="brand-mark">SS</span><span>SETHA SHOES<small>STORE ADMIN</small></span></a>
      <p class="nav-caption">WORKSPACE</p>
      <button class="nav-item" :class="{ selected: activeTab === 'products' }" @click="activeTab = 'products'"><span>▦</span> Products <b>{{ products.length }}</b></button>
      <button class="nav-item" :class="{ selected: activeTab === 'orders' }" @click="activeTab = 'orders'"><span>↗</span> Orders <b>{{ orders.length }}</b></button>
      <div class="sidebar-bottom"><button class="text-button" type="button" @click="logout">Log out</button><br /><span class="status-dot"></span> Store is connected <small>API · {{ apiUrl }}</small></div>
    </aside>

    <main class="main-panel">
      <header class="topbar"><div><span class="breadcrumb">Workspace /</span> {{ activeTab === 'products' ? 'Products' : 'Orders' }}</div><a class="store-link" href="/" target="_blank" rel="noreferrer">View store ↗</a></header>
      <div class="content">
        <div v-if="error" class="alert" role="alert">{{ error }}</div>
        <div v-if="notice" class="notice" role="status">{{ notice }}</div>

        <template v-if="activeTab === 'products'">
          <div class="page-title"><div><p class="eyebrow">YOUR CATALOG</p><h1>Products</h1><p class="subtitle">Manage the shoes in your store.</p></div><span class="count-pill">{{ products.length }} items</span></div>
          <section class="form-card">
            <div class="card-heading"><div><h2>{{ editingId ? 'Edit product' : 'Add a product' }}</h2><p>{{ editingId ? 'Update the details below.' : 'Add a new shoe to your store.' }}</p></div><button v-if="editingId" class="text-button" type="button" @click="resetForm">Cancel edit</button></div>
            <form class="product-form" @submit.prevent="saveProduct">
              <label>Product name<input v-model.trim="form.name" required maxlength="120" placeholder="e.g. Classic Runner Sneakers" /></label>
              <label>Price (USD)<input v-model="form.price" type="number" min="0" step="0.01" required placeholder="28.00" /></label>
              <label>Category<input v-model.trim="form.category" required maxlength="60" placeholder="Running / Lifestyle / Sports" /></label>
              <label>Available sizes<input v-model.trim="form.sizes" placeholder="36, 37, 38, 39, 40" /></label>
              <label class="full-field">Image URL <span class="optional">optional</span><input v-model.trim="form.image" type="url" placeholder="https://example.com/image.jpg" /></label>
              <label class="full-field">Description <span class="optional">optional</span><textarea v-model.trim="form.description" maxlength="2000" rows="2" placeholder="What makes this piece special?"></textarea></label>
              <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">{{ saving ? 'Saving…' : editingId ? 'Save changes' : 'Add product' }} <span>↗</span></button></div>
            </form>
          </section>
          <section class="list-section">
            <div class="list-heading"><h2>All products <span>{{ products.length }}</span></h2><button class="refresh-button" type="button" @click="loadData" :disabled="loading">{{ loading ? 'Refreshing…' : '↻ Refresh' }}</button></div>
            <div v-if="loading && !products.length" class="empty-state">Loading your catalog…</div>
            <div v-else-if="!products.length" class="empty-state">No products yet. Add one above to get started.</div>
            <div v-else class="table-wrap">
              <table><thead><tr><th>PRODUCT</th><th>PRICE</th><th>CATEGORY</th><th>DESCRIPTION</th><th class="actions-heading">ACTIONS</th></tr></thead>
                <tbody><tr v-for="product in products" :key="product._id">
                  <td><div class="product-cell"><img v-if="product.image" :src="product.image" :alt="product.name" /><div v-else class="no-image">SS</div><strong>{{ product.name }}</strong></div></td>
                  <td class="price-cell">{{ money(product.price) }}</td><td>{{ product.category || 'Lifestyle' }}</td><td class="description-cell">{{ product.description || '—' }}</td>
                  <td><div class="row-actions"><button type="button" @click="editProduct(product)">Edit</button><button type="button" class="delete-action" @click="deleteProduct(product)">Delete</button></div></td>
                </tr></tbody>
              </table>
            </div>
          </section>
        </template>

        <template v-else>
          <div class="page-title"><div><p class="eyebrow">THE LATEST</p><h1>Orders</h1><p class="subtitle">A little look at what your customers love.</p></div><span class="count-pill">{{ orders.length }} orders</span></div>
          <div class="stats-row"><article class="stat-card"><span>TOTAL ORDERS</span><strong>{{ orders.length }}</strong></article><article class="stat-card"><span>ORDER VALUE</span><strong>{{ money(totalRevenue) }}</strong></article><article class="stat-card"><span>AVERAGE ORDER</span><strong>{{ money(orders.length ? totalRevenue / orders.length : 0) }}</strong></article></div>
          <section class="list-section order-section">
            <div class="list-heading"><h2>Incoming orders <span>{{ orders.length }}</span></h2><button class="refresh-button" type="button" @click="loadData" :disabled="loading">{{ loading ? 'Refreshing…' : '↻ Refresh' }}</button></div>
            <div v-if="loading && !orders.length" class="empty-state">Checking for orders…</div>
            <div v-else-if="!orders.length" class="empty-state">No orders just yet. They’ll show up here when they arrive.</div>
            <div v-else class="order-list">
              <article v-for="order in orders" :key="order._id" class="order-card">
                <header class="order-header"><div><span class="order-number">ORDER #{{ order._id.slice(-6).toUpperCase() }}</span><span class="order-date">{{ dateLabel(order.createdAt) }}</span></div><strong>{{ money(order.totalPrice) }}</strong></header>
                <div class="order-customer"><strong>{{ order.customerName }}</strong><span>{{ order.phone }}</span><span>{{ order.address }}</span></div>
                <div class="order-items"><div v-for="item in order.items" :key="item.productId" class="order-item"><span>{{ item.name }} <b>× {{ item.quantity }}</b></span><strong>{{ money(item.price * item.quantity) }}</strong></div></div>
              </article>
            </div>
          </section>
        </template>
      </div>
    </main>
    <div v-if="notice" class="toast">{{ notice }}</div>
  </div>
</template>
