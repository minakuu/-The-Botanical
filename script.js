const products = [
  ["L'Alchimiste Rose", "Signature scent", "$245.00", "ROSE", "Elegant tall glass perfume bottle with rose botanical elements on archival paper background, soft side lighting.png"],
  ["Night Jasmine 1894", "Extrait de parfum", "$185.00", "JASMINE", "Perfume bottle (4).png"],
  ["Antique Sandalwood", "Limited edition", "$210.00", "WOOD", "Perfume bottle (5).png"],
  ["Golden Amber 02", "Extrait de parfum", "$240.00", "AMBER", "Perfume bottle (6).png"],
  ["Amber & Wild Cedar", "The alchemist no. 1", "$240.00", "CEDAR", "Perfume bottle (7).png"],
  ["Mist over Moss", "The alchemist no. 9", "$310.00", "MOSS", "Perfume bottle (8).png"],
  ["Sandalwood Moon", "The alchemist no. 15", "$320.00", "MOON", "Perfume bottle (9).png"],
  ["Bitter Orange Blossom", "The alchemist no. 3", "$215.00", "ORANGE", "Luxury perfume bottle with golden liquid and dark cedar wood textures, dramatic high contrast lighting.png"]
];

const app = document.querySelector("#app");
const AUTH_KEY = "botanical_alchemist_user";
const CART_KEY = "botanical_alchemist_cart";
const FAVORITES_KEY = "botanical_alchemist_favorites";
const footerlessRoutes = new Set(["login", "register", "forgot", "search", "reorder"]);

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY));
  } catch {
    return null;
  }
}

function isAuthed() {
  return Boolean(getUser());
}

function setUser(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

function clearUser() {
  localStorage.removeItem(AUTH_KEY);
}

function productId(product) {
  return product[0].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function findProduct(id) {
  return products.find((product) => productId(product) === id);
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === id);

  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }

  saveCart(cart);
  updateCartBadge();
}

function changeCartQty(id, delta) {
  const cart = getCart()
    .map((entry) => entry.id === id ? { ...entry, qty: entry.qty + delta } : entry)
    .filter((entry) => entry.qty > 0);

  saveCart(cart);
  updateCartBadge();
}

function removeFromCart(id) {
  saveCart(getCart().filter((entry) => entry.id !== id));
  updateCartBadge();
}

function cartItems() {
  return getCart()
    .map((entry) => ({ ...entry, product: findProduct(entry.id) }))
    .filter((entry) => entry.product);
}

function priceNumber(price) {
  return Number(price.replace(/[^0-9.]/g, ""));
}

function cartTotals() {
  const subtotal = cartItems().reduce((sum, entry) => sum + priceNumber(entry.product[2]) * entry.qty, 0);
  const shipping = subtotal > 0 ? 12.5 : 0;

  return {
    subtotal,
    shipping,
    tax: 0,
    total: subtotal + shipping
  };
}

function money(value) {
  return `$${value.toFixed(2)}`;
}

function imgSrc(file) {
  return `./img/${file}`;
}

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
  } catch {
    return [];
  }
}

function toggleFavorite(id) {
  const favorites = getFavorites();
  const next = favorites.includes(id)
    ? favorites.filter((item) => item !== id)
    : [...favorites, id];

  localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
}

const productCard = (product, button = false) => {
  const [name, meta, price, label, image] = product;
  const id = productId(product);

  return `
  <article class="product-card" data-animate>
    <a href="#product" class="product-visual" aria-label="${name}">
      <span class="price-tag">${price.replace(".00", "")}</span>
      <img class="product-img" src="${imgSrc(image)}" alt="${name}" loading="lazy">
    </a>
    <p class="product-meta">${meta}</p>
    <h3 class="product-title">${name}</h3>
    <p class="price">${price}</p>
    ${button ? `<button class="btn" type="button" data-add-cart="${id}">Add to cart</button>` : ""}
  </article>
`;
}

function layout(title, body, eyebrow = "") {
  return `<section class="section spacious">${title ? pageHeader(title, eyebrow) : ""}${body}</section>`;
}

