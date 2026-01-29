const API_URL = 'http://localhost:3000/api';
let PHONE = '+237659930784';
let currentProduct = null;

// Récupérer ID produit
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

// Charger au démarrage
window.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  await loadProduct();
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

// Charger produit
async function loadProduct() {
  try {
    const res = await fetch(`${API_URL}/product/${productId}`);
    const product = await res.json();
    
    if (!product || !product.id) {
      document.getElementById('loading').textContent = 'Produit introuvable';
      return;
    }
    
    currentProduct = product;
    document.getElementById('loading').style.display = 'none';
    displayProduct(product);
  } catch (err) {
    console.error('Erreur:', err);
    document.getElementById('loading').textContent = 'Erreur de chargement';
  }
}

// Afficher produit
function displayProduct(product) {
  const container = document.getElementById('productDetail');
  
  const stockStatus = product.stock === 0 ? 'out' : product.stock < 5 ? 'low' : 'ok';
  const stockText = stockStatus === 'out' ? '🚫 Épuisé' : stockStatus === 'low' ? `⚠️ Plus que ${product.stock} en stock` : `✅ En stock (${product.stock} disponibles)`;
  
  let priceHTML = `<div class="current-price">${product.price} FCFA</div>`;
  let discountInfo = '';
  
  if (product.promo) {
    const discountedPrice = product.price - (product.price * product.promo / 100);
    const savings = product.price - discountedPrice;
    priceHTML = `
      <div class="current-price">${Math.round(discountedPrice)} FCFA
        <span class="original-price">${product.price} FCFA</span>
      </div>
    `;
    discountInfo = `<div class="discount-info">💰 Vous économisez ${Math.round(savings)} FCFA (-${product.promo}%)</div>`;
  }
  
  container.innerHTML = `
    <div class="product-container">
      <div class="product-image-section">
        <div class="product-main-image">
          <img src="${API_URL.replace('/api', '')}${product.image}" alt="${product.name}">
        </div>
        ${product.promo ? `<div class="promo-badge-large">🔥 -${product.promo}%</div>` : ''}
      </div>
      
      <div class="product-info-section">
        <h1>${product.name}</h1>
        
        <div class="stock-status ${stockStatus}">${stockText}</div>
        
        <div class="product-price-section">
          ${priceHTML}
          ${discountInfo}
        </div>
        
        <div class="product-stats">
          <div class="stat-item">
            <div class="icon">👁️</div>
            <div class="value">${product.views || 0}</div>
            <div class="label">Vues</div>
          </div>
          <div class="stat-item">
            <div class="icon">📦</div>
            <div class="value">${product.stock}</div>
            <div class="label">Stock</div>
          </div>
          <div class="stat-item">
            <div class="icon">⭐</div>
            <div class="value">4.8</div>
            <div class="label">Note</div>
          </div>
        </div>
        
        <div class="product-actions-large">
          <button class="btn-large btn-call-large" onclick="callShop()">
            📞 Appeler maintenant
          </button>
          <button class="btn-large btn-whatsapp-large" onclick="contactWhatsApp()">
            💬 Commander sur WhatsApp
          </button>
          <button class="btn-large btn-share" onclick="shareProduct()">
            📤 Partager ce produit
          </button>
        </div>
      </div>
    </div>
  `;
}

// Appeler
function callShop() {
  window.location.href = `tel:${PHONE}`;
}

// WhatsApp
function contactWhatsApp() {
  if (!currentProduct) return;
  
  const imageUrl = window.location.origin + currentProduct.image;
  const productUrl = window.location.href;
  const message = `Bonjour, ce produit m'intéresse :\n\n📦 ${currentProduct.name}\n💰 ${currentProduct.price} FCFA\n\n🖼️ Photo du produit :\n${imageUrl}\n\n🔗 Lien : ${productUrl}\n\nMerci !`;
  const whatsappUrl = `https://wa.me/${PHONE.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
}

// Partager
function shareProduct() {
  if (!currentProduct) return;
  
  if (navigator.share) {
    navigator.share({
      title: currentProduct.name,
      text: `Découvrez ${currentProduct.name} à ${currentProduct.price} FCFA sur RA.a shop`,
      url: window.location.href
    }).catch(err => console.log('Erreur partage:', err));
  } else {
    // Copier le lien
    navigator.clipboard.writeText(window.location.href);
    alert('✅ Lien copié dans le presse-papier !');
  }
}

// Retour
function goBack() {
  window.history.back();
}