const API_URL = 'http://localhost:3000/api';
const PHONE = '+237659930784';

// Modal
function openInfoModal() {
  document.getElementById('infoModal').style.display = 'block';
}

function closeInfoModal() {
  document.getElementById('infoModal').style.display = 'none';
}

// Fermer en cliquant en dehors
window.onclick = function(event) {
  const modal = document.getElementById('infoModal');
  if (event.target === modal) {
    closeInfoModal();
  }
}

// Charger au démarrage
window.addEventListener('DOMContentLoaded', async () => {
  await loadCategories();
  await fetch(`${API_URL}/stats/view`, { method: 'POST' });
});

// Charger catégories
async function loadCategories() {
  try {
    const res = await fetch(`${API_URL}/categories`);
    const categories = await res.json();
    
    const container = document.getElementById('categoriesContainer');
    const loading = document.getElementById('loading');
    
    loading.style.display = 'none';
    
    if (categories.length === 0) {
      container.innerHTML = '<p style="text-align:center;color:#999;padding:50px;">Aucune catégorie disponible</p>';
      return;
    }
    
    categories.forEach(category => {
      const section = createCategorySection(category);
      container.appendChild(section);
    });
  } catch (err) {
    console.error('Erreur:', err);
    document.getElementById('loading').textContent = 'Erreur de chargement. Assurez-vous que le serveur admin tourne sur http://localhost:3000';
  }
}

// Créer section catégorie
function createCategorySection(category) {
  const section = document.createElement('div');
  section.className = 'category-section';
  
  const header = document.createElement('div');
  header.className = 'category-header';
  header.innerHTML = `
    <h2>${category.name}</h2>
    <span class="product-count">${category.totalProducts} produits</span>
  `;
  
  const preview = document.createElement('div');
  preview.className = 'products-preview';
  
  const products = category.products.slice(0, 3);
  
  if (products.length === 0) {
    preview.innerHTML = '<p style="text-align:center;padding:20px;color:#999;grid-column:1/-1;">Aucun produit dans cette catégorie</p>';
  } else {
    products.forEach((product, index) => {
      const div = document.createElement('div');
      div.className = index === 0 && products.length === 1 ? 'product-preview large' : 'product-preview';
      
      const imgUrl = product.image.startsWith('http') 
        ? product.image 
        : `${API_URL.replace('/api', '')}${product.image}`;
      
      div.innerHTML = `<img src="${imgUrl}" alt="${product.name}" onerror="this.src='images/placeholder.jpg'">`;
      div.onclick = () => viewProduct(product.id);
      preview.appendChild(div);
    });
  }
  
  const btn = document.createElement('button');
  btn.className = 'btn-view-more';
  btn.textContent = `Voir plus (${category.totalProducts})`;
  btn.onclick = () => viewCategory(category.id, category.name);
  
  section.appendChild(header);
  section.appendChild(preview);
  if (category.totalProducts > 0) {
    section.appendChild(btn);
  }
  
  return section;
}

// Voir catégorie
function viewCategory(categoryId, categoryName) {
  window.location.href = `category.html?id=${categoryId}&name=${encodeURIComponent(categoryName)}`;
}

// Voir produit
function viewProduct(productId) {
  window.location.href = `product.html?id=${productId}`;
}

// Recherche globale
document.getElementById('globalSearch').addEventListener('input', (e) => {
  const search = e.target.value.toLowerCase();
  const sections = document.querySelectorAll('.category-section');
  
  sections.forEach(section => {
    const name = section.querySelector('h2').textContent.toLowerCase();
    section.style.display = name.includes(search) ? 'block' : 'none';
  });
});