function pageHeader(title, eyebrow = "") {
  return `
    <div class="section-head center" data-animate>
      ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ""}
      <h1 class="page-title">${title}</h1>
    </div>
  `;
}

const routes = {
  home: () => `
    <section class="section hero">
      <div data-animate>
        <p class="eyebrow">Established 1894</p>
        <h1>The Soul of <em>Botanicals</em></h1>
        <p>Precise extractions. Rare flora. A scientific approach to the ephemeral art of fragrance. Discover scents that whisper of ancient gardens and alchemist laboratories.</p>
        <a href="#catalog" class="btn">Explore collection</a>
      </div>
      <div class="hero-art image-frame" data-animate><img src="${imgSrc("Left_ Hero Image with Engraving.png")}" alt="Botanical perfume engraving"></div>
    </section>

    <section class="section spacious">
      <div class="section-head center" data-animate>
        <h2><em>Fragrance Families</em></h2>
      </div>
      <div class="family-grid">
        ${[
          ["Floral", "Floral.png"],
          ["Woody", "Woody.png"],
          ["Oriental", "Oriental.png"]
        ].map(([item, image]) => `
          <article class="family-card" data-animate>
            <div class="family-art image-frame"><img src="${imgSrc(image)}" alt="${item} fragrance family"></div>
            <h3>${item}</h3>
          </article>
        `).join("")}
      </div>
    </section>

    <section class="feature-band">
      <div class="section feature-grid">
        ${[
          ["*", "Natural ingredients", "Sustainably harvested rare essences from the world's most remote gardens."],
          ["^", "Handcrafted", "Small batch production ensuring every bottle meets our archival standards."],
          ["o", "Global delivery", "Secured botanical transit to over eighty countries across the globe."]
        ].map(([icon, title, text]) => `
          <article class="feature" data-animate>
            <span class="feature-icon">${icon}</span>
            <p class="mini">${title}</p>
            <p>${text}</p>
          </article>
        `).join("")}
      </div>
    </section>

    <section class="section spacious">
      <div class="section-head" data-animate>
        <div>
          <p class="eyebrow">Selected works</p>
          <h2>Current Bestsellers</h2>
        </div>
        <a href="#catalog" class="text-link">View all</a>
      </div>
      <div class="bestseller-grid">${products.slice(0, 4).map(p => productCard(p)).join("")}</div>
    </section>

    <section class="newsletter spacious">
      <div class="section-narrow" data-animate>
        <p class="eyebrow">The correspondence</p>
        <h2>Join the Alchemy</h2>
        <p class="lead">Receive early access to limited harvests and botanical research updates.</p>
        <form class="subscribe-form">
          <input type="email" placeholder="Your email address" aria-label="Email">
          <button type="submit">Subscribe</button>
        </form>
      </div>
    </section>
  `,

  catalog: () => layout("The Fragrance Gallery", `
    <div class="catalog-layout">
      <aside class="filters" data-animate>
        <div class="filter-group">
          <p class="mini">Aroma families</p>
          ${["Woody & earthy", "Floral & verdant", "Citrus & bright", "Smoky resin"].map(x => `<label class="check"><input type="checkbox"> ${x}</label>`).join("")}
        </div>
        <div class="filter-group">
          <p class="mini">Intensity</p>
          ${["Ephemeral", "Signature", "Profound"].map(x => `<label class="check"><input type="checkbox"> ${x}</label>`).join("")}
        </div>
        <p class="mini">Price range</p>
        <input type="range" min="120" max="450" value="260">
      </aside>
      <div class="catalog-grid">${products.map(p => productCard(p, true)).join("")}</div>
    </div>
  `, "A curated collection of olfactory manuscripts."),

  product: () => `
    <section class="section spacious product-row">
      <div class="product-hero image-frame" data-animate><img src="${imgSrc(products[0][4])}" alt="L'Alchimiste Rose perfume bottle"></div>
      <div data-animate>
        <p class="eyebrow">Eau de parfum - Collection No. 04</p>
        <h1 class="page-title">L'Alchimiste Rose</h1>
        <p class="price">$245.00</p>
        <p class="lead">A dark, intoxicating interpretation of the Damask rose. Forged in the alchemist's furnace, this scent marries delicate petals with the smoldering depth of oud and black amber.</p>
        <div class="notes">
          ${[
            ["*", "Top notes", "Saffron, Bergamot, Pink Pepper"],
            ["+", "Heart notes", "Damask Rose, Turkish Rose, Patchouli"],
            ["^", "Base notes", "Agarwood (Oud), Amber, Guaiac Wood"]
          ].map(([icon, title, text]) => `
            <div class="note">
              <span class="note-icon">${icon}</span>
              <div><p class="mini">${title}</p><h3>${text}</h3></div>
            </div>
          `).join("")}
        </div>
        <div class="actions">
          <button class="btn" type="button" data-add-cart="${productId(products[0])}">Add to bag</button>
          <button class="ghost-btn" type="button" data-add-favorite="${productId(products[0])}">Add to wishlist</button>
        </div>
      </div>
    </section>
    <section class="reviews spacious">
      <div class="section">
        <div class="section-head" data-animate><h2>Client Reflections</h2><a class="text-link" href="#contact">Write a review</a></div>
        <div class="review-grid">
          ${["The most sophisticated rose I have ever worn.", "The oud is present but never overpowering.", "Beautifully packaged. The bottle is a work of art."].map(t => `<article class="review" data-animate><p>*****</p><p>"${t}"</p></article>`).join("")}
        </div>
      </div>
    </section>
    <section class="section spacious">
      <div class="section-head center" data-animate><h2>Complementary Alchemies</h2></div>
      <div class="related-grid">${products.slice(4, 8).map(p => productCard(p)).join("")}</div>
    </section>
  `,

  about: () => `
    <section class="section archive-hero spacious">
      <div data-animate>
        <p class="eyebrow">About the archive</p>
        <h1 class="page-title">The Archive of Living Scent</h1>
        <p class="lead">Since 1894, The Botanical Alchemist has treated perfume as a living manuscript: gathered from rare flora, translated through patient extraction, and preserved as a record of place, season and memory.</p>
      </div>
      <div class="archive-specimen image-frame" data-animate><img src="${imgSrc("Botanical Art.png")}" alt="Botanical illustration"></div>
    </section>

    <section class="section archive-grid spacious">
      <article data-animate>
        <p class="eyebrow">Philosophy</p>
        <h2>Fragrance as botanical evidence.</h2>
        <p>Every formula begins with a specimen rather than a mood board. We study the plant in context: the soil it prefers, the hour it blooms, the weather around harvest, and the way its oils change after extraction.</p>
      </article>
      <article data-animate>
        <p class="eyebrow">Method</p>
        <h2>Slow chemistry, small editions.</h2>
        <p>Our batches are deliberately limited. Tinctures rest in dark glass, absolutes are evaluated over weeks, and only the most stable compositions are released into the archive.</p>
      </article>
      <article data-animate>
        <p class="eyebrow">Material</p>
        <h2>Rare flora with a documented trail.</h2>
        <p>We work with growers, field botanists and independent distillers who can tell us where each harvest came from and how it was handled before it reached the laboratory.</p>
      </article>
    </section>

    <section class="feature-band">
      <div class="section process-grid">
        ${[
          ["01", "Field selection", "A botanical candidate is chosen for its rarity, volatility and emotional structure."],
          ["02", "Extraction", "Steam, enfleurage and tincture methods are selected according to the material."],
          ["03", "Composition", "The raw extract is paired with woods, resins, citrus, mineral and amber structures."],
          ["04", "Archiving", "Every accepted scent is bottled, numbered and added to the seasonal register."]
        ].map(([num, title, text]) => `
          <article class="process-card" data-animate>
            <span>${num}</span>
            <h3>${title}</h3>
            <p>${text}</p>
          </article>
        `).join("")}
      </div>
    </section>

    <section class="section spacious timeline">
      <div class="section-head" data-animate>
        <div>
          <p class="eyebrow">Laboratory chronology</p>
          <h2>From apothecary cabinet to living archive.</h2>
        </div>
      </div>
      ${[
        ["1894", "The first tincture ledgers are opened in a London apothecary room."],
        ["1927", "Night-blooming white flowers enter the collection after a summer field study."],
        ["1978", "The archive begins preserving discontinued batches for comparative research."],
        ["2024", "Seasonal releases are made available online for private members and collectors."]
      ].map(([year, text]) => `
        <div class="timeline-row" data-animate>
          <strong>${year}</strong>
          <p>${text}</p>
        </div>
      `).join("")}
    </section>
  `,

  journal: () => `
    <section class="section journal-hero spacious">
      <div data-animate>
        <p class="eyebrow">The journal - Field note no. 18</p>
        <h1 class="page-title">Night-Blooming Jasmine</h1>
        <p class="lead">A study of a flower that waits until evening to become fully itself: luminous, green-edged and quietly narcotic.</p>
      </div>
      <aside class="journal-card" data-animate>
        <p class="mini">Specimen</p>
        <h3>Jasminum sambac</h3>
        <p>Harvested after dusk. Evaluated across cool tincture, warm resin and mineral musks.</p>
      </aside>
    </section>

    <section class="section journal-layout">
      <aside class="article-meta" data-animate>
        <p class="mini">Published</p>
        <strong>14 January 2024</strong>
        <p class="mini">Reading time</p>
        <strong>8 minutes</strong>
        <p class="mini">Archive tags</p>
        <strong>Floral, nocturnal, white flowers</strong>
      </aside>

      <article class="article article-full" data-animate>
        <div class="wide-image image-frame"><img src="${imgSrc("Detailed botanical illustration.png")}" alt="Night blooming jasmine botanical study"></div>
        <p>Jasmine gathered after dusk carries a different architecture: green at the edges, luminous in the center, and almost mineral where the petals meet the air. The flower seems simple from a distance, but its extract is a crowded room of warm skin, tea, wax, leaf and night air.</p>
        <p>For our archive, jasmine is never treated as a simple floral note. It is a nocturnal structure. The first trial was too bright, almost decorative, so the laboratory cooled the top with bergamot peel and a trace of bitter petitgrain. The second trial was more accurate but too heavy, collapsing into honey. Only the third version found the necessary tension.</p>
        <blockquote>What matters is not the flower alone, but the hour at which the flower becomes legible.</blockquote>
        <p>The final accord uses jasmine absolute in a narrow column: enough to bloom, not enough to dominate. Below it sits damp cedar, pale incense and a small amber shadow. The result is not a garden in daylight; it is the threshold of a greenhouse after the lamps are turned off.</p>
        <h2>Extraction notes</h2>
        <p>Fresh petals lose their precision quickly, so the first maceration began within two hours of harvest. A cool tincture preserved the green edge, while a warmer resin trial captured the creamy center. The two were later recombined in unequal measure.</p>
        <h2>Wearing character</h2>
        <p>On skin, the scent opens with translucent petals and settles into a darker, quieter floral resin. Its best hours are not the first ten minutes, but the soft middle where the jasmine becomes less literal and more atmospheric.</p>
      </article>
    </section>

    <section class="section spacious">
      <div class="section-head" data-animate>
        <div>
          <p class="eyebrow">More from the journal</p>
          <h2>Related field notes</h2>
        </div>
      </div>
      <div class="journal-grid">
        ${[
          ["Rose 1894", "Heritage petals, powder, iron and archival paper."],
          ["Smoked Juniper", "A dry study of resin, winter air and charred green wood."],
          ["Ambergris Solstice", "Marine warmth and mineral light in a slow amber structure."]
        ].map(([title, text]) => `
          <article class="journal-tile" data-animate>
            <div class="tile-image image-frame"><img src="${imgSrc("Visual Column (Asymmetric Illustration).png")}" alt="${title} field note"></div>
            <p class="mini">Field note</p>
            <h3>${title}</h3>
            <p>${text}</p>
            <a class="text-link" href="#journal">Read note</a>
          </article>
        `).join("")}
      </div>
    </section>
  `,

  contact: () => formPage("Contact Us", "Send a note to the laboratory.", "Submit inquiry"),
  invite: () => formPage("Request an Invitation", "Private releases are opened seasonally.", "Request invitation"),
  login: () => loginPage(),
  register: () => registerPage(),
  forgot: () => forgotPage(),
  favorites: () => accountPage("Saved Alchemies", favoritesContent()),
  profile: () => accountPage("Profile Details", profileContent()),
  security: () => accountPage("Security Settings", `
    <div class="form-grid">
      ${["Current password", "New password", "Confirm password", "Recovery email"].map(x => `<label class="field"><span>${x}</span><input type="password"></label>`).join("")}
      <button class="btn" type="button">Update security</button>
    </div>
  `),
  orders: () => accountPage("My Orders", orderTable()),
  "order-details": () => accountPage("Order Details", `
    <div class="summary-box"><p class="eyebrow">Order #1894-27</p>${orderTable()}<a class="btn" href="#reorder">Reorder</a></div>
  `),

  cart: () => cartPage(),

  checkout: () => layout("Checkout", `
    <div class="checkout-grid">
      <form class="form-grid" data-animate>
        ${["Full name", "Electronic mail", "Street address", "City", "Country", "Payment method"].map(x => `<label class="field"><span>${x}</span><input></label>`).join("")}
      </form>
      ${summaryBox("Place order", "#orders")}
    </div>
  `),

  search: () => `
    <section class="section search-page">
      <div class="search-line" data-animate>
        <input value="Seek your essence..." aria-label="Search">
        <a href="#home" class="text-link">Close discovery x</a>
      </div>
      <div class="suggestions" data-animate>
        ${["Night Jasmine", "Smoked Juniper", "Rose 1894", "Ambergris Solstice"].map(x => `<a href="#catalog">${x}</a>`).join("")}
      </div>
    </section>
  `,

  reorder: () => `
    <section class="modal-screen section">
      <div class="modal-box" data-animate>
        <p class="eyebrow">Confirmation</p>
        <h1>Reorder this selection?</h1>
        <p class="lead">Your previous order will be copied to the cart for review.</p>
        <div class="actions"><a class="btn" href="#cart">Confirm reorder</a><a class="ghost-btn" href="#orders">Cancel</a></div>
      </div>
    </section>
  `
};

