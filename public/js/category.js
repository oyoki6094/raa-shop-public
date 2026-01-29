const API_URL = 'http://localhost:3000/api';
let PHONE = '+237659930784';

// Récupérer paramètres URL
const urlParams = new URLSearchParams(window.location.search);
const categoryId = urlParams.get('id');
const categoryName = urlParams.get('name');

// Charger les produits au démarrage
window.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('categoryTitle').textContent = decodeURIComponent(categoryName);
  await loadSettings();
  await loadProducts();
});

// Charger paramètres
async function loadSettings() {
  try {
    const res = await fetch(`${API_URL}/settings`);
    const settings = await res.json();
    PHONE = settings.phone || '+237659930784';
    
    document.getElementById('phoneLink').href = `tel:${PHONE}`;
    document.getElementById('phoneLink').textContent = PHONE;
    document.getElementById('whatsappLink').href = `https://wa.me/${PHONE.replace(/[^0-9]/g, '')}`;
    document.getElementById('whatsappLink').textContent = PHONE;
  } catch (err) {
    console.error('Erreur chargement paramètres:', err);
  }
}

// Charger les produits
async function loadProducts() {
  try {
    const res = await fetch(`${API_URL}/products/${categoryId}`);
    const products = await res.json();
    
    const grid = document.getElementById('productsGrid');
    const loading = document.getElementById('loading');
    
    loading.style.display = 'none';
    
    if (products.length === 0) {
      grid.innerHTML = '<p class="empty-state">Aucun produit dans cette catégorie</p>';
      return;
    }
    
    products.forEach(product => {
      const card = createProductCard(product);
      grid.appendChild(card);
    });
  } catch (err) {
    console.error('Erreur:', err);
    document.getElementById('loading').textContent = 'Erreur de chargement';
  }
}

// Créer carte produit
function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  
  const stockStatus = product.stock === 0 ? 'out' : product.stock < 5 ? 'low' : 'ok';
  const stockText = stockStatus === 'out' ? '🚫 Épuisé' : stockStatus === 'low' ? '⚠️ Stock faible' : '✅ En stock';
  
  let priceHTML = `<div class="product-price">${product.price} FCFA</div>`;
  if (product.promo) {
    const discountedPrice = product.price - (product.price * product.promo / 100);
    priceHTML = `
      <div class="product-price with-promo">
        ${Math.round(discountedPrice)} FCFA
        <span class="original-price">${product.price} FCFA</span>
      </div>
    `;
  }
  
  card.innerHTML = `
    <div class="product-image">
      <img src="${API_URL.replace('/api', '')}${product.image}" alt="${product.name}">
      ${product.promo ? `<span class="promo-badge">🔥 -${product.promo}%</span>` : ''}
      <span class="stock-badge ${stockStatus}">${stockText}</span>
    </div>
    <div class="product-info">
      <h3>${product.name}</h3>
      ${priceHTML}
      ${product.views ? `<div class="product-rating">👁️ ${product.views} vues</div>` : ''}
    </div>
    <div class="product-actions">
      <button class="btn-action btn-call" onclick="callShop('${product.name}', '${product.price}', '${product.image}')">
        📞 Appeler
      </button>
      <button class="btn-action btn-whatsapp" onclick="contactWhatsApp('${product.name}', '${product.price}', '${product.image}')">
        💬 WhatsApp
      </button>
    </div>
  `;
  
  return card;
}

// Appeler
function callShop(name, price, image) {
  window.location.href = `tel:${PHONE}`;
}

// WhatsApp
function contactWhatsApp(name, price, image) {
  const imageUrl = window.location.origin + image;
  const message = `Bonjour, ce produit m'intéresse :\n\n📦 ${name}\n💰 ${price} FCFA\n\n🖼️ Photo du produit :\n${imageUrl}\n\nMerci !`;
  const whatsappUrl = `https://wa.me/${PHONE.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
}

// Retour
function goBack() {
  window.history.back();
}

// Recherche
document.getElementById('searchProducts').addEventListener('input', (e) => {
  const search = e.target.value.toLowerCase();
  const cards = document.querySelectorAll('.product-card');
  
  cards.forEach(card => {
    const name = card.querySelector('h3').textContent.toLowerCase();
    card.style.display = name.includes(search) ? 'block' : 'none';
  });
});