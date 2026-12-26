const marketplaceData = {
      categories: [
  {
    "name": "Neural Interfaces",
    "products": [
      { "name": "Cortex Streamer v9.4", "price": 4500 },
      { "name": "Dreamweaver Implant", "price": 7800 },
      { "name": "Memory Palace SSD", "price": 12000 },
      { "name": "Pain Editor 3000", "price": 9500 },
      { "name": "Synaptic Accelerator", "price": 6800 },
      { "name": "Empathy Filter", "price": 5500 },
      { "name": "Oblivion Switch", "price": 15000 },
      { "name": "NeuroSync Transmitter", "price": 8900 },
      { "name": "MindMesh Network Hub", "price": 11000 }
    ]
  },
  {
    "name": "Biohacking",
    "products": [
      { "name": "Chimeric DNA Cocktail", "price": 25000 },
      { "name": "Hemoglobin Optimizer", "price": 4200 },
      { "name": "Telomere Rewinder", "price": 35000 },
      { "name": "Metabolic Forge", "price": 8800 },
      { "name": "Dermal Armor Graft", "price": 6700 },
      { "name": "Ocular Nightshade", "price": 5300 },
      { "name": "Adrenaline Symphony", "price": 4900 },
      { "name": "BioLume Skin Mod", "price": 7200 },
      { "name": "RegenX Cellular Patch", "price": 9500 }
    ]
  },
  {
    "name": "Quantum Tools",
    "products": [
      { "name": "Entanglement Comms", "price": 45000 },
      { "name": "Probability Lens", "price": 32000 },
      { "name": "Waveform Collapser", "price": 28000 },
      { "name": "Superposition Cloak", "price": 55000 },
      { "name": "Temporal Glimpse", "price": 95000 },
      { "name": "Quantum Lockpick", "price": 18000 },
      { "name": "Schrodinger Case", "price": 12000 },
      { "name": "Quantum Entangler", "price": 60000 },
      { "name": "Chrono Stabilizer", "price": 40000 }
    ]
  },
  {
    "name": "Synthetic Reality",
    "products": [
      { "name": "VR Overlay Contacts", "price": 3500 },
      { "name": "Haptic Ghost Suit", "price": 8200 },
      { "name": "Reality Fracture", "price": 15000 },
      { "name": "Simulation Detector", "price": 23000 },
      { "name": "Digital Afterlife", "price": 45000 },
      { "name": "Personality Fork", "price": 17000 },
      { "name": "Perception Filters", "price": 6800 },
      { "name": "Simulacra Engine", "price": 30000 },
      { "name": "Virtual Soul Anchor", "price": 50000 }
    ]
  },
  {
    "name": "Black Protocols",
    "products": [
      { "name": "AI Assassin Contract", "price": 75000 },
      { "name": "Corporate Memory Wipe", "price": 45000 },
      { "name": "Stock Market Virus", "price": 120000 },
      { "name": "Celebrity Skin Mask", "price": 25000 },
      { "name": "Police Backdoor", "price": 95000 },
      { "name": "Bankruptcy Nanobots", "price": 65000 },
      { "name": "Voting System Key", "price": 150000 },
      { "name": "Data Phantom", "price": 80000 },
      { "name": "Ghost Protocol Suite", "price": 100000 }
    ]
  },
  {
    "name": "Weaponry",
    "products": [
      { "name": "Shadow Blaster X9", "price": 1200 },
      { "name": "Vortex Rifle Mk II", "price": 3000 },
      { "name": "Plasma Longshot 5000", "price": 5000 },
      { "name": "Nano-Edge Katana", "price": 4500 },
      { "name": "Gravity Hammer", "price": 7500 },
      { "name": "Sonic Disruptor", "price": 6000 }
    ]
  },
  {
    "name": "Ammo",
    "products": [
      { "name": "Neon Core Ammo (50 Units)", "price": 200 },
      { "name": "Photon Cartridge (100 Rounds)", "price": 500 },
      { "name": "Plasma Cells (20 Units)", "price": 800 },
      { "name": "Cryo Bullets (30 Rounds)", "price": 400 },
      { "name": "EMP Charges (10 Units)", "price": 1200 }
    ]
  },
  {
    "name": "Exotic Medicine",
    "products": [
      { "name": "BetterDream pills", "price": 5000 },
      { "name": "Anti-Headache pills", "price": 1900 },
      { "name": "Dandelion Essence", "price": 2590 },
      { "name": "NanoHeal Syringe", "price": 3500 },
      { "name": "MindMend Elixir", "price": 4200 },
      { "name": "Painless Regeneration Kit", "price": 6000 }
    ]
  },
  {
    "name": "Cybernetic Enhancements",
    "products": [
      { "name": "Neural Interface", "price": 5000 },
      { "name": "ExoSkeleton Armor", "price": 12000 },
      { "name": "Optical Enhancer", "price": 8000 },
      { "name": "NanoMuscle Fibers", "price": 9500 },
      { "name": "Synaptic Reflex Booster", "price": 7000 },
      { "name": "Dermal Subroutines", "price": 6500 }
    ]
  }
]
        
      
    };

    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    function renderMarketplace() {
      const container = document.getElementById('marketplace');
      container.innerHTML = marketplaceData.categories.map(category => `
        <div class="category">
          <h2>${category.name}</h2>
          ${category.products.map(product => `
            <div class="item">
              <div>
                <strong>${product.name}</strong>
              </div>
              <div>
                ${product.price} BTC
                <button onclick="addToCart('${product.name}', ${product.price})">Add to Cart</button>
              </div>
            </div>
          `).join('')}
        </div>
      `).join('');
    }

    function addToCart(name, price) {
      cart.push({ name, price });
      localStorage.setItem('cart', JSON.stringify(cart));
      showNotification(`Added: ${name}`);
      updateCartDisplay();
    }

    function updateCartDisplay() {
      const cartList = document.getElementById('cart-list');
      cartList.innerHTML = cart.map((item, index) => `
        <li>
          ${item.name} - ${item.price} BTC
          <button class="remove-btn" onclick="removeCartItem(${index})">Remove</button>
        </li>
      `).join('');
      
      document.getElementById('total').textContent = `Total: ${cart.reduce((sum, item) => sum + item.price, 0)} BTC`;
    }

    function removeCartItem(index) {
      cart.splice(index, 1);
      localStorage.setItem('cart', JSON.stringify(cart));
      updateCartDisplay();
    }

    function filterItems() {
      const searchTerm = document.getElementById('search').value.toLowerCase();
      document.querySelectorAll('.item').forEach(item => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(searchTerm) ? 'flex' : 'none';
      });
    }

    function showNotification(message) {
      const notification = document.createElement('div');
      notification.className = 'notification';
      notification.textContent = message;
      document.body.appendChild(notification);
      setTimeout(() => notification.remove(), 2000);
    }

    function showCheckoutModal() {
      const modal = document.getElementById('checkoutModal');
      modal.style.display = 'block';
      document.getElementById('checkoutSummary').textContent = `Purchasing ${cart.length} items for ${cart.reduce((sum, i) => sum + i.price, 0)} BTC`;
    }

    function closeModal() {
      document.getElementById('checkoutModal').style.display = 'none';
    }

    function finalizeTransaction() {
      localStorage.removeItem('cart');
      cart = [];
      updateCartDisplay();
      closeModal();
      showNotification('Transaction complete.');
    }

    renderMarketplace();
    updateCartDisplay();