function formPage(title, copy, cta) {
  return `
    <section class="section spacious split-form">
      <div class="dark-plant image-frame" data-animate><img src="${imgSrc("Left_ Hero Image with Engraving.png")}" alt="Botanical engraving"></div>
      <form class="form-panel form-grid" data-animate>
        <h1>${title}</h1>
        <p class="lead">${copy}</p>
        ${["Full name", "Electronic mail", "Message"].map((x, i) => `
          <label class="field"><span>${x}</span>${i === 2 ? "<textarea rows='4'></textarea>" : "<input>"}</label>
        `).join("")}
        <button class="btn" type="submit">${cta}</button>
      </form>
    </section>
  `;
}

function loginPage(message = "") {
  if (isAuthed()) {
    return accountPage("Profile Details", profileContent());
  }

  return `
    <section class="section split-form">
      <div>
        <div class="dark-plant image-frame" data-animate><img src="${imgSrc("Left_ Hero Image with Engraving.png")}" alt="Botanical engraving"></div>
        <blockquote class="quote">"True alchemy is not the gold of the earth, but the essence of the bloom."</blockquote>
      </div>
      <form class="form-panel form-grid" data-auth-form="login" data-animate>
        <h1>Return to the Lab</h1>
        <p class="lead">Continue your olfactory journey.</p>
        ${message ? `<p class="notice">${message}</p>` : ""}
        <label class="field"><span>Electronic mail</span><input name="email" type="email" placeholder="alchemist@archive.org" required></label>
        <label class="field"><span>Secret phrase</span><input name="password" type="password" placeholder="password" required></label>
        <div class="form-help"><label><input type="checkbox"> Remember my vessel</label><a href="#forgot">Forgot password?</a></div>
        <button class="btn" type="submit">Enter account</button>
        <div class="auth-switch">
          <span>New to the archive?</span>
          <a class="text-link" href="#register">Create account</a>
        </div>
      </form>
    </section>
  `;
}

