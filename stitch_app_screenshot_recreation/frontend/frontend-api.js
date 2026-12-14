(function () {
  const API_BASE = window.REGAL_API_BASE || (window.location.port === '8000' ? 'http://localhost:5000/api' : '/api');
  const TOKEN_KEY = 'regalDiningToken';
  const FRONTEND_BASE = document.currentScript && document.currentScript.src
    ? new URL('.', document.currentScript.src).href
    : new URL('../../', window.location.href).href;

  const ROUTE_MAP = {
    green_leaf_kitchen_restaurant_landing: 'customer/green_leaf_kitchen_restaurant_landing/code.html',
    digital_menu: 'customer/digital_menu/code.html',
    dish_details_paneer_tikka: 'customer/dish_details_paneer_tikka/code.html',
    ai_allergy_assistant: 'customer/ai_allergy_assistant/code.html',
    food_recommendations: 'customer/food_recommendations/code.html',
    customer_rewards: 'customer/customer_rewards/code.html',
    menu_trivia_start: 'customer/menu_trivia_start/code.html',
    menu_trivia_question: 'customer/menu_trivia_question/code.html',
    menu_trivia_results: 'customer/menu_trivia_results/code.html',
    customer_post_a_reel: 'customer/customer_post_a_reel/code.html',
    customer_song_requests: 'customer/customer_song_requests/code.html',
    customer_song_suggestion_sent: 'customer/customer_song_suggestion_sent/code.html',
    owner_login: 'owner/owner_login/code.html',
    owner_onboarding_step_2: 'owner/owner_onboarding_step_2/code.html',
    owner_dashboard: 'owner/owner_dashboard/code.html',
    owner_menu_management: 'owner/owner_menu_management/code.html',
    owner_add_or_edit_dish: 'owner/owner_add_or_edit_dish/code.html',
    owner_brand_customization_studio: 'owner/owner_brand_customization_studio/code.html',
    owner_ai_assistant_configuration: 'owner/owner_ai_assistant_configuration/code.html',
    owner_qr_code_manager: 'owner/owner_qr_code_manager/code.html',
    owner_games_and_rewards: 'owner/owner_games_and_rewards/code.html',
    owner_music_requests: 'owner/owner_music_requests/code.html',
    owner_analytics: 'owner/owner_analytics/code.html',
    owner_subscription_and_billing: 'owner/owner_subscription_and_billing/code.html',
    owner_assisted_setup: 'owner/owner_assisted_setup/code.html',
    owner_settings: 'owner/owner_settings/code.html',
    tablet_customer_menu: 'tablet/tablet_customer_menu/code.html',
    tablet_owner_dashboard: 'tablet/tablet_owner_dashboard/code.html',
    tablet_owner_menu: 'tablet/tablet_owner_menu/code.html',
    platform_admin_overview: 'admin/platform_admin_overview/code.html',
    modal_confirm_upgrade: 'admin/modal_confirm_upgrade/code.html',
    modal_confirm_cancellation: 'admin/modal_confirm_cancellation/code.html'
  };

  function resolvePageUrl(path) {
    const [page, query = ''] = path.split('?');
    const mapped = ROUTE_MAP[page] || `${page}/code.html`;
    return new URL(`${mapped}${query ? `?${query}` : ''}`, FRONTEND_BASE).href;
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  async function request(path, options) {
    const config = options || {};
    const headers = { 'Content-Type': 'application/json', ...(config.headers || {}) };
    const token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    const response = await fetch(`${API_BASE}${path}`, { ...config, headers });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        if (!window.location.pathname.includes('/owner_login/')) {
          window.location.replace(resolvePageUrl('owner_login'));
        }
        const authError = new Error('Authentication required');
        authError.silent = true;
        throw authError;
      }
      throw new Error(body.message || `Request failed (${response.status}) for ${path}`);
    }
    return body;
  }

  function notify(message) {
    if (!message || message.silent) return;
    window.alert(message);
  }

  function requireOwnerSession() {
    return true;
  }

  function redirectTo(path) {
    window.location.assign(resolvePageUrl(path));
  }

  function setBusy(button, busy) {
    if (!button) return;
    button.disabled = busy;
    button.dataset.originalText = button.dataset.originalText || button.textContent;
    button.textContent = busy ? 'Saving...' : button.dataset.originalText;
  }

  async function registerFromExistingLoginPage() {
    const name = window.prompt('Owner name');
    const email = window.prompt('Owner email');
    const password = window.prompt('Password (minimum 8 characters)');
    const restaurantName = window.prompt('Restaurant name');
    if (!name || !email || !password || !restaurantName) return;

    try {
      const result = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          password,
          restaurant: { name: restaurantName }
        })
      });
      localStorage.setItem(TOKEN_KEY, result.token);
      localStorage.setItem('regalDiningRestaurant', JSON.stringify(result.restaurant));
      notify('Account created successfully.');
      redirectTo('owner_onboarding_step_2');
    } catch (error) {
      notify(error.message);
    }
  }

  function wireLogin() {
    const form = document.querySelector('[data-purpose="login-form"]');
    if (form) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const button = form.querySelector('button[type="submit"]');
        setBusy(button, true);
        try {
          const result = await request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({
              email: form.querySelector('#email').value.trim(),
              password: form.querySelector('#password').value
            })
          });
          localStorage.setItem(TOKEN_KEY, result.token);
          localStorage.setItem('regalDiningRestaurant', JSON.stringify(result.restaurant));
          redirectTo('owner_dashboard');
        } catch (error) {
          notify(error.message);
        } finally {
          setBusy(button, false);
        }
      });
    }

    const signup = document.querySelector('a[href="#signup"]');
    if (signup) {
      signup.addEventListener('click', (event) => {
        event.preventDefault();
        registerFromExistingLoginPage();
      });
    }

    const forgot = document.querySelector('a[href="#forgot-password"]');
    if (forgot) {
      forgot.addEventListener('click', (event) => {
        event.preventDefault();
        notify('Password reset: please contact your Regal Dining administrator or register a new owner account.');
      });
    }
  }

  function fillRestaurantForm(form, restaurant) {
    const fields = {
      'restaurant-name': restaurant.name,
      'restaurant-type': restaurant.type,
      address: restaurant.address,
      phone: restaurant.phone,
      'contact-email': restaurant.contactEmail
    };
    Object.entries(fields).forEach(([id, value]) => {
      const field = form.querySelector(`#${id}`);
      if (field && value !== undefined && value !== null) field.value = value;
    });
  }

  async function loadRestaurant(form) {
    if (!getToken() || !form) return;
    try {
      fillRestaurantForm(form, await request('/restaurants/me'));
    } catch (error) {
      notify(error.message);
    }
  }

  async function saveRestaurant(form, button) {
    const value = (id) => {
      const field = form.querySelector(`#${id}`);
      return field ? field.value.trim() : undefined;
    };
    setBusy(button, true);
    try {
      const restaurant = await request('/restaurants/me', {
        method: 'PUT',
        body: JSON.stringify({
          name: value('restaurant-name'),
          type: value('restaurant-type'),
          address: value('address'),
          phone: value('phone'),
          contactEmail: value('contact-email')
        })
      });
      localStorage.setItem('regalDiningRestaurant', JSON.stringify(restaurant));
      notify('Restaurant details saved.');
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(button, false);
    }
  }

  function wireRestaurantForms() {
    const onboardingForm = document.querySelector('[data-purpose="onboarding-form-card"] form');
    const settingsForm = document.querySelector('[data-purpose="restaurant-details-card"] form');
    const form = onboardingForm || settingsForm;
    if (!form) return;

    loadRestaurant(form);
    if (onboardingForm) {
      onboardingForm.addEventListener('submit', (event) => {
        event.preventDefault();
        saveRestaurant(onboardingForm, onboardingForm.querySelector('button[type="submit"]'));
      });
    } else {
      settingsForm.addEventListener('change', () => saveRestaurant(settingsForm));
    }
  }

  function getDishPayload(details) {
    const inputs = details.querySelectorAll('input');
    const price = Number((inputs[1] ? inputs[1].value : '').replace(/[^\d.]/g, ''));
    const category = details.querySelector('select');
    const switches = details.querySelectorAll('[role="switch"]');
    return {
      name: inputs[0] ? inputs[0].value.trim() : '',
      description: (details.querySelector('textarea') || {}).value || '',
      price,
      category: category ? category.value : 'Mains',
      image: details.dataset.imageUrl || '',
      isAvailable: !switches[0] || switches[0].getAttribute('aria-checked') !== 'false'
    };
  }

  async function wireDishEditor() {
    const details = document.querySelector('[data-purpose="dish-details-card"]');
    const footer = document.querySelector('[data-purpose="form-actions"]');
    if (!details || !footer) return;

    let id = new URLSearchParams(window.location.search).get('id');
    const pageTitle = document.querySelector('[data-purpose="page-header"] h1');
    const breadcrumbTitle = document.querySelector('[data-purpose="page-header"] nav span:last-child');
    document.title = `Regal Dining - ${id ? 'Edit' : 'Add'} Dish`;
    if (id) {
      try {
        const dish = await request(`/dishes/${encodeURIComponent(id)}`);
        const inputs = details.querySelectorAll('input');
        if (inputs[0]) inputs[0].value = dish.name;
        if (inputs[1]) inputs[1].value = `₹ ${dish.price}`;
        if (details.querySelector('textarea')) details.querySelector('textarea').value = dish.description || '';
        if (details.querySelector('select')) details.querySelector('select').value = dish.category;
        details.dataset.imageUrl = dish.imageUrl || '';
        if (pageTitle) pageTitle.textContent = dish.name;
        if (breadcrumbTitle) breadcrumbTitle.textContent = 'Edit dish';
      } catch (error) {
        notify(error.message);
      }
    } else {
      const inputs = details.querySelectorAll('input');
      if (inputs[0]) inputs[0].value = '';
      if (inputs[1]) inputs[1].value = '';
      details.querySelectorAll('textarea').forEach((textarea) => { textarea.value = ''; });
      const category = details.querySelector('select');
      if (category && Array.from(category.options).some((option) => option.value === 'Starters')) category.value = 'Starters';
      details.dataset.imageUrl = '';
      if (pageTitle) pageTitle.textContent = 'Add a dish';
      if (breadcrumbTitle) breadcrumbTitle.textContent = 'Add dish';
    }

    const save = async (published) => {
      const button = published ? footer.querySelector('button:nth-child(2)') : footer.querySelector('button:nth-child(1)');
      setBusy(button, true);
      try {
        const payload = { ...getDishPayload(details), isAvailable: published };
        const dish = await request(id ? `/dishes/${encodeURIComponent(id)}` : '/dishes', {
          method: id ? 'PUT' : 'POST',
          body: JSON.stringify(payload)
        });
        id = dish._id;
        window.history.replaceState({}, '', `?id=${dish._id}`);
        document.title = 'Regal Dining - Edit Dish';
        if (pageTitle) pageTitle.textContent = dish.name;
        if (breadcrumbTitle) breadcrumbTitle.textContent = 'Edit dish';
        notify(published ? 'Dish published.' : 'Dish draft saved.');
      } catch (error) {
        notify(error.message);
      } finally {
        setBusy(button, false);
      }
    };

    footer.querySelector('button:nth-child(1)')?.addEventListener('click', () => save(false));
    footer.querySelector('button:nth-child(2)')?.addEventListener('click', () => save(true));
    footer.querySelector('button:nth-child(3)')?.addEventListener('click', async () => {
      if (!id || !window.confirm('Delete this dish?')) return;
      try {
        await request(`/dishes/${encodeURIComponent(id)}`, { method: 'DELETE' });
        notify('Dish deleted.');
        redirectTo('owner_menu_management');
      } catch (error) {
        notify(error.message);
      }
    });
    const imageUploader = document.querySelector('[data-purpose="food-image-uploader"] > div:last-child');
    imageUploader?.addEventListener('click', () => {
      const imageUrl = window.prompt('Paste a food image URL');
      if (imageUrl !== null) details.dataset.imageUrl = imageUrl.trim();
    });
  }

  function createDishRow(template, dish) {
    const row = template.cloneNode(true);
    const cells = row.querySelectorAll('td');
    cells[0].innerHTML = '<div class="w-10 h-10 rounded-md bg-[#e6d8c3] flex-shrink-0"></div><div><span class="font-semibold text-stone-900 block leading-tight"></span><span class="text-xs text-stone-500"></span></div>';
    cells[0].querySelector('span.font-semibold').textContent = dish.name;
    cells[0].querySelector('span.text-xs').textContent = dish.classification === 'Non-vegetarian' ? 'Non-veg' : 'Veg';
    cells[1].textContent = dish.category;
    cells[2].textContent = `₹${dish.price}`;
    cells[3].textContent = dish.available ? '● Available' : '○ Hidden';
    cells[4].textContent = dish.verificationStatus === 'verified' ? '✓ Verified by restaurant' : '! Incomplete information';
    const actions = cells[5].querySelector('div');
    actions.innerHTML = '';
    ['Edit', 'Delete'].forEach((label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hover:underline';
      button.textContent = label;
      actions.appendChild(button);
      if (label === 'Edit') button.addEventListener('click', () => redirectTo(`owner_add_or_edit_dish?id=${encodeURIComponent(dish._id)}`));
      if (label === 'Delete') button.addEventListener('click', async () => {
        if (!window.confirm(`Delete ${dish.name}?`)) return;
        try {
          await request(`/dishes/${encodeURIComponent(dish._id)}`, { method: 'DELETE' });
          row.remove();
        } catch (error) {
          notify(error.message);
        }
      });
    });
    return row;
  }

  async function wireMenuManagement() {
    const table = document.querySelector('[data-purpose="dishes-table"]');
    if (!table) return;
    const addButton = Array.from(document.querySelectorAll('button')).find((button) => button.textContent.trim().includes('Add dish'));
    if (addButton) addButton.addEventListener('click', () => redirectTo('owner_add_or_edit_dish'));
    if (!getToken()) return;

    try {
      const dishes = await request('/dishes');
      const body = table.querySelector('tbody');
      const template = body && body.querySelector('tr');
      if (!body || !template) return;
      body.innerHTML = '';
      dishes.forEach((dish) => body.appendChild(createDishRow(template, dish)));
      const footer = table.closest('section')?.querySelector('.border-t');
      if (footer) footer.textContent = `Showing ${dishes.length} dishes · Live database data`;
      const summary = document.querySelector('main h2 + p');
      if (summary) {
        const verified = dishes.filter((dish) => dish.verificationStatus === 'verified').length;
        summary.textContent = `${dishes.length} dishes · ${verified} with verified allergen information`;
      }
      const categoryCounts = dishes.reduce((counts, dish) => {
        const category = dish.category || 'Other';
        counts[category] = (counts[category] || 0) + 1;
        return counts;
      }, {});
      document.querySelectorAll('main button').forEach((button) => {
        const match = button.textContent.trim().match(/^(All|Starters|Mains|Breads|Desserts|Drinks)(?:\s+\d+)?$/);
        if (!match) return;
        const category = match[1];
        const count = category === 'All' ? dishes.length : categoryCounts[category] || 0;
        button.textContent = `${category} ${count}`;
      });
    } catch (error) {
      notify(error.message);
    }
  }

  async function wireDashboard() {
    const dashboard = document.querySelector('[data-purpose="main-dashboard-body"]');
    if (!dashboard || !getToken()) return;
    const addDishButton = Array.from(dashboard.querySelectorAll('button')).find((button) => button.textContent.trim() === '+ Add dish');
    if (addDishButton) addDishButton.addEventListener('click', () => redirectTo('owner_add_or_edit_dish'));
    try {
      const result = await request('/dashboard');
      const restaurant = result.restaurant;
      const metrics = result.metrics;
      const welcome = dashboard.querySelector('[data-purpose="welcome-banner"]');
      if (welcome) {
        welcome.querySelector('h2').textContent = `Welcome back`;
        welcome.querySelector('p').textContent = `Here is where ${restaurant.name} stands today.`;
      }
      const cards = dashboard.querySelectorAll('[data-purpose="kpi-metrics-grid"] > div');
      if (cards[0]) cards[0].querySelector('.text-4xl').textContent = metrics.totalMenuItems;
      if (cards[0]) cards[0].querySelector('p').textContent = `${metrics.dishesNeedingReview} need allergen review`;
      if (cards[0]) cards[0].querySelector('.text-amber-700').textContent = 'LIVE';
      const notice = dashboard.querySelector('[data-purpose="demo-data-alert"]');
      if (notice) notice.textContent = 'LIVE DATA · Values are loaded from MongoDB.';
      const completeness = dashboard.querySelector('[data-purpose="allergen-completeness-card"]');
      if (completeness) {
        const total = metrics.totalMenuItems;
        const percentage = total ? Math.round((metrics.verifiedDishes / total) * 100) : 0;
        completeness.querySelector('.text-emerald-700').textContent = `${percentage}%`;
        completeness.querySelector('.bg-emeraldCustom').style.width = `${percentage}%`;
        completeness.querySelector('.flex.justify-between span').textContent = `${metrics.verifiedDishes} of ${total} dishes verified by the restaurant`;
      }
    } catch (error) {
      notify(error.message);
    }
  }

  async function wireOwnerProfile() {
    const form = document.querySelector('[data-purpose="owner-profile-card"] form');
    if (!form || !getToken()) return;
    try {
      const result = await request('/auth/me');
      form.querySelector('#full-name').value = result.owner.name;
      form.querySelector('#email').value = result.owner.email;
    } catch (error) {
      notify(error.message);
    }
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        await request('/auth/me', {
          method: 'PATCH',
          body: JSON.stringify({ name: form.querySelector('#full-name').value.trim(), email: form.querySelector('#email').value.trim() })
        });
        notify('Owner profile saved.');
      } catch (error) {
        notify(error.message);
      }
    });
  }

  function restaurantQuery() {
    try {
      const restaurant = JSON.parse(localStorage.getItem('regalDiningRestaurant') || 'null');
      return restaurant && restaurant._id ? `?restaurantId=${encodeURIComponent(restaurant._id)}` : '';
    } catch {
      return '';
    }
  }

  function createCustomerDishCard(dish) {
    const card = document.createElement('article');
    card.className = 'dish-card bg-surface-container-lowest rounded-xl p-space-md flex gap-space-md shadow-sm transition-transform active:scale-[0.99]';
    card.dataset.category = (dish.category || '').toLowerCase();
    card.dataset.name = `${dish.name} ${dish.description || ''} ${(dish.ingredients || []).join(' ')}`.toLowerCase();
    const image = dish.imageUrl ? `<img class="w-full h-full object-cover" alt="${dish.name}" src="${dish.imageUrl}">` : '';
    card.innerHTML = `<div class="w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-surface-container relative">${image}</div>
      <div class="flex-1 flex flex-col justify-between min-w-0"><div>
      <div class="flex items-baseline justify-between gap-2"><h3 class="font-headline-sm text-headline-sm text-on-surface truncate"></h3><span class="font-headline-sm text-headline-sm text-primary font-bold shrink-0"></span></div>
      <div class="flex items-center gap-1.5 mt-0.5"><span class="w-2 h-2 rounded-full ${dish.classification === 'Non-vegetarian' ? 'bg-error' : 'bg-secondary'}"></span><span class="font-label-sm text-label-sm text-on-surface-variant"></span></div>
      <p class="font-body-md text-body-md text-on-surface-variant mt-1.5 line-clamp-2"></p></div>
      <div class="mt-space-sm flex flex-col gap-1.5 items-start"><span class="font-label-sm text-label-sm text-on-surface-variant font-medium"></span>
      <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label-sm text-label-sm ${dish.verificationStatus === 'verified' ? 'bg-secondary-container text-on-secondary-container' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'}">${dish.verificationStatus === 'verified' ? '✓ Verified by restaurant' : '! Verify with restaurant'}</span></div></div>`;
    card.querySelector('h3').textContent = dish.name;
    card.querySelector('h3 + span').textContent = `₹${dish.price}`;
    card.querySelector('.font-label-sm.text-on-surface-variant').textContent = dish.classification || 'Vegetarian';
    card.querySelector('p').textContent = dish.description || (dish.ingredients || []).join(', ');
    card.querySelector('.mt-space-sm > span').textContent = dish.allergens && dish.allergens.length ? `Contains: ${dish.allergens.join(', ')}` : '';
    return card;
  }

  async function wirePublicMenu() {
    const list = document.querySelector('#dish-list');
    if (!list) return;

    const attachMenuInteractions = () => {
      const search = document.querySelector('#dish-search');
      const clear = document.querySelector('#clear-search');
      const filter = () => {
        const query = (search?.value || '').trim().toLowerCase();
        list.querySelectorAll('.dish-card').forEach((card) => {
          const text = (card.dataset.name || card.textContent || '').toLowerCase();
          card.classList.toggle('hidden', Boolean(query) && !text.includes(query));
        });
        if (clear) clear.classList.toggle('hidden', !query);
      };
      search?.addEventListener('input', filter);
      clear?.addEventListener('click', () => { search.value = ''; filter(); search.focus(); });

      document.querySelectorAll('.category-pill').forEach((pill) => pill.addEventListener('click', () => {
        const category = (pill.dataset.category || pill.textContent || 'all').trim().toLowerCase();
        list.querySelectorAll('.dish-card').forEach((card) => {
          const cardCat = (card.dataset.category || '').toLowerCase();
          card.classList.toggle('hidden', category !== 'all' && cardCat && cardCat !== category);
        });
      }));

      list.querySelectorAll('.dish-card').forEach((card) => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
          const name = card.querySelector('h3')?.textContent?.trim() || '';
          redirectTo(`dish_details_paneer_tikka${name ? `?dish=${encodeURIComponent(name)}` : ''}`);
        });
      });

      const initialCategory = new URLSearchParams(window.location.search).get('category');
      if (initialCategory) {
        const pill = Array.from(document.querySelectorAll('.category-pill')).find(
          (p) => (p.dataset.category || p.textContent || '').trim().toLowerCase() === initialCategory.toLowerCase()
        );
        pill?.click();
      }
    };

    try {
      const result = await request(`/public/menu${restaurantQuery()}`);
      if (result && Array.isArray(result.dishes) && result.dishes.length) {
        list.innerHTML = '';
        result.dishes.forEach((dish) => list.appendChild(createCustomerDishCard(dish)));
      }
    } catch {
      // Keep static menu cards when backend is offline or unauthenticated.
    }
    attachMenuInteractions();
  }

  function addRecommendationControls(main) {
    const controls = document.createElement('section');
    controls.className = 'px-margin flex flex-col gap-2';
    controls.innerHTML = `<label class="font-label-md text-label-md text-primary font-bold">Your budget (INR)</label>
      <div class="flex gap-2"><input id="recommendation-budget" type="number" min="0" placeholder="Enter budget" class="flex-1 bg-surface-container-lowest rounded-xl px-4 py-3 outline-none">
      <button id="recommendation-submit" type="button" class="bg-primary text-on-primary rounded-xl px-4">Suggest</button></div>
      <div id="recommendation-results" class="flex flex-col gap-2"></div>`;
    main.insertBefore(controls, main.firstElementChild);
    controls.querySelector('#recommendation-submit').addEventListener('click', async () => {
      const budget = Number(controls.querySelector('#recommendation-budget').value);
      try {
        const result = await request(`/recommendations?budget=${encodeURIComponent(budget)}${restaurantQuery() ? `&${restaurantQuery().slice(1)}` : ''}`);
        const output = controls.querySelector('#recommendation-results');
        output.innerHTML = '';
        result.dishes.forEach((dish) => {
          const item = document.createElement('p');
          item.className = 'bg-surface-container-lowest rounded-xl p-3 font-body-md';
          item.textContent = `${dish.name} — ₹${dish.price}`;
          output.appendChild(item);
        });
        result.combinations.forEach((combo) => {
          const item = document.createElement('p');
          item.className = 'bg-secondary-container text-on-secondary-container rounded-xl p-3 font-body-md';
          item.textContent = `Combination: ${combo.dishes.map((dish) => dish.name).join(' + ')} — ₹${combo.total}`;
          output.appendChild(item);
        });
        if (!output.children.length) output.textContent = 'No available dishes fit that budget.';
      } catch (error) {
        notify(error);
      }
    });
  }

  function wireRecommendations() {
    const main = document.querySelector('main');
    const heading = document.querySelector('h1');
    if (main && heading && heading.textContent.toLowerCase().includes('recommend')) addRecommendationControls(main);
  }

  async function wireMusic() {
    const form = document.querySelector('[data-purpose="suggestion-form-card"] form');
    if (!form) return;
    const container = document.querySelector('[data-purpose="content-scroll-area"]');
    const controls = document.createElement('div');
    controls.className = 'flex flex-col gap-3';
    controls.innerHTML = `<input id="music-search" class="w-full bg-[#F5ECE1] border border-[#e6dccf] rounded-xl px-3.5 py-2.5" placeholder="Search songs or languages">
      <div class="flex gap-2"><input id="music-mood" class="flex-1 bg-[#F5ECE1] border border-[#e6dccf] rounded-xl px-3.5 py-2.5" placeholder="Mood (calm, happy)">
      <input id="music-climate" class="flex-1 bg-[#F5ECE1] border border-[#e6dccf] rounded-xl px-3.5 py-2.5" placeholder="Weather (rainy, warm)"></div>
      <div id="music-results" class="flex flex-col gap-2"></div>`;
    container.insertBefore(controls, form.closest('section'));
    const loadSongs = async () => {
      const params = new URLSearchParams();
      const search = controls.querySelector('#music-search').value.trim();
      const mood = controls.querySelector('#music-mood').value.trim();
      const climate = controls.querySelector('#music-climate').value.trim();
      if (search) params.set('search', search);
      if (mood) params.set('mood', mood);
      if (climate) params.set('climate', climate);
      if (restaurantQuery()) params.set('restaurantId', new URLSearchParams(restaurantQuery().slice(1)).get('restaurantId'));
      const result = await request(`/music/songs?${params.toString()}`);
      const output = controls.querySelector('#music-results');
      output.innerHTML = '';
      const grouped = result.songs.reduce((groups, song) => {
        if (!groups[song.language]) groups[song.language] = [];
        groups[song.language].push(song);
        return groups;
      }, {});
      Object.entries(grouped).forEach(([language, songs]) => {
        const heading = document.createElement('h3');
        heading.className = 'font-serif-title text-lg';
        heading.textContent = language;
        output.appendChild(heading);
        songs.forEach((song) => {
          const item = document.createElement('p');
          item.className = 'bg-white rounded-xl p-3 text-sm';
          item.textContent = `${song.title}${song.artist ? ` — ${song.artist}` : ''}`;
          output.appendChild(item);
        });
      });
      if (!output.children.length) output.textContent = 'No songs match these preferences yet.';
    };
    controls.querySelectorAll('input').forEach((input) => input.addEventListener('input', loadSongs));
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        await request('/music/requests', {
          method: 'POST',
          body: JSON.stringify({
            title: form.querySelector('#songName').value.trim(),
            artist: form.querySelector('#artistName').value.trim(),
            note: form.querySelector('#note').value.trim(),
            mood: controls.querySelector('#music-mood').value.trim(),
            climate: controls.querySelector('#music-climate').value.trim(),
            restaurantId: new URLSearchParams(restaurantQuery().slice(1)).get('restaurantId')
          })
        });
      } catch {
        // Allow frontend prototype flow to proceed even when backend is offline.
      }
      redirectTo('customer_song_suggestion_sent');
    });
    loadSongs().catch(() => {});
  }

  function wireGames() {
    if (!document.title.toLowerCase().includes('rewards')) return;
    const main = document.querySelector('main');
    if (!main) return;
    const section = document.createElement('section');
    section.className = 'px-margin pb-8';
    section.innerHTML = `<h2 class="font-headline-sm text-headline-sm text-primary font-semibold mb-3">Play Tic-Tac-Toe</h2>
      <div id="tic-tac-toe" class="grid grid-cols-3 gap-2 max-w-[240px]"></div>
      <p id="tic-status" class="font-body-md mt-3"></p><button id="tic-reset" class="mt-2 bg-primary text-on-primary rounded-lg px-4 py-2">New game</button>
      <div class="mt-6"><h2 class="font-headline-sm text-headline-sm text-primary font-semibold mb-2">Quick Coin Flip</h2>
      <button id="coin-flip" class="bg-secondary text-on-secondary rounded-lg px-4 py-2">Flip coin</button><p id="coin-result" class="font-body-md mt-2"></p></div>`;
    main.querySelector('div')?.appendChild(section);
    const board = section.querySelector('#tic-tac-toe');
    const status = section.querySelector('#tic-status');
    let cells = Array(9).fill('');
    let turn = 'X';
    const winner = () => [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].find(([a,b,c]) => cells[a] && cells[a] === cells[b] && cells[a] === cells[c]);
    const render = () => {
      board.innerHTML = '';
      cells.forEach((value, index) => {
        const button = document.createElement('button');
        button.className = 'h-16 bg-surface-container-high rounded-lg text-2xl font-bold';
        button.textContent = value;
        button.addEventListener('click', () => {
          if (cells[index] || winner()) return;
          cells[index] = turn; turn = turn === 'X' ? 'O' : 'X'; render();
        });
        board.appendChild(button);
      });
      status.textContent = winner() ? `${winner()} wins!` : cells.every(Boolean) ? 'Draw.' : `${turn}'s turn`;
    };
    section.querySelector('#tic-reset').addEventListener('click', () => { cells = Array(9).fill(''); turn = 'X'; render(); });
    section.querySelector('#coin-flip').addEventListener('click', () => {
      section.querySelector('#coin-result').textContent = Math.random() < 0.5 ? 'Heads!' : 'Tails!';
    });
    render();
  }

  function getCurrentFolder() {
    const parts = window.location.pathname.replace(/\\/g, '/').split('/').filter(Boolean);
    return parts.length >= 2 ? parts[parts.length - 2] : '';
  }

  function wireButtonByText(textMatch, targetPath, exact) {
    document.querySelectorAll('button').forEach((btn) => {
      if (btn.dataset.navWired) return;
      const label = btn.textContent.replace(/\s+/g, ' ').trim();
      const matched = exact ? label === textMatch : label.includes(textMatch);
      if (matched) {
        btn.dataset.navWired = '1';
        btn.addEventListener('click', (e) => {
          if (btn.type === 'submit') return;
          e.preventDefault();
          redirectTo(targetPath);
        });
      }
    });
  }

  function wireAllPageNavigation() {
    const folder = getCurrentFolder();

    // Global header search icon on customer pages -> digital menu
    if (['food_recommendations', 'ai_allergy_assistant', 'customer_rewards'].includes(folder)) {
      wireButtonByText('search', 'digital_menu', true);
    }

    switch (folder) {
      case 'green_leaf_kitchen_restaurant_landing':
        wireButtonByText('Browse menu', 'digital_menu', true);
        wireButtonByText('Starters', 'digital_menu?category=starters', true);
        wireButtonByText('Mains', 'digital_menu?category=mains', true);
        wireButtonByText('Breads', 'digital_menu?category=breads', true);
        wireButtonByText('Desserts', 'digital_menu?category=desserts', true);
        wireButtonByText('Ask the assistant', 'ai_allergy_assistant', true);
        wireButtonByText('Suggest a song', 'customer_song_requests', true);
        break;

      case 'dish_details_paneer_tikka':
        wireButtonByText('arrow_back', 'digital_menu', true);
        wireButtonByText('Ask the assistant about this dish', 'ai_allergy_assistant', false);
        break;

      case 'food_recommendations':
        wireButtonByText('View Pairing Details', 'dish_details_paneer_tikka', false);
        wireButtonByText('Explore', 'dish_details_paneer_tikka', true);
        break;

      case 'customer_rewards':
        wireButtonByText('Post', 'customer_post_a_reel', true);
        wireButtonByText('Play', 'menu_trivia_start', true);
        break;

      case 'customer_post_a_reel':
        wireButtonByText('Submit for approval', 'customer_rewards', false);
        break;

      case 'menu_trivia_start':
        wireButtonByText('Start game', 'menu_trivia_question', true);
        break;

      case 'menu_trivia_question':
        wireButtonByText('Check answer', 'menu_trivia_results', true);
        break;

      case 'menu_trivia_results':
        wireButtonByText('See my rewards', 'customer_rewards', true);
        wireButtonByText('Back to menu', 'digital_menu', true);
        break;

      case 'customer_song_suggestion_sent':
        wireButtonByText('Back to requests', 'customer_song_requests', true);
        wireButtonByText('Back to menu', 'digital_menu', true);
        break;

      case 'tablet_customer_menu':
        document.querySelectorAll('article, [data-purpose="dish-card"]').forEach((card) => {
          card.style.cursor = 'pointer';
          card.addEventListener('click', () => redirectTo('dish_details_paneer_tikka'));
        });
        break;

      case 'owner_dashboard':
        wireButtonByText('+ Add dish', 'owner_add_or_edit_dish', true);
        wireButtonByText('Customize website', 'owner_brand_customization_studio', true);
        wireButtonByText('Configure chatbot', 'owner_ai_assistant_configuration', true);
        wireButtonByText('Download QR', 'owner_qr_code_manager', true);
        wireButtonByText('Review', 'owner_menu_management', true);
        break;

      case 'owner_menu_management':
        wireButtonByText('+ Add dish', 'owner_add_or_edit_dish', false);
        wireButtonByText('Edit', 'owner_add_or_edit_dish', true);
        break;

      case 'owner_onboarding_step_2':
        wireButtonByText('Back', 'owner_login', true);
        break;

      case 'owner_assisted_setup':
        wireButtonByText('Add allergen information', 'owner_menu_management', true);
        break;

      case 'owner_ai_assistant_configuration':
        wireButtonByText('Review information', 'owner_menu_management', true);
        break;

      case 'owner_brand_customization_studio':
        wireButtonByText('Browse menu', 'digital_menu', true);
        wireButtonByText('Ask about allergens', 'ai_allergy_assistant', true);
        break;

      case 'owner_subscription_and_billing':
        wireButtonByText('Upgrade to Premium', 'modal_confirm_upgrade', true);
        wireButtonByText('Cancel subscription', 'modal_confirm_cancellation', true);
        wireButtonByText('Downgrade to Basic', 'modal_confirm_cancellation', true);
        break;

      case 'modal_confirm_upgrade':
        wireButtonByText('Not now', 'owner_subscription_and_billing', true);
        wireButtonByText('Confirm upgrade', 'owner_subscription_and_billing?upgraded=1', true);
        break;

      case 'modal_confirm_cancellation':
        wireButtonByText('Keep my plan', 'owner_subscription_and_billing', true);
        wireButtonByText('Cancel subscription', 'owner_subscription_and_billing?cancelled=1', true);
        break;

      case 'tablet_owner_dashboard':
        wireButtonByText('+ Add dish', 'owner_add_or_edit_dish', true);
        wireButtonByText('Customize website', 'owner_brand_customization_studio', true);
        wireButtonByText('Download QR', 'owner_qr_code_manager', true);
        break;

      case 'tablet_owner_menu':
        wireButtonByText('+ Add dish', 'owner_add_or_edit_dish', false);
        wireButtonByText('Edit', 'owner_add_or_edit_dish', true);
        break;
    }
  }

  function bindButtonAction(textMatch, handler, exact) {
    document.querySelectorAll('button').forEach((btn) => {
      if (btn.dataset.apiWired) return;
      const label = btn.textContent.replace(/\s+/g, ' ').trim();
      if (exact ? label === textMatch : label.includes(textMatch)) {
        btn.dataset.apiWired = '1';
        btn.addEventListener('click', (e) => handler(e, btn));
      }
    });
  }

  function wireRemainingModules() {
    const folder = getCurrentFolder();

    if (folder === 'owner_settings' && getToken()) {
      bindButtonAction('Change password', async () => {
        const currentPassword = window.prompt('Current password');
        const newPassword = window.prompt('New password (minimum 8 characters)');
        if (!currentPassword || !newPassword) return;
        try {
          await request('/auth/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword })
          });
          notify('Password updated.');
        } catch (err) { notify(err.message); }
      }, true);

      bindButtonAction('Download my data', async () => {
        try {
          const data = await request('/dashboard');
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'regal-dining-export.json';
          a.click();
          URL.revokeObjectURL(url);
        } catch (err) { notify(err.message); }
      }, true);

      bindButtonAction('Delete account', async () => {
        if (!window.confirm('Delete your owner account and all restaurant data?')) return;
        try {
          await request('/auth/me', { method: 'DELETE' });
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem('regalDiningRestaurant');
          redirectTo('owner_login');
        } catch (err) { notify(err.message); }
      }, true);
    }

    if (folder === 'owner_brand_customization_studio' && getToken()) {
      let selectedTheme = 'Burgundy Luxe';
      let selectedShape = 'Rounded';
      ['Burgundy Luxe', 'Emerald Garden', 'Modern Minimal', 'Classic Heritage'].forEach((t) => {
        bindButtonAction(t, () => { selectedTheme = t; }, true);
      });
      ['Square', 'Rounded', 'Pill'].forEach((s) => {
        bindButtonAction(s, () => { selectedShape = s; }, true);
      });
      ['Save draft', 'Publish changes'].forEach((action) => {
        bindButtonAction(action, async () => {
          try {
            await request('/restaurants/me/brand', {
              method: 'PUT',
              body: JSON.stringify({ theme: selectedTheme, buttonShape: selectedShape })
            });
            notify(action === 'Publish changes' ? 'Brand theme published.' : 'Brand draft saved.');
          } catch (err) { notify(err.message); }
        }, true);
      });
    }

    if (folder === 'owner_ai_assistant_configuration' && getToken()) {
      let selectedPersona = 'Chef hat';
      ['Leaf', 'Chef hat', 'Spoon'].forEach((p) => bindButtonAction(p, () => { selectedPersona = p; }, true));
      bindButtonAction('Save changes', async () => {
        try {
          await request('/restaurants/me/ai', {
            method: 'PUT',
            body: JSON.stringify({ persona: selectedPersona, enabled: true })
          });
          notify('AI Assistant configuration saved.');
        } catch (err) { notify(err.message); }
      }, true);
    }

    if (folder === 'owner_qr_code_manager' && getToken()) {
      bindButtonAction('+ Add location or campaign', async () => {
        const label = window.prompt('Table or location name (e.g. Patio Table 5)');
        if (!label) return;
        try {
          const qr = await request('/restaurants/me/qr', { method: 'POST', body: JSON.stringify({ label }) });
          notify(`QR location "${qr.label}" created (${qr.tableCode}).`);
        } catch (err) { notify(err.message); }
      }, true);
    }

    if (folder === 'owner_games_and_rewards' && getToken()) {
      ['200 points', '250 points'].forEach((pts) => {
        bindButtonAction(pts, async () => {
          try {
            await request('/restaurants/me/games', {
              method: 'PUT',
              body: JSON.stringify({ triviaPoints: parseInt(pts, 10) })
            });
            notify(`Trivia threshold updated to ${pts}.`);
          } catch (err) { notify(err.message); }
        }, true);
      });
      request('/reels').then((reels) => {
        if (!Array.isArray(reels) || !reels.length) return;
        document.querySelectorAll('button').forEach((btn, idx) => {
          const txt = btn.textContent.trim();
          const reel = reels[Math.floor(idx / 2) % reels.length];
          if (txt.includes('Approve')) {
            btn.addEventListener('click', () => request(`/reels/${reel._id}`, { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) }).then(() => notify('Reel approved (+5 points).')).catch((e) => notify(e.message)));
          } else if (txt === 'Reject') {
            btn.addEventListener('click', () => request(`/reels/${reel._id}`, { method: 'PATCH', body: JSON.stringify({ status: 'rejected' }) }).then(() => notify('Reel rejected.')).catch((e) => notify(e.message)));
          }
        });
      }).catch(() => {});
    }

    if (folder === 'owner_music_requests' && getToken()) {
      request('/music/requests').then((requests) => {
        if (!Array.isArray(requests) || !requests.length) return;
        let idx = 0;
        document.querySelectorAll('button').forEach((btn) => {
          const txt = btn.textContent.trim();
          if (!['Approve', 'Decline', 'Mark played', 'Remove'].includes(txt)) return;
          const reqItem = requests[idx % requests.length];
          idx += 1;
          btn.addEventListener('click', async () => {
            try {
              if (txt === 'Remove') {
                await request(`/music/requests/${reqItem._id}`, { method: 'DELETE' });
                notify('Song request removed.');
              } else {
                const status = txt === 'Approve' ? 'approved' : txt === 'Decline' ? 'rejected' : 'played';
                await request(`/music/requests/${reqItem._id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
                notify(`Song request marked ${status}.`);
              }
            } catch (err) { notify(err.message); }
          });
        });
      }).catch(() => {});
    }

    if (folder === 'owner_analytics' && getToken()) {
      request('/analytics').then((data) => {
        const banner = document.querySelector('main p');
        if (banner && data?.menu) {
          banner.textContent = `Live MongoDB Analytics · ${data.menu.totalDishes} dishes (${data.menu.verificationRate}% verified) · ${data.music.totalRequests} music requests`;
        }
      }).catch(() => {});
    }

    if (folder === 'modal_confirm_upgrade' && getToken()) {
      bindButtonAction('Confirm upgrade', async (e) => {
        e.preventDefault();
        try {
          await request('/restaurants/me/subscription', { method: 'PUT', body: JSON.stringify({ plan: 'Premium', status: 'active' }) });
        } catch {}
        redirectTo('owner_subscription_and_billing?upgraded=1');
      }, true);
    }

    if (folder === 'modal_confirm_cancellation' && getToken()) {
      bindButtonAction('Cancel subscription', async (e) => {
        e.preventDefault();
        try {
          await request('/restaurants/me/subscription', { method: 'PUT', body: JSON.stringify({ status: 'cancelled' }) });
        } catch {}
        redirectTo('owner_subscription_and_billing?cancelled=1');
      }, true);
    }

    if (folder === 'owner_assisted_setup' && getToken()) {
      bindButtonAction('Submit request', async () => {
        const notes = document.querySelector('textarea')?.value?.trim() || 'Assisted setup request from owner portal';
        try {
          await request('/setup', { method: 'POST', body: JSON.stringify({ notes }) });
          notify('Assisted setup request submitted.');
        } catch (err) { notify(err.message); }
      }, true);
    }

    if (folder === 'platform_admin_overview') {
      request('/admin/overview').then((overview) => {
        if (overview?.setupRequests?.length) {
          let i = 0;
          document.querySelectorAll('button').forEach((btn) => {
            if (btn.textContent.trim() !== 'Update status') return;
            const reqItem = overview.setupRequests[i % overview.setupRequests.length];
            i += 1;
            btn.addEventListener('click', async () => {
              try {
                const nextStatus = reqItem.status === 'submitted' ? 'in_review' : 'completed';
                await request(`/setup/${reqItem._id}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) });
                notify(`Setup request updated to ${nextStatus}.`);
              } catch (err) { notify(err.message); }
            });
          });
        }
      }).catch(() => {});
    }

    if (folder === 'ai_allergy_assistant' || folder === 'dish_details_paneer_tikka') {
      const dishName = new URLSearchParams(window.location.search).get('dish') || 'Paneer Tikka';
      const askAssistant = async (question) => {
        if (!question) return;
        try {
          const res = await request('/public/allergy-assistant', {
            method: 'POST',
            body: JSON.stringify({ question, dishName })
          });
          notify(res.answer);
        } catch {}
      };
      document.querySelectorAll('button').forEach((btn) => {
        const txt = btn.textContent.trim();
        if (txt.includes('spicy') || txt.includes('Ingredients') || txt.includes('nuts') || txt.includes('Gluten') || txt.includes('vegan')) {
          btn.addEventListener('click', () => askAssistant(txt));
        }
      });
    }

    if (folder === 'customer_post_a_reel') {
      let selectedDish = 'Paneer Tikka';
      ['Mango Lassi', 'Paneer Tikka', 'Garlic Naan', 'Butter Chicken', 'Rose Milk'].forEach((d) => {
        bindButtonAction(d, () => { selectedDish = d; }, true);
      });
      bindButtonAction('Submit for approval', async (e) => {
        e.preventDefault();
        try {
          await request('/reels', {
            method: 'POST',
            body: JSON.stringify({ dishName: selectedDish, caption: `Customer reel for ${selectedDish}` })
          });
        } catch {}
        redirectTo('customer_rewards');
      }, false);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (requireOwnerSession()) {
      wireLogin();
      wireRestaurantForms();
      wireDishEditor();
      wireMenuManagement();
      wireDashboard();
      wireOwnerProfile();
    }
    wirePublicMenu();
    wireRecommendations();
    wireMusic();
    wireGames();
    wireAllPageNavigation();
    wireRemainingModules();
  });
})();
