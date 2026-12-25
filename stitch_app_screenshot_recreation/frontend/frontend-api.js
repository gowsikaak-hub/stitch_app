(function () {
  const API_BASE = window.REGAL_API_BASE || (window.location.port === '8000' ? 'http://localhost:5000/api' : '/api');
  const TOKEN_KEY = 'regalDiningToken';
  // Per tab, so two tabs can show two restaurants and closing the tab ends the visit.
  const TABLE_KEY = 'regalDiningTable';
  const CHOSEN_RESTAURANT_KEY = 'regalDiningChosenRestaurant';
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
    const tableCode = sessionStorage.getItem(TABLE_KEY);
    if (tableCode) headers['X-Table-Code'] = encodeURIComponent(tableCode);
    const chosenRestaurant = sessionStorage.getItem(CHOSEN_RESTAURANT_KEY);
    if (chosenRestaurant) headers['X-Restaurant-Id'] = chosenRestaurant;

    const response = await fetch(`${API_BASE}${path}`, { ...config, headers });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (body.code === 'QR_NOT_ACTIVE' || body.code === 'CHOOSE_RESTAURANT') {
        if (body.code === 'QR_NOT_ACTIVE') showInactiveCode();
        else showRestaurantChoice();
        const visitError = new Error(body.message);
        visitError.silent = true;
        throw visitError;
      }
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

  // A QR code is a link to this website that also says which table the customer is at.
  function isCustomerPage() {
    return window.location.pathname.includes('/customer/') || getCurrentFolder() === 'tablet_customer_menu';
  }

  function saveScannedCode() {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('table')) return;
    sessionStorage.setItem(TABLE_KEY, url.searchParams.get('table'));
    sessionStorage.removeItem(CHOSEN_RESTAURANT_KEY);
    url.searchParams.delete('table');
    window.history.replaceState(null, '', url);
  }

  // Covers the page with a heading and buttons. Returns nothing if it is already showing.
  function showVisitPanel(title, text) {
    if (document.querySelector('#visit-panel')) return null;
    // Hide instead of remove: other page code may still be updating these elements.
    Array.from(document.body.children).forEach((element) => { element.style.display = 'none'; });
    const panel = document.createElement('div');
    panel.id = 'visit-panel';
    panel.setAttribute('role', 'alert');
    panel.className = 'min-h-screen w-full flex flex-col items-center justify-center text-center px-6 gap-3';
    panel.innerHTML = '<h1 class="text-2xl font-bold"></h1><p></p>';
    panel.querySelector('h1').textContent = title;
    panel.querySelector('p').textContent = text;
    document.body.appendChild(panel);
    return (label, onClick) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'w-full max-w-xs px-5 py-3 rounded-lg bg-[#641E35] text-white font-semibold';
      button.textContent = label;
      button.addEventListener('click', onClick);
      panel.appendChild(button);
    };
  }

  function showInactiveCode() {
    const addButton = showVisitPanel('This QR code is no longer active', 'You can still open the menu on our website.');
    addButton?.('Open the menu', () => {
      sessionStorage.removeItem(TABLE_KEY);
      redirectTo('digital_menu');
    });
  }

  async function showRestaurantChoice() {
    let restaurants;
    try {
      restaurants = await request('/public/restaurants');
    } catch {
      showVisitPanel('Menu unavailable', MENU_ERROR);
      return;
    }
    if (!restaurants.length) {
      showVisitPanel("The menu isn't ready yet", 'Please ask the restaurant for dishes and allergen information.');
      return;
    }
    const choose = (id) => {
      sessionStorage.setItem(CHOSEN_RESTAURANT_KEY, id);
      window.location.reload();
    };
    // Only an earlier choice that no longer exists leads here with one restaurant: there is nothing to ask.
    if (restaurants.length === 1) {
      choose(restaurants[0]._id);
      return;
    }
    const addButton = showVisitPanel('Choose your restaurant', 'Each restaurant has its own menu and allergen information.');
    restaurants.forEach(({ _id, name, address }) => {
      addButton?.(address ? `${name} · ${address}` : name, () => choose(_id));
    });
  }

  async function wireVisitDetails() {
    let visit;
    try {
      visit = await request('/public/table');
    } catch {
      return; // The names stay blank: a wrong restaurant or table would be worse.
    }
    const { restaurant, table } = visit;
    const values = {
      name: restaurant.name,
      table,
      place: table ? `${restaurant.name} · ${table}` : restaurant.name,
      initials: restaurant.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join('').toUpperCase(),
      tagline: restaurant.tagline,
      phone: restaurant.phone
    };
    document.querySelectorAll('[data-visit]').forEach((element) => { element.textContent = values[element.dataset.visit]; });
    if (!table) {
      document.querySelectorAll('[data-visit="table"]').forEach((element) => {
        const separator = element.previousElementSibling;
        if (separator?.textContent.trim() === '·') separator.remove();
      });
    }
    if (getCurrentFolder() === 'green_leaf_kitchen_restaurant_landing') document.title = restaurant.name;
    if (restaurant.phone) {
      document.querySelectorAll('[data-call-restaurant]').forEach((link) => {
        link.href = `tel:${restaurant.phone.replace(/[^\d+]/g, '')}`;
        link.classList.remove('hidden');
      });
    }
  }

  // Opens the customer pages for the signed-in owner's own restaurant.
  async function previewAsCustomer(page) {
    try {
      const { _id } = await request('/restaurants/me');
      sessionStorage.removeItem(TABLE_KEY);
      sessionStorage.setItem(CHOSEN_RESTAURANT_KEY, _id);
      redirectTo(page);
    } catch (error) {
      notify(error.message);
    }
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

  // Makes the allergen chips and verification options on the dish editor interactive.
  function createAllergenEditor(card) {
    const chipBox = card.querySelector('[data-allergen-chips]');
    const options = Array.from(card.querySelectorAll('[data-status]'));
    const chipClass = (selected) => `px-3 py-1 rounded-full text-xs border ${selected
      ? 'font-medium border-[#5a192f] text-[#5a192f] bg-[#f9eef2]'
      : 'text-gray-600 border-gray-300 hover:border-gray-400'}`;
    let status = null;

    const setChip = (chip, selected) => {
      chip.className = chipClass(selected);
      chip.setAttribute('aria-pressed', String(selected));
    };
    const addChip = (name) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = name;
      chipBox.appendChild(chip);
      return chip;
    };
    const chips = () => Array.from(chipBox.querySelectorAll('button'));

    const setStatus = (value) => {
      status = value;
      options.forEach((option, index) => {
        const selected = option.dataset.status === value;
        option.className = `flex items-start p-3 rounded-lg border cursor-pointer ${selected ? 'bg-[#eaf3ed] border-[#bee2ca]' : 'bg-white border-[#e5dfd5] hover:bg-gray-50'}`;
        option.setAttribute('aria-checked', String(selected));
        option.tabIndex = selected || (!value && index === 0) ? 0 : -1;
        const dot = option.querySelector('span');
        dot.className = `h-4 w-4 mt-0.5 rounded-full border flex items-center justify-center mr-3 flex-shrink-0 ${selected ? 'border-[#2b724c] bg-[#2b724c]' : 'border-gray-300 bg-white'}`;
        dot.innerHTML = selected ? '<span class="h-1.5 w-1.5 bg-white rounded-full"></span>' : '';
      });
    };

    chipBox.addEventListener('click', (event) => {
      const chip = event.target.closest('button');
      if (chip) setChip(chip, chip.getAttribute('aria-pressed') !== 'true');
    });
    options.forEach((option, index) => {
      option.setAttribute('role', 'radio');
      option.addEventListener('click', () => setStatus(option.dataset.status));
      option.addEventListener('keydown', (event) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, ' ': 0, Enter: 0 }[event.key];
        if (step === undefined) return;
        event.preventDefault();
        const next = options[(index + step + options.length) % options.length];
        setStatus(next.dataset.status);
        next.focus();
      });
    });

    const editor = {
      load(dish) {
        const allergens = dish.allergens || [];
        const known = chips().map((chip) => chip.textContent.trim());
        // Keep allergens that have no standard chip, so saving never drops them.
        allergens.filter((name) => !known.includes(name)).forEach(addChip);
        chips().forEach((chip) => setChip(chip, allergens.includes(chip.textContent.trim())));
        setStatus(dish.verificationStatus || null);
      },
      values() {
        return {
          allergens: chips().filter((chip) => chip.getAttribute('aria-pressed') === 'true').map((chip) => chip.textContent.trim()),
          verificationStatus: status
        };
      }
    };
    // Clear the sample selection; a status must come from the saved dish or the owner.
    editor.load({});
    return editor;
  }

  // Nothing is selected until the owner chooses or a saved dish loads, so meat is never saved as Vegetarian by default.
  function createClassificationPicker(group) {
    const buttons = Array.from(group.querySelectorAll('button'));
    let selected = '';
    const select = (value) => {
      selected = value;
      buttons.forEach((button) => {
        const active = button.textContent === value;
        button.setAttribute('aria-pressed', String(active));
        ['bg-white', 'text-gray-900', 'shadow-sm'].forEach((name) => button.classList.toggle(name, active));
        button.classList.toggle('text-gray-600', !active);
      });
    };
    buttons.forEach((button) => button.addEventListener('click', () => select(button.textContent)));
    return { select, value: () => selected };
  }

  async function wireDishEditor() {
    const details = document.querySelector('[data-purpose="dish-details-card"]');
    const footer = document.querySelector('[data-purpose="form-actions"]');
    const allergenCard = document.querySelector('[data-purpose="allergen-information-card"]');
    if (!details || !footer || !allergenCard) return;
    const allergenEditor = createAllergenEditor(allergenCard);
    const classification = createClassificationPicker(details.querySelector('[data-purpose="classification"]'));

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
        allergenEditor.load(dish);
        classification.select(dish.classification);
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
      const allergenValues = allergenEditor.values();
      if (!allergenValues.verificationStatus) {
        notify('Choose an allergen verification status before saving.');
        return;
      }
      if (!classification.value()) {
        notify('Choose Vegetarian or Non-vegetarian before saving.');
        return;
      }
      const button = published ? footer.querySelector('button:nth-child(2)') : footer.querySelector('button:nth-child(1)');
      setBusy(button, true);
      try {
        const payload = { ...getDishPayload(details), ...allergenValues, classification: classification.value(), isAvailable: published };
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

  const STATUS_LABELS = {
    verified: '✓ Verified by restaurant',
    incomplete: '! Incomplete information',
    requires_confirmation: '? Requires confirmation'
  };

  function createDishRow(template, dish) {
    const row = template.cloneNode(true);
    const cells = row.querySelectorAll('td');
    cells[0].innerHTML = '<div class="w-10 h-10 rounded-md bg-[#e6d8c3] flex-shrink-0"></div><div><span class="font-semibold text-stone-900 block leading-tight"></span><span class="text-xs text-stone-500"></span></div>';
    cells[0].querySelector('span.font-semibold').textContent = dish.name;
    cells[0].querySelector('span.text-xs').textContent = dish.classification === 'Non-vegetarian' ? 'Non-veg' : 'Veg';
    cells[1].textContent = dish.category;
    cells[2].textContent = `₹${dish.price}`;
    cells[3].textContent = dish.available ? '● Available' : '○ Hidden';
    cells[4].textContent = STATUS_LABELS[dish.verificationStatus] || STATUS_LABELS.incomplete;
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

  // Replaces the sample rows in a [data-allergen-list] with the dishes that are not verified.
  // The first two sample rows are reused as the styling for each unverified status.
  function renderAllergenList(card, dishes) {
    const list = card?.querySelector('[data-allergen-list]');
    if (!list || list.children.length < 2) return;
    const templates = {
      requires_confirmation: list.children[0].cloneNode(true),
      incomplete: list.children[1].cloneNode(true)
    };
    const unverified = dishes.filter((dish) => dish.verificationStatus !== 'verified');
    list.innerHTML = '';
    unverified.forEach((dish) => {
      const row = (templates[dish.verificationStatus] || templates.incomplete).cloneNode(true);
      row.querySelector('span').textContent = dish.name;
      row.querySelector('button')?.addEventListener('click', () => redirectTo(`owner_add_or_edit_dish?id=${encodeURIComponent(dish._id)}`));
      list.appendChild(row);
    });
    const note = card.querySelector('[data-allergen-note]');
    if (unverified.length) {
      if (note) note.textContent = `${unverified.length} ${unverified.length === 1 ? 'dish' : 'dishes'} will get the “contact the restaurant” answer until you verify the allergen information.`;
      return;
    }
    const message = dishes.length ? 'No dishes need allergen review.' : 'No dishes on the menu yet.';
    if (note) {
      note.textContent = message;
    } else {
      const empty = document.createElement('p');
      empty.className = 'text-xs text-stone-500';
      empty.textContent = message;
      list.appendChild(empty);
    }
  }

  // Tablet dashboard and AI assistant pages; the desktop dashboard is handled by wireDashboard.
  async function wireAllergenCards() {
    const card = document.querySelector('[data-purpose="allergen-information"], [data-purpose="data-completion-status"]');
    if (!card || !card.querySelector('[data-allergen-list]') || !getToken()) return;
    try {
      const { dishes, metrics } = await request('/dashboard');
      const total = metrics.totalMenuItems;
      const percentage = total ? Math.round((metrics.verifiedDishes / total) * 100) : 0;
      const labels = card.querySelectorAll('.justify-between > span');
      if (card.dataset.purpose === 'allergen-information') labels[0].textContent = `${metrics.verifiedDishes} of ${total} dishes verified by the restaurant`;
      labels[1].textContent = `${percentage}%`;
      card.querySelector('[style*="width"]').style.width = `${percentage}%`;
      renderAllergenList(card, dishes);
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
        renderAllergenList(completeness, result.dishes);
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
      const result = await request(`/public/menu`);
      if (result.dishes.length) list.replaceChildren(...result.dishes.map(createCustomerDishCard));
      else document.querySelector('#menu-message').textContent = 'No dishes on the menu yet.';
    } catch {
      // Never show sample dishes: their allergens could be mistaken for the real menu.
      document.querySelector('#menu-message').textContent = MENU_ERROR;
      return;
    }
    attachMenuInteractions();
  }

  async function wireDishDetails() {
    const content = document.querySelector('#dish-content');
    if (!content) return;
    const message = document.querySelector('#dish-message');
    const name = new URLSearchParams(window.location.search).get('dish');
    if (!name) {
      message.textContent = 'Choose a dish from the menu to see its details.';
      return;
    }
    const setText = (id, text) => { document.querySelector(id).textContent = text; };
    const fillChips = (id, items, className, emptyText) => {
      const box = document.querySelector(id);
      box.textContent = items.length ? '' : emptyText;
      items.forEach((item) => {
        const chip = document.createElement('span');
        chip.className = `px-3 py-1 rounded-full ${className}`;
        chip.textContent = item;
        box.appendChild(chip);
      });
    };

    try {
      const { dish } = await request(`/public/dishes/${encodeURIComponent(name)}`);
      const verified = dish.verificationStatus === 'verified';
      const nonVeg = dish.classification === 'Non-vegetarian';
      document.title = `${dish.name} - Dish Details`;
      setText('#dish-name', dish.name);
      setText('#dish-price', `₹${dish.price}`);
      setText('#dish-classification', dish.classification);
      document.querySelector('#dish-classification-dot').classList.add(nonVeg ? 'bg-error' : 'bg-secondary');
      setText('#dish-category', dish.category);
      setText('#dish-description', dish.description || '');

      const status = document.querySelector('#dish-status');
      status.textContent = STATUS_LABELS[dish.verificationStatus] || STATUS_LABELS.incomplete;
      status.className = `px-3 py-1 rounded-full font-label-sm text-label-sm font-semibold ${verified ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'}`;
      document.querySelector('#dish-unverified').classList.toggle('hidden', verified);
      fillChips('#dish-allergens', dish.allergens || [], 'bg-error-container text-on-error-container font-semibold',
        verified ? 'None listed by the restaurant' : 'Not confirmed');
      fillChips('#dish-ingredients', dish.ingredients || [], 'bg-surface-container text-on-surface', 'Not listed. Please ask the restaurant.');
      setText('#dish-preparation', dish.preparationNotes || 'No preparation notes provided.');
      setText('#dish-spice', `Spice level: ${dish.spiceLevel}`);

      if (dish.imageUrl) {
        const image = document.querySelector('#dish-image');
        image.querySelector('img').src = dish.imageUrl;
        image.querySelector('img').alt = dish.name;
        image.classList.remove('hidden');
      }
      message.classList.add('hidden');
      content.classList.replace('hidden', 'flex');
    } catch {
      // Never fall back to sample details: they could be mistaken for this dish's allergens.
      message.textContent = `We couldn't load the details for ${name}. Please contact the restaurant about allergens before ordering.`;
    }
  }

  const MENU_ERROR = "We couldn't load the menu. Please ask the restaurant for dishes and allergen information.";

  function dishDetailsPath(dish) {
    return `dish_details_paneer_tikka?dish=${encodeURIComponent(dish.name)}`;
  }

  function createTabletDishCard(dish) {
    const badges = {
      verified: 'bg-[#E2F2E5] border-[#BDE0C3] text-[#1E6835]',
      incomplete: 'bg-[#FEF4DC] border-[#F1D79E] text-[#7C4910]',
      requires_confirmation: 'bg-[#FCE6E8] border-[#F6C0C5] text-[#9A2131]'
    };
    const status = badges[dish.verificationStatus] ? dish.verificationStatus : 'incomplete';
    const card = document.createElement('article');
    card.className = 'bg-white rounded-2xl border border-[#DECFC0] overflow-hidden flex flex-col shadow-sm cursor-pointer';
    card.innerHTML = `<div class="h-44 bg-[#E8D9C8] w-full" data-field="image"></div>
      <div class="p-5 flex flex-col flex-1">
      <div class="flex justify-between items-start mb-1"><h2 class="text-[19px] font-semibold text-gray-900 leading-snug"></h2><span class="text-[19px] font-bold text-[#561B2E] ml-2" data-field="price"></span></div>
      <p class="text-[13px] text-gray-500 mb-1 font-normal" data-field="classification"></p>
      <p class="text-[13.5px] text-gray-600 mb-2 leading-tight" data-field="ingredients"></p>
      <p class="text-[13.5px] font-semibold text-gray-800 mb-3.5" data-field="allergens"></p>
      <div class="mt-auto"><span class="inline-flex items-center px-3 py-1 rounded-md border text-[12.5px] font-medium ${badges[status]}" data-field="status"></span></div></div>`;
    const field = (name) => card.querySelector(`[data-field="${name}"]`);
    const allergens = dish.allergens || [];
    card.querySelector('h2').textContent = dish.name;
    field('price').textContent = `₹${dish.price}`;
    field('classification').textContent = dish.classification;
    field('ingredients').textContent = (dish.ingredients || []).join(', ') || dish.description || '';
    if (allergens.length) field('allergens').textContent = `Contains: ${allergens.join(', ')}`;
    else field('allergens').textContent = status === 'verified' ? 'No allergens listed by the restaurant' : 'Allergens not confirmed';
    field('status').textContent = STATUS_LABELS[status];
    if (dish.imageUrl) {
      const image = document.createElement('img');
      image.className = 'w-full h-full object-cover';
      image.alt = dish.name;
      image.src = dish.imageUrl;
      field('image').appendChild(image);
    }
    card.addEventListener('click', () => redirectTo(dishDetailsPath(dish)));
    return card;
  }

  async function wireTabletMenu() {
    const grid = document.querySelector('#tablet-dishes');
    if (!grid) return;
    const message = document.querySelector('#tablet-message');
    const search = document.querySelector('#tablet-search');
    const bar = document.querySelector('#tablet-categories');
    let dishes;
    try {
      ({ dishes } = await request(`/public/menu`));
    } catch {
      message.textContent = MENU_ERROR;
      return;
    }

    let category = 'All';
    const render = () => {
      const query = search.value.trim().toLowerCase();
      const visible = dishes.filter((dish) => (category === 'All' || dish.category === category)
        && [dish.name, dish.description, ...(dish.ingredients || [])].join(' ').toLowerCase().includes(query));
      grid.replaceChildren(...visible.map(createTabletDishCard));
      message.textContent = visible.length ? '' : 'No dishes found.';
      bar.querySelectorAll('button').forEach((button) => {
        const selected = button.textContent === category;
        button.setAttribute('aria-selected', String(selected));
        button.className = `px-5 h-11 rounded-full text-[15px] font-medium flex items-center justify-center shadow-sm transition-colors ${selected
          ? 'bg-[#561B2E] text-white hover:bg-[#431423]'
          : 'bg-white border border-[#D8CCBD] text-[#332A24] hover:bg-stone-50'}`;
      });
    };
    ['All', ...new Set(dishes.map((dish) => dish.category))].forEach((name) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('role', 'tab');
      button.textContent = name;
      button.addEventListener('click', () => { category = name; render(); });
      bar.appendChild(button);
    });
    search.addEventListener('input', render);
    render();
  }

  // An unverified dish never passes: a missing allergen there may just not be recorded yet.
  function hasNoListedNuts(dish) {
    const nuts = /nut|almond|cashew|pistachio|pecan|praline|marzipan/i;
    return dish.verificationStatus === 'verified'
      && ![dish.name, dish.description, dish.preparationNotes, ...(dish.allergens || []), ...(dish.ingredients || [])].some((text) => nuts.test((text || '').replace(/nut[\s-]?free/gi, '')));
  }

  async function wireChefPicks() {
    const list = document.querySelector('#picks-list');
    if (!list) return;
    const message = document.querySelector('#picks-message');
    let dishes;
    try {
      ({ dishes } = await request(`/public/menu`));
    } catch {
      message.textContent = MENU_ERROR;
      return;
    }

    const filters = {
      all: () => true,
      veg: (dish) => dish.classification === 'Vegetarian',
      'nut-free': hasNoListedNuts,
      mild: (dish) => ['Mild', 'Not applicable'].includes(dish.spiceLevel)
    };
    const chips = document.querySelectorAll('.filter-chip');
    const render = (category) => {
      const visible = dishes.filter(filters[category]);
      list.replaceChildren(...visible.map((dish) => {
        const card = createCustomerDishCard(dish);
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => redirectTo(dishDetailsPath(dish)));
        return card;
      }));
      if (!visible.length) message.textContent = 'No dishes match this filter.';
      else message.textContent = category === 'nut-free'
        ? 'Verified dishes with no nuts listed. This is not a nut-free guarantee: if you have a nut allergy, confirm with the restaurant.'
        : '';
      chips.forEach((chip) => {
        const selected = chip.dataset.category === category;
        ['bg-primary', 'text-on-primary', 'shadow-sm'].forEach((name) => chip.classList.toggle(name, selected));
        ['bg-surface-container-high', 'text-on-surface-variant', 'hover:bg-surface-variant'].forEach((name) => chip.classList.toggle(name, !selected));
      });
    };
    chips.forEach((chip) => chip.addEventListener('click', () => render(chip.dataset.category)));
    render('all');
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
        const result = await request(`/recommendations?budget=${encodeURIComponent(budget)}`);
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
            climate: controls.querySelector('#music-climate').value.trim()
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
        {
          const dish = new URLSearchParams(window.location.search).get('dish');
          wireButtonByText('Ask the assistant about this dish', `ai_allergy_assistant${dish ? `?dish=${encodeURIComponent(dish)}` : ''}`, false);
        }
        break;

      case 'food_recommendations':
        wireButtonByText('Explore', 'dish_details_paneer_tikka', true);
        break;

      case 'customer_rewards':
        wireButtonByText('Post', 'customer_post_a_reel', true);
        wireButtonByText('Play', 'menu_trivia_start', true);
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
        bindButtonAction('Browse menu', () => previewAsCustomer('digital_menu'), true);
        bindButtonAction('Ask about allergens', () => previewAsCustomer('ai_allergy_assistant'), true);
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

  const PRIMARY_BUTTON = 'px-4 py-1.5 bg-burgundy hover:bg-burgundy-hover text-white text-xs font-semibold rounded-md transition shadow-sm';
  const OUTLINE_BUTTON = 'px-4 py-1.5 border border-burgundy text-burgundy hover:bg-red-50 text-xs font-semibold rounded-md transition';

  // One row per saved record. Each button acts on the record its own row was built from.
  function createApprovalRow(title, details, actions, reload) {
    const row = document.createElement('div');
    row.className = 'p-4 rounded-xl border border-stone-200/90 flex items-center justify-between gap-3';
    row.innerHTML = '<div class="min-w-0"><h4 class="font-bold text-sm text-gray-900 break-words"></h4></div><div class="flex items-center space-x-2 shrink-0"></div>';
    row.querySelector('h4').textContent = title;
    details.filter(Boolean).forEach((text) => {
      const line = document.createElement('p');
      line.className = 'text-xs text-stone-500 mt-0.5 break-words';
      line.textContent = text;
      row.firstElementChild.appendChild(line);
    });
    actions.forEach(({ label, className, run }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = className;
      button.textContent = label;
      button.addEventListener('click', async () => {
        const buttons = row.querySelectorAll('button');
        buttons.forEach((item) => { item.disabled = true; });
        try {
          const message = await run();
          if (message) notify(message);
        } catch (error) {
          notify(error.message);
        }
        buttons.forEach((item) => { item.disabled = false; });
        await reload();
      });
      row.lastElementChild.appendChild(button);
    });
    return row;
  }

  function fillApprovalList(list, rows, emptyText) {
    if (rows.length) list.replaceChildren(...rows);
    else list.textContent = emptyText;
  }

  async function wireSongApprovals() {
    const pendingList = document.querySelector('#pending-songs');
    const approvedList = document.querySelector('#approved-songs');
    const count = document.querySelector('#pending-song-count');
    const setStatus = (song, status) => async () => {
      await request(`/music/requests/${song._id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      return `"${song.title}" marked ${status}.`;
    };
    const load = async () => {
      let songs;
      try {
        songs = await request('/music/requests');
      } catch {
        count.textContent = '';
        pendingList.textContent = 'Could not load song requests.';
        approvedList.textContent = 'Could not load the queue.';
        return;
      }
      const pending = songs.filter((song) => song.status === 'pending');
      const approved = songs.filter((song) => song.status === 'approved').sort((a, b) => b.votes - a.votes);
      count.textContent = `${pending.length} waiting`;
      fillApprovalList(pendingList, pending.map((song) => createApprovalRow(song.title, [song.artist, song.table, song.note && `Note: ${song.note}`], [
        { label: 'Approve', className: PRIMARY_BUTTON, run: setStatus(song, 'approved') },
        { label: 'Decline', className: OUTLINE_BUTTON, run: setStatus(song, 'rejected') }
      ], load)), 'No song requests are waiting.');
      fillApprovalList(approvedList, approved.map((song) => createApprovalRow(song.title, [song.artist, `${song.votes} ${song.votes === 1 ? 'vote' : 'votes'}`], [
        { label: 'Mark played', className: OUTLINE_BUTTON, run: setStatus(song, 'played') },
        {
          label: 'Remove',
          className: OUTLINE_BUTTON,
          run: async () => {
            if (!window.confirm(`Remove "${song.title}"? This cannot be undone.`)) return '';
            await request(`/music/requests/${song._id}`, { method: 'DELETE' });
            return `"${song.title}" removed.`;
          }
        }
      ], load)), 'No approved songs in the queue.');
    };
    await load();
  }

  async function wireReelApprovals() {
    const list = document.querySelector('#pending-reels');
    const count = document.querySelector('#pending-reel-count');
    const setStatus = (reel, status) => async () => {
      const updated = await request(`/reels/${reel._id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      return status === 'approved' ? `Reel approved (+${updated.pointsAwarded} points).` : 'Reel rejected.';
    };
    const load = async () => {
      let reels;
      try {
        reels = await request('/reels');
      } catch {
        count.textContent = '';
        list.textContent = 'Could not load reels.';
        return;
      }
      const pending = reels.filter((reel) => reel.status === 'pending');
      count.textContent = `${pending.length} waiting`;
      fillApprovalList(list, pending.map((reel) => createApprovalRow(reel.dishName, [reel.caption, `Sent ${new Date(reel.createdAt).toLocaleString()}`], [
        { label: 'Approve', className: PRIMARY_BUTTON, run: setStatus(reel, 'approved') },
        { label: 'Reject', className: OUTLINE_BUTTON, run: setStatus(reel, 'rejected') }
      ], load)), 'No reels are waiting for approval.');
    };
    await load();
  }

  async function wireReelDishes(onSelect) {
    const list = document.querySelector('#reel-dishes');
    let dishes;
    try {
      ({ dishes } = await request('/public/menu'));
    } catch {
      list.textContent = "We couldn't load the dishes. Please try again.";
      return;
    }
    const render = (selected) => {
      list.replaceChildren(...dishes.map(({ name }) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-pressed', String(name === selected));
        button.className = `px-4 py-1.5 rounded-full text-[12.5px] font-semibold border shadow-sm transition-colors ${name === selected
          ? 'bg-brand-burgundy text-white border-brand-burgundy'
          : 'bg-white text-[#221f20] border-brand-tagBorder active:bg-neutral-50'}`;
        button.textContent = name;
        button.addEventListener('click', () => { onSelect(name); render(name); });
        return button;
      }));
    };
    if (dishes.length) render('');
    else list.textContent = 'No dishes on the menu yet.';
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
      wireReelApprovals();
    }

    if (folder === 'owner_music_requests' && getToken()) {
      wireSongApprovals();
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

    if (folder === 'ai_allergy_assistant') {
      const dishName = new URLSearchParams(window.location.search).get('dish') || undefined;
      window.askAllergyAssistant = (question) => request('/public/allergy-assistant', {
        method: 'POST',
        body: JSON.stringify({ question, dishName })
      });
      const dishLabel = document.querySelector('#assistant-dish');
      if (dishLabel && dishName) dishLabel.textContent = dishName;
    }

    if (folder === 'customer_post_a_reel') {
      let selectedDish = '';
      wireReelDishes((name) => { selectedDish = name; });
      bindButtonAction('Submit for approval', async (e) => {
        e.preventDefault();
        if (!selectedDish) {
          notify('Choose the dish in your video.');
          return;
        }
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
    if (isCustomerPage()) {
      saveScannedCode();
      wireVisitDetails();
    }
    if (requireOwnerSession()) {
      wireLogin();
      wireRestaurantForms();
      wireDishEditor();
      wireMenuManagement();
      wireDashboard();
      wireAllergenCards();
      wireOwnerProfile();
    }
    wirePublicMenu();
    wireDishDetails();
    wireTabletMenu();
    wireChefPicks();
    wireRecommendations();
    wireMusic();
    wireGames();
    wireAllPageNavigation();
    wireRemainingModules();
  });
})();