function registerPage() {
  if (isAuthed()) {
    return accountPage("Profile Details", profileContent());
  }

  return `
    <section class="section split-form">
      <div>
        <div class="dark-plant image-frame" data-animate><img src="${imgSrc("Left_ Hero Image with Engraving.png")}" alt="Botanical engraving"></div>
        <blockquote class="quote">"Membership begins with a name, a note, and a private fragrance trail."</blockquote>
      </div>
      <form class="form-panel form-grid" data-auth-form="register" data-animate>
        <h1>Join the Archive</h1>
        <p class="lead">Create your private cabinet for favorites, orders, profile details and security settings.</p>
        <label class="field"><span>Full name</span><input name="name" placeholder="Julian Thorne" required></label>
        <label class="field"><span>Electronic mail</span><input name="email" type="email" placeholder="julian@alchemy.co" required></label>
        <label class="field"><span>Secret phrase</span><input name="password" type="password" minlength="4" placeholder="minimum 4 characters" required></label>
        <label class="field"><span>Favorite notes</span><input name="notes" placeholder="Vetiver, cedarwood, jasmine"></label>
        <button class="btn" type="submit">Create account</button>
        <div class="auth-switch">
          <span>Already registered?</span>
          <a class="text-link" href="#login">Sign in</a>
        </div>
      </form>
    </section>
  `;
}

