<script setup>
import { computed, onMounted, reactive, ref } from 'vue';

const apiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const products = ref([]);
const cart = ref([]);
const loading = ref(true);
const error = ref('');
const notice = ref('');
const submitting = ref(false);
const customer = reactive({ customerName: '', phone: '', address: '' });

const cartCount = computed(() => cart.value.reduce((sum, item) => sum + item.quantity, 0));
const total = computed(() => cart.value.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0));

async function request(path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

async function loadProducts() {
  loading.value = true;
  error.value = '';
  try {
    products.value = await request('/api/products');
  } catch (err) {
    error.value = `${err.message} Check that the API is running and VITE_API_URL is correct.`;
  } finally {
    loading.value = false;
  }
}

function addToCart(product) {
  const existing = cart.value.find(item => item._id === product._id);
  if (existing) existing.quantity += 1;
  else cart.value.push({ ...product, quantity: 1 });
  notice.value = `${product.name} added to your bag`;
  window.setTimeout(() => { notice.value = ''; }, 2200);
}

function changeQuantity(item, amount) {
  item.quantity += amount;
  if (item.quantity <= 0) cart.value = cart.value.filter(entry => entry._id !== item._id);
}

async function submitOrder() {
  submitting.value = true;
  error.value = '';
  try {
    await request('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        ...customer,
        items: cart.value.map(item => ({ productId: item._id, quantity: item.quantity }))
      })
    });
    cart.value = [];
    Object.assign(customer, { customerName: '', phone: '', address: '' });
    notice.value = 'Order placed — thank you for shopping with us!';
    window.setTimeout(() => { notice.value = ''; }, 4500);
  } catch (err) {
    error.value = err.message;
  } finally {
    submitting.value = false;
  }
}

function money(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
}

onMounted(loadProducts);
</script>

<template>
  <div class="page-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Setha Shoes home"><span class="brand-mark">SS</span> SETHA SHOES</a>
      <nav><a href="#collection">Shop</a><a href="#story">Our story</a></nav>
      <a class="bag-link" href="#bag">Your bag <span>{{ cartCount }}</span></a>
    </header>

    <main>
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">STEP INTO YOUR STYLE</p>
          <h1>Find your fit.<br /><em>Own your stride.</em></h1>
          <p class="hero-text">Discover everyday sneakers, running shoes, and streetwear essentials. Find the right pair for every step.</p>
          <a class="button button-dark" href="#collection">Explore the collection <span>↘</span></a>
        </div>
        <div class="hero-image" role="img" aria-label="Featured sneaker collection">
          <div class="image-note"><span>01 / 04</span><span>THE SHOE COLLECTION</span></div>
          <div class="hero-stamp">MOVE<br />WITH<br />YOUR<br />STYLE</div>
        </div>
        <div class="hero-foot"><span>MADE FOR EVERY STEP</span><span>SETHA SHOES — ONLINE STORE</span></div>
      </section>

      <section id="collection" class="collection section-wrap">
        <div class="section-heading">
          <div><p class="eyebrow">FRESH PICKS</p><h2>Shoes for <em>every move.</em></h2></div>
          <p>Explore shoes selected for comfort, style, and everyday life.</p>
        </div>
        <p v-if="error" class="alert">{{ error }}</p>
        <div v-if="loading" class="empty-state">Gathering the good things…</div>
        <div v-else-if="products.length" class="product-grid">
          <article v-for="(product, index) in products" :key="product._id" class="product-card">
            <div class="product-image" :class="`tone-${index % 4}`">
              <img v-if="product.image" :src="product.image" :alt="product.name" loading="lazy" />
              <div v-else class="product-placeholder"><span>SETHA</span></div>
              <span class="product-number">0{{ index + 1 }}</span>
              <button class="quick-add" type="button" @click="addToCart(product)" :aria-label="`Add ${product.name} to bag`">+</button>
            </div>
            <div class="product-info"><div><h3>{{ product.name }}</h3><p>{{ product.category || 'Lifestyle' }} · {{ product.description || 'Made for comfort and everyday style.' }}<span v-if="product.sizes?.length"> · Sizes {{ product.sizes.join(', ') }}</span></p></div><strong>{{ money(product.price) }}</strong></div>
          </article>
        </div>
        <div v-else-if="!error" class="empty-state">Your next favorite thing is on its way. Check back soon.</div>
      </section>

      <section id="story" class="story-band">
        <p class="eyebrow">WALK YOUR WAY</p>
        <h2>Every step tells a story.<br /><em>Make yours count.</em></h2>
        <p>At Setha Shoes, we believe the right shoes help you move with confidence. Explore your style and find a pair for your next adventure.</p>
      </section>

      <section id="bag" class="checkout section-wrap">
        <div class="checkout-title"><p class="eyebrow">READY WHEN YOU ARE</p><h2>Your <em>bag.</em></h2></div>
        <div class="checkout-content">
          <div class="cart-panel">
            <div v-if="!cart.length" class="cart-empty">Your bag is taking a breather.<br /><a href="#collection">Find something you love ↗</a></div>
            <div v-for="item in cart" :key="item._id" class="cart-item">
              <div class="cart-thumb"><img v-if="item.image" :src="item.image" :alt="item.name" /><span v-else>SS</span></div>
              <div class="cart-detail"><strong>{{ item.name }}</strong><span>{{ money(item.price) }}</span><div class="quantity"><button type="button" @click="changeQuantity(item, -1)" aria-label="Decrease quantity">−</button><span>{{ item.quantity }}</span><button type="button" @click="changeQuantity(item, 1)" aria-label="Increase quantity">+</button></div></div>
              <strong class="line-total">{{ money(item.price * item.quantity) }}</strong>
            </div>
            <div v-if="cart.length" class="cart-total"><span>Subtotal</span><strong>{{ money(total) }}</strong></div>
          </div>
          <form class="order-form" @submit.prevent="submitOrder">
            <h3>Where should we deliver your shoes?</h3>
            <label>Customer name<input v-model="customer.customerName" required maxlength="120" autocomplete="name" placeholder="Alex Morgan" /></label>
            <label>Phone number<input v-model="customer.phone" required maxlength="40" autocomplete="tel" placeholder="+1 (555) 000-0000" /></label>
            <label>Delivery address<textarea v-model="customer.address" required maxlength="500" autocomplete="street-address" rows="3" placeholder="Street, city, postal code"></textarea></label>
            <p v-if="error" class="form-error">{{ error }}</p>
            <button class="button button-dark submit-button" type="submit" :disabled="!cart.length || submitting">{{ submitting ? 'Placing your order…' : `Confirm order · ${money(total)}` }} <span>↗</span></button>
            <p class="secure-note">A real person will take it from here. We’ll be in touch to confirm.</p>
          </form>
        </div>
      </section>
    </main>
    <footer><a class="brand" href="#"><span class="brand-mark">SS</span> SETHA SHOES</a><span>Find your fit. Own your stride.</span><span>© 2026 SETHA SHOES</span></footer>
    <div v-if="notice" class="toast" role="status">{{ notice }}</div>
  </div>
</template>