function forgotPage() {
  return `
    <section class="section split-form">
      <div>
        <div class="dark-plant image-frame" data-animate><img src="${imgSrc("Left_ Hero Image with Engraving.png")}" alt="Botanical engraving"></div>
        <blockquote class="quote">"Every archive keeps a second key."</blockquote>
      </div>
      <form class="form-panel form-grid" data-auth-form="forgot" data-animate>
        <h1>Restore Access</h1>
        <p class="lead">Enter your electronic mail and choose a new secret phrase for this browser demo.</p>
        <label class="field"><span>Electronic mail</span><input name="email" type="email" placeholder="alchemist@archive.org" required></label>
        <label class="field"><span>New secret phrase</span><input name="password" type="password" minlength="4" placeholder="minimum 4 characters" required></label>
        <button class="btn" type="submit">Update password</button>
        <div class="auth-switch">
          <a class="text-link" href="#login">Return to login</a>
          <a class="text-link" href="#register">Create account</a>
        </div>
      </form>
    </section>
  `;
}

function accountPage(title, content) {
  if (!isAuthed()) {
    return accountGate();
  }

  const user = getUser();
  return `
    <section class="section spacious account-layout">
      <aside class="account-nav" data-animate>
        <h2>My Account</h2>
        <p class="mini">${user.name}</p>
        <a href="#profile">Profile</a>
        <a href="#orders">My Orders</a>
        <a href="#security">Security</a>
        <a href="#favorites">Favorites</a>
        <button class="small-action" type="button" data-logout>Sign out</button>
      </aside>
      <div data-animate>
        <p class="eyebrow">Personal information</p>
        <h1 class="page-title">${title}</h1>
        ${content}
      </div>
    </section>
  `;
}

function accountGate() {
  return `
    <section class="section split-form">
      <div>
        <div class="dark-plant image-frame" data-animate><img src="${imgSrc("Left_ Hero Image with Engraving.png")}" alt="Botanical engraving"></div>
        <blockquote class="quote">"The private cabinet opens after registration."</blockquote>
      </div>
      <div class="form-panel form-grid" data-animate>
        <h1>Account Required</h1>
        <p class="lead">Favorites, orders, profile details and security settings are available only after you create an account or sign in.</p>
        <div class="notice">For this demo, your cabinet is stored locally in this browser. No server is required.</div>
        <div class="actions">
          <a class="btn" href="#register">Create account</a>
          <a class="ghost-btn" href="#login">Sign in</a>
        </div>
      </div>
    </section>
  `;
}

function profileContent() {
  const user = getUser() || {};
  return `
    <div class="profile-grid">
      ${[
        ["Full name", user.name || "Archive member"],
        ["Email address", user.email || "member@alchemy.co"],
        ["Telephone", user.phone || "Not added yet"],
        ["Member since", user.memberSince || new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })]
      ].map(([label, value]) => `<div class="info-line"><p class="mini">${label}</p><strong>${value}</strong></div>`).join("")}
    </div>
    <div class="info-line"><p class="mini">Fragrance preferences</p><strong>${user.notes || "Notes of vetiver, dried tobacco leaves, and coastal cedarwood."}</strong></div>
    <div class="account-card">
      <p class="mini">Cabinet status</p>
      <h3>Your private cabinet is active.</h3>
      <p>Favorites, orders and security preferences are now available from the account navigation.</p>
    </div>
    <button class="btn" type="button">Update profile</button>
  `;
}

function favoritesContent() {
  const favorites = getFavorites();
  const favoriteProducts = products.filter((product) => favorites.includes(productId(product)));

  if (!favoriteProducts.length) {
    return `
      <div class="cart-empty">
        <p class="eyebrow">No favorites yet</p>
        <h2>Your saved fragrances will appear here.</h2>
        <a class="btn" href="#catalog">Explore gallery</a>
      </div>
    `;
  }

  return `<div class="catalog-grid">${favoriteProducts.map(p => productCard(p, true)).join("")}</div>`;
}

function cartPage() {
  const items = cartItems();

  if (!items.length) {
    return layout("Your Cart", `
      <div class="cart-empty" data-animate>
        <p class="eyebrow">Current selection</p>
        <h2>Your bag is waiting for its first alchemy.</h2>
        <p class="lead">Add a fragrance from the gallery and it will appear here with quantity controls and live totals.</p>
        <a class="btn" href="#catalog">Explore collection</a>
      </div>
    `, "Current selection");
  }

  return layout("Your Cart", `
    <div class="cart-layout">
      <div>
        ${items.map(({ id, qty, product }) => `
          <article class="cart-item" data-animate>
            <div class="thumb image-frame"><img src="${imgSrc(product[4])}" alt="${product[0]}"></div>
            <div>
              <h3>${product[0]}</h3>
              <p>${product[1]}</p>
              <div class="cart-tools">
                <div class="qty-control" aria-label="Quantity">
                  <button type="button" data-cart-dec="${id}" aria-label="Decrease quantity">-</button>
                  <span>${qty}</span>
                  <button type="button" data-cart-inc="${id}" aria-label="Increase quantity">+</button>
                </div>
                <button class="remove-btn" type="button" data-cart-remove="${id}">Remove</button>
              </div>
            </div>
            <p class="price">${money(priceNumber(product[2]) * qty)}</p>
          </article>
        `).join("")}
      </div>
      ${summaryBox("Proceed to checkout", "#checkout")}
    </div>
  `, "Current selection");
}

function orderTable() {
  return `
    <div class="profile-grid">
      ${["#1894-27 - L'Alchimiste Rose - Fulfilled", "#1894-19 - Amber Cedar - Delivered", "#1894-04 - Night Jasmine - Delivered", "#1894-01 - Discovery Set - Archived"].map(x => `<div class="info-line"><strong>${x}</strong><p class="price">$245.00</p></div>`).join("")}
    </div>
  `;
}

function summaryBox(text, href) {
  const totals = cartTotals();

  return `
    <aside class="summary-box" data-animate>
      <p class="mini">Order summary</p>
      <div class="summary-line"><span>Subtotal</span><span>${money(totals.subtotal)}</span></div>
      <div class="summary-line"><span>Estimated shipping</span><span>${money(totals.shipping)}</span></div>
      <div class="summary-line"><span>Tax estimation</span><span>${money(totals.tax)}</span></div>
      <div class="summary-total"><span>Total</span><span>${money(totals.total)}</span></div>
      <a class="btn" href="${href}">${text}</a>
    </aside>
  `;
}

function currentRoute() {
  return location.hash.replace("#", "") || "home";
}

function updateAuthLinks() {
  const accountLinks = document.querySelectorAll("[data-account-link]");
  accountLinks.forEach((link) => {
    const label = isAuthed() ? "Account" : "Login";
    link.href = isAuthed() ? "#profile" : "#login";
    link.setAttribute("aria-label", label);
    link.setAttribute("title", label);

    if (!link.querySelector("svg")) {
      link.textContent = label;
    }
  });
}

function updateCartBadge() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll("[data-cart-count]").forEach((badge) => {
    badge.textContent = count;
    badge.classList.toggle("is-visible", count > 0);
  });
}

function render() {
  const route = currentRoute();
  const shouldHideFooter = footerlessRoutes.has(route);
  app.innerHTML = (routes[route] || routes.home)();
  document.querySelector(".site-footer").style.display = shouldHideFooter ? "none" : "grid";
  updateAuthLinks();
  updateCartBadge();
  observeAnimations();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function observeAnimations() {
  const items = document.querySelectorAll("[data-animate]");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });

  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 55, 360)}ms`;
    observer.observe(item);
  });
}

document.addEventListener("click", (event) => {
  const open = event.target.closest("[data-menu-open]");
  const close = event.target.closest("[data-menu-close], .mobile-drawer a");

  if (open) document.body.classList.add("drawer-open");
  if (close) document.body.classList.remove("drawer-open");

  if (event.target.closest("[data-logout]")) {
    clearUser();
    location.hash = "login";
    render();
  }

  const addButton = event.target.closest("[data-add-cart]");
  if (addButton) {
    addToCart(addButton.dataset.addCart);
    addButton.classList.add("is-added");
    addButton.textContent = "Added";
    setTimeout(() => {
      addButton.classList.remove("is-added");
      addButton.textContent = addButton.dataset.addCart === productId(products[0]) && currentRoute() === "product" ? "Add to bag" : "Add to cart";
    }, 900);
  }

  const favoriteButton = event.target.closest("[data-add-favorite]");
  if (favoriteButton) {
    toggleFavorite(favoriteButton.dataset.addFavorite);
    favoriteButton.classList.add("is-added");
    favoriteButton.textContent = "Saved";
  }

  const inc = event.target.closest("[data-cart-inc]");
  if (inc) {
    changeCartQty(inc.dataset.cartInc, 1);
    if (currentRoute() === "cart") render();
  }

  const dec = event.target.closest("[data-cart-dec]");
  if (dec) {
    changeCartQty(dec.dataset.cartDec, -1);
    if (currentRoute() === "cart") render();
  }

  const remove = event.target.closest("[data-cart-remove]");
  if (remove) {
    removeFromCart(remove.dataset.cartRemove);
    if (currentRoute() === "cart") render();
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-auth-form]");
  if (!form) return;

  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const mode = form.dataset.authForm;

  if (mode === "register") {
    setUser({
      name: data.name,
      email: data.email,
      password: data.password,
      notes: data.notes,
      memberSince: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
    });
    location.hash = "profile";
    return;
  }

  if (mode === "login") {
    const current = getUser();
    const matches = current && current.email === data.email && current.password === data.password;

    if (matches) {
      location.hash = "profile";
      return;
    }

    app.innerHTML = loginPage("Account not found. Please create an account first or check your secret phrase.");
    updateAuthLinks();
    observeAnimations();
    return;
  }

  if (mode === "forgot") {
    const current = getUser();

    if (current && current.email === data.email) {
      setUser({ ...current, password: data.password });
      app.innerHTML = loginPage("Password updated. Sign in with your new secret phrase.");
    } else {
      app.innerHTML = loginPage("No registered account was found for that email. Create an account first.");
    }

    updateAuthLinks();
    observeAnimations();
  }
});

window.addEventListener("hashchange", render);
render();
