// ===========================
// Expense & Budget Visualizer
// Browser-only SPA with localStorage persistence
// ===========================

// ===========================
// Storage Module
// ===========================
const storage = {
  KEYS: {
    TRANSACTIONS: 'transactions',
    LIMITS: 'spending-limits',
    THEME: 'theme'
  },

  _showStorageBanner(message) {
    // Show non-blocking banner for storage errors
    const banner = document.createElement('div');
    banner.id = 'storage-banner';
    banner.textContent = message;
    banner.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; background: #ff9800; color: white; padding: 12px; text-align: center; z-index: 1000;';
    document.body.prepend(banner);
  },

  loadTransactions() {
    try {
      const data = localStorage.getItem(this.KEYS.TRANSACTIONS);
      if (!data) return [];
      return JSON.parse(data);
    } catch (error) {
      if (error instanceof SyntaxError) {
        // Reset to default on corrupted data
        console.warn('Corrupted transaction data, resetting to empty array');
        localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify([]));
        return [];
      }
      // SecurityError or other storage errors
      console.error('Failed to load transactions:', error);
      this._showStorageBanner('⚠️ Storage unavailable. Data will not be saved.');
      return [];
    }
  },

  saveTransactions(transactions) {
    try {
      localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded');
        this._showStorageBanner('⚠️ Storage quota exceeded. Data will not be saved.');
      } else if (error.name === 'SecurityError') {
        console.error('Storage access denied');
        this._showStorageBanner('⚠️ Storage unavailable. Data will not be saved.');
      } else {
        console.error('Failed to save transactions:', error);
      }
    }
  },

  loadLimits() {
    try {
      const data = localStorage.getItem(this.KEYS.LIMITS);
      if (!data) return { Food: null, Transport: null, Fun: null };
      return JSON.parse(data);
    } catch (error) {
      if (error instanceof SyntaxError) {
        // Reset to default on corrupted data
        console.warn('Corrupted limits data, resetting to defaults');
        const defaults = { Food: null, Transport: null, Fun: null };
        localStorage.setItem(this.KEYS.LIMITS, JSON.stringify(defaults));
        return defaults;
      }
      // SecurityError or other storage errors
      console.error('Failed to load limits:', error);
      this._showStorageBanner('⚠️ Storage unavailable. Data will not be saved.');
      return { Food: null, Transport: null, Fun: null };
    }
  },

  saveLimits(limits) {
    try {
      localStorage.setItem(this.KEYS.LIMITS, JSON.stringify(limits));
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded');
        this._showStorageBanner('⚠️ Storage quota exceeded. Data will not be saved.');
      } else if (error.name === 'SecurityError') {
        console.error('Storage access denied');
        this._showStorageBanner('⚠️ Storage unavailable. Data will not be saved.');
      } else {
        console.error('Failed to save limits:', error);
      }
    }
  },

  loadTheme() {
    try {
      const data = localStorage.getItem(this.KEYS.THEME);
      if (!data) return 'light';
      return data;
    } catch (error) {
      if (error instanceof SyntaxError) {
        // Reset to default on corrupted data
        console.warn('Corrupted theme data, resetting to light');
        localStorage.setItem(this.KEYS.THEME, 'light');
        return 'light';
      }
      // SecurityError or other storage errors
      console.error('Failed to load theme:', error);
      this._showStorageBanner('⚠️ Storage unavailable. Data will not be saved.');
      return 'light';
    }
  },

  saveTheme(theme) {
    try {
      localStorage.setItem(this.KEYS.THEME, theme);
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded');
        this._showStorageBanner('⚠️ Storage quota exceeded. Data will not be saved.');
      } else if (error.name === 'SecurityError') {
        console.error('Storage access denied');
        this._showStorageBanner('⚠️ Storage unavailable. Data will not be saved.');
      } else {
        console.error('Failed to save theme:', error);
      }
    }
  }
};

// ===========================
// State Module
// ===========================
const state = {
  transactions: [],
  activeFilter: null,
  spendingLimits: { Food: null, Transport: null, Fun: null },
  theme: 'light',

  _isValidTransaction(transaction) {
    // Validate transaction structure
    if (!transaction || typeof transaction !== 'object') return false;
    if (typeof transaction.id !== 'string' || !transaction.id) return false;
    if (typeof transaction.name !== 'string' || !transaction.name) return false;
    if (typeof transaction.amount !== 'number' || transaction.amount <= 0) return false;
    if (!['Food', 'Transport', 'Fun'].includes(transaction.category)) return false;
    if (typeof transaction.date !== 'string' || !transaction.date) return false;
    return true;
  },

  init() {
    // Load transactions from localStorage
    const loadedTransactions = storage.loadTransactions();
    this.transactions = [];
    
    // Filter out malformed records
    loadedTransactions.forEach(transaction => {
      if (this._isValidTransaction(transaction)) {
        this.transactions.push(transaction);
      } else {
        console.warn('Dropped malformed transaction record:', transaction);
      }
    });

    // Load spending limits
    this.spendingLimits = storage.loadLimits();

    // Load theme
    this.theme = storage.loadTheme();
  },

  addTransaction(transaction) {
    this.transactions.push(transaction);
    storage.saveTransactions(this.transactions);
  },

  deleteTransaction(id) {
    this.transactions = this.transactions.filter(t => t.id !== id);
    storage.saveTransactions(this.transactions);
  },

  setFilter(filter) {
    this.activeFilter = filter;
  },

  setLimit(category, amount) {
    this.spendingLimits[category] = amount;
    storage.saveLimits(this.spendingLimits);
  },

  setTheme(theme) {
    this.theme = theme;
    storage.saveTheme(theme);
  }
};

// ===========================
// Validation Module
// ===========================
const validation = {
  validateItemName(name) {
    // Validate item name (non-empty, non-whitespace)
    if (!name || typeof name !== 'string') {
      return { valid: false, error: 'Item name is required' };
    }
    if (name.trim() === '') {
      return { valid: false, error: 'Item name cannot be empty or whitespace' };
    }
    return { valid: true, error: '' };
  },

  validateAmount(amount) {
    // Validate amount (positive number)
    const numAmount = Number(amount);
    if (isNaN(numAmount)) {
      return { valid: false, error: 'Amount must be a valid number' };
    }
    if (numAmount <= 0) {
      return { valid: false, error: 'Amount must be a positive number' };
    }
    return { valid: true, error: '' };
  },

  validateCategory(category) {
    // Validate category (Food, Transport, Fun)
    const validCategories = ['Food', 'Transport', 'Fun'];
    if (!category || typeof category !== 'string') {
      return { valid: false, error: 'Category is required' };
    }
    if (!validCategories.includes(category)) {
      return { valid: false, error: 'Category must be one of: Food, Transport, Fun' };
    }
    return { valid: true, error: '' };
  },

  validateTransaction(name, amount, category) {
    // Validate all fields
    const nameResult = this.validateItemName(name);
    const amountResult = this.validateAmount(amount);
    const categoryResult = this.validateCategory(category);

    return {
      valid: nameResult.valid && amountResult.valid && categoryResult.valid,
      errors: {
        name: nameResult.error,
        amount: amountResult.error,
        category: categoryResult.error
      }
    };
  }
};

// ===========================
// Render Module
// ===========================
const render = {
  renderTransactionList(transactions) {
    const listElement = document.getElementById('transaction-list');
    if (!listElement) return;

    // Clear existing list
    listElement.innerHTML = '';

    // Get visible transactions (apply filter)
    const visibleTransactions = filters.getVisibleTransactions(transactions, state.activeFilter);

    // Calculate category totals for limit evaluation
    const totals = { Food: 0, Transport: 0, Fun: 0 };
    visibleTransactions.forEach(t => {
      totals[t.category] += t.amount;
    });

    // Get exceeded categories
    const exceededCategories = limits.evaluateLimits(totals, state.spendingLimits);

    // Render each transaction
    visibleTransactions.forEach(transaction => {
      const li = document.createElement('li');

      // Apply exceeded-limit highlight class if applicable
      if (exceededCategories.has(transaction.category)) {
        li.classList.add('exceeded-limit');
      }

      // Create transaction info container
      const infoDiv = document.createElement('div');
      infoDiv.className = 'transaction-info';

      // Item name
      const nameDiv = document.createElement('div');
      nameDiv.className = 'transaction-name';
      nameDiv.textContent = transaction.name;
      infoDiv.appendChild(nameDiv);

      // Meta info (category badge and date)
      const metaDiv = document.createElement('div');
      metaDiv.className = 'transaction-meta';

      // Category badge
      const categoryBadge = document.createElement('span');
      categoryBadge.className = `category-badge ${transaction.category.toLowerCase()}`;
      categoryBadge.textContent = transaction.category;
      metaDiv.appendChild(categoryBadge);

      // Date (locale format)
      const dateSpan = document.createElement('span');
      dateSpan.className = 'transaction-date';
      const date = new Date(transaction.date);
      dateSpan.textContent = date.toLocaleDateString();
      metaDiv.appendChild(dateSpan);

      infoDiv.appendChild(metaDiv);
      li.appendChild(infoDiv);

      // Amount (formatted as currency)
      const amountDiv = document.createElement('div');
      amountDiv.className = 'transaction-amount';
      amountDiv.textContent = `$${transaction.amount.toFixed(2)}`;
      li.appendChild(amountDiv);

      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('data-id', transaction.id);
      li.appendChild(deleteBtn);

      listElement.appendChild(li);
    });
  },

  renderBalance(transactions) {
    const balanceElement = document.getElementById('balance');
    if (!balanceElement) return;

    // Get visible transactions (apply filter)
    const visibleTransactions = filters.getVisibleTransactions(transactions, state.activeFilter);

    // Calculate balance (sum of all visible transaction amounts)
    const balance = visibleTransactions.reduce((sum, t) => sum + t.amount, 0);

    // Update balance element with formatted currency
    balanceElement.textContent = `${balance.toFixed(2)}`;

    // Calculate category totals for chart
    const totals = { Food: 0, Transport: 0, Fun: 0 };
    visibleTransactions.forEach(t => {
      totals[t.category] += t.amount;
    });

    // Update chart
    chart.updateChart(totals);
  },

  clearValidationErrors() {
    // Clear all validation error messages
    const errorElements = ['item-name-error', 'amount-error', 'category-error'];
    errorElements.forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.textContent = '';
      }
    });
  },

  showValidationErrors(errors) {
    // Display validation error messages
    if (errors.name) {
      const nameError = document.getElementById('item-name-error');
      if (nameError) nameError.textContent = errors.name;
    }
    if (errors.amount) {
      const amountError = document.getElementById('amount-error');
      if (amountError) amountError.textContent = errors.amount;
    }
    if (errors.category) {
      const categoryError = document.getElementById('category-error');
      if (categoryError) categoryError.textContent = errors.category;
    }
  }
};

// ===========================
// Chart Module
// ===========================
const chart = {
  instance: null,
  canvas: null,
  fallbackContainer: null,
  isChartAvailable: false,

  init() {
    // Get canvas element
    this.canvas = document.getElementById('spending-chart');
    if (!this.canvas) {
      console.error('Chart canvas element not found');
      return;
    }

    // Check if Chart.js is available
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js not available, using fallback text summary');
      this.isChartAvailable = false;
      this._initFallback();
      return;
    }

    this.isChartAvailable = true;

    // Category colors from CSS variables (matching category badges)
    const categoryColors = {
      Food: '#ff6b6b',      // --color-food
      Transport: '#4ecdc4',  // --color-transport
      Fun: '#ffe66d'         // --color-fun
    };

    // Initialize Chart.js pie chart
    const ctx = this.canvas.getContext('2d');
    this.instance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Food', 'Transport', 'Fun'],
        datasets: [{
          data: [0, 0, 0],
          backgroundColor: [
            categoryColors.Food,
            categoryColors.Transport,
            categoryColors.Fun
          ],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              font: {
                size: 14
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                return `${label}: ${value.toFixed(2)}`;
              }
            }
          }
        }
      }
    });

    // Initialize with placeholder state
    this._renderPlaceholder();
  },

  _initFallback() {
    // Hide canvas and show text summary fallback
    if (this.canvas) {
      this.canvas.style.display = 'none';
    }

    // Create fallback container
    const chartSection = this.canvas ? this.canvas.closest('section') : null;
    if (!chartSection) return;

    this.fallbackContainer = document.createElement('div');
    this.fallbackContainer.className = 'chart-fallback';
    this.fallbackContainer.innerHTML = `
      <p><strong>Spending by Category</strong></p>
      <ul id="chart-fallback-list">
        <li>Food: <span id="fallback-food">0.00</span></li>
        <li>Transport: <span id="fallback-transport">0.00</span></li>
        <li>Fun: <span id="fallback-fun">0.00</span></li>
      </ul>
    `;
    chartSection.appendChild(this.fallbackContainer);
  },

  _renderPlaceholder() {
    // Render placeholder doughnut with equal grey segments and "No data" label
    if (!this.instance) return;

    // Set equal grey segments
    this.instance.data.datasets[0].data = [1, 1, 1];
    this.instance.data.datasets[0].backgroundColor = ['#cccccc', '#cccccc', '#cccccc'];

    // Add center "No data" label using Chart.js plugin
    this.instance.options.plugins.tooltip = { enabled: false };
    
    // Update chart
    this.instance.update();
  },

  _isAllZero(totals) {
    return totals.Food === 0 && totals.Transport === 0 && totals.Fun === 0;
  },

  updateChart(totals) {
    // Update chart with new category totals
    if (!this.isChartAvailable) {
      // Update fallback text summary
      this._updateFallback(totals);
      return;
    }

    if (!this.instance) {
      console.warn('Chart instance not initialized');
      return;
    }

    // Check if all totals are zero
    if (this._isAllZero(totals)) {
      this._renderPlaceholder();
      return;
    }

    // Restore original colors
    const categoryColors = {
      Food: '#ff6b6b',
      Transport: '#4ecdc4',
      Fun: '#ffe66d'
    };

    // Update dataset with actual totals
    this.instance.data.datasets[0].data = [
      totals.Food,
      totals.Transport,
      totals.Fun
    ];
    this.instance.data.datasets[0].backgroundColor = [
      categoryColors.Food,
      categoryColors.Transport,
      categoryColors.Fun
    ];

    // Re-enable tooltips
    this.instance.options.plugins.tooltip = { enabled: true };

    // Update chart
    this.instance.update();
  },

  _updateFallback(totals) {
    // Update fallback text summary with category totals
    const foodSpan = document.getElementById('fallback-food');
    const transportSpan = document.getElementById('fallback-transport');
    const funSpan = document.getElementById('fallback-fun');

    if (foodSpan) foodSpan.textContent = totals.Food.toFixed(2);
    if (transportSpan) transportSpan.textContent = totals.Transport.toFixed(2);
    if (funSpan) funSpan.textContent = totals.Fun.toFixed(2);
  }
};

// ===========================
// Filters Module
// ===========================
const filters = {
  getVisibleTransactions(transactions, activeFilter) {
    // If no filter is active, return all transactions
    if (!activeFilter) {
      return transactions;
    }

    // Filter transactions by month (YYYY-MM prefix)
    return transactions.filter(t => t.date.startsWith(activeFilter));
  },

  applyFilter(filterValue) {
    // Apply month filter and re-render
    state.setFilter(filterValue);
    render.renderTransactionList(state.transactions);
    render.renderBalance(state.transactions);
  },

  clearFilter() {
    // Clear month filter and re-render
    state.setFilter(null);
    
    // Clear the month input value
    const monthInput = document.getElementById('month-filter');
    if (monthInput) {
      monthInput.value = '';
    }
    
    render.renderTransactionList(state.transactions);
    render.renderBalance(state.transactions);
  }
};

// ===========================
// Limits Module
// ===========================
const limits = {
  evaluateLimits(totals, spendingLimits) {
    // Return set of categories that meet or exceed their configured limit
    const exceededCategories = new Set();

    // Check each category
    ['Food', 'Transport', 'Fun'].forEach(category => {
      const limit = spendingLimits[category];
      const total = totals[category];

      // Only highlight if limit is configured and total meets or exceeds it
      if (limit !== null && limit !== undefined && total >= limit) {
        exceededCategories.add(category);
      }
    });

    return exceededCategories;
  },

  updateLimit(category, amount) {
    // Update spending limit and re-render
    state.setLimit(category, amount);
    render.renderTransactionList(state.transactions);
    render.renderBalance(state.transactions);
  }
};

// ===========================
// Theme Module
// ===========================
const theme = {
  applyTheme(themeName) {
    // Apply theme to HTML element
    const htmlElement = document.documentElement;
    if (htmlElement) {
      htmlElement.setAttribute('data-theme', themeName);
    }
  },

  toggleTheme() {
    // Toggle between light and dark theme
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    state.setTheme(newTheme);
    this.applyTheme(newTheme);
  },

  initTheme() {
    // Initialize theme from localStorage
    const savedTheme = state.theme;
    this.applyTheme(savedTheme);
  }
};

// ===========================
// Events Module
// ===========================
const events = {
  registerFormSubmit() {
    // Register transaction form submit handler
    const form = document.getElementById('transaction-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Clear previous validation errors
      render.clearValidationErrors();

      // Get form values
      const nameInput = document.getElementById('item-name');
      const amountInput = document.getElementById('amount');
      const categoryInput = document.getElementById('category');

      const name = nameInput ? nameInput.value : '';
      const amount = amountInput ? amountInput.value : '';
      const category = categoryInput ? categoryInput.value : '';

      // Validate input
      const validationResult = validation.validateTransaction(name, amount, category);

      if (!validationResult.valid) {
        // Display validation errors
        render.showValidationErrors(validationResult.errors);
        return;
      }

      // Generate UUID (with fallback)
      let id;
      if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        id = crypto.randomUUID();
      } else {
        // Fallback: Date.now() + random string
        id = Date.now().toString() + Math.random().toString(36).slice(2);
      }

      // Create transaction object
      const transaction = {
        id: id,
        name: name.trim(),
        amount: Number(amount),
        category: category,
        date: new Date().toISOString().split('T')[0] // YYYY-MM-DD format
      };

      // Add transaction to state
      state.addTransaction(transaction);

      // Reset form
      form.reset();

      // Re-render UI
      render.renderTransactionList(state.transactions);
      render.renderBalance(state.transactions);
      console.log('Transaction added:', transaction);
    });
  },

  registerDeleteButtons() {
    // Register delete button click handlers using event delegation
    const transactionList = document.getElementById('transaction-list');
    if (!transactionList) return;

    transactionList.addEventListener('click', (e) => {
      // Check if clicked element is a delete button
      if (e.target && e.target.classList.contains('delete-btn')) {
        const transactionId = e.target.getAttribute('data-id');
        if (transactionId) {
          // Delete transaction from state
          state.deleteTransaction(transactionId);

          // Re-render UI
          render.renderTransactionList(state.transactions);
          render.renderBalance(state.transactions);
          console.log('Transaction deleted:', transactionId);
        }
      }
    });
  },

  registerMonthFilter() {
    // Register month filter change handler
    const monthInput = document.getElementById('month-filter');
    if (monthInput) {
      monthInput.addEventListener('change', (e) => {
        const filterValue = e.target.value; // Format: "YYYY-MM"
        if (filterValue) {
          filters.applyFilter(filterValue);
          console.log('Month filter applied:', filterValue);
        } else {
          filters.clearFilter();
          console.log('Month filter cleared');
        }
      });
    }

    // Register clear filter button handler
    const clearButton = document.getElementById('clear-filter');
    if (clearButton) {
      clearButton.addEventListener('click', () => {
        filters.clearFilter();
        console.log('Month filter cleared via button');
      });
    }
  },

  registerLimitInputs() {
    // Register spending limit input handlers
    const limitInputs = {
      'limit-food': 'Food',
      'limit-transport': 'Transport',
      'limit-fun': 'Fun'
    };

    Object.entries(limitInputs).forEach(([inputId, category]) => {
      const input = document.getElementById(inputId);
      if (input) {
        // Load initial value from state
        const savedLimit = state.spendingLimits[category];
        if (savedLimit !== null && savedLimit !== undefined) {
          input.value = savedLimit;
        }

        // Register change handler
        input.addEventListener('input', (e) => {
          const value = e.target.value;
          
          // If empty, set limit to null (no limit)
          if (value === '' || value === null || value === undefined) {
            limits.updateLimit(category, null);
            console.log(`${category} limit cleared`);
          } else {
            // Parse as number and update limit
            const numValue = Number(value);
            if (!isNaN(numValue) && numValue >= 0) {
              limits.updateLimit(category, numValue);
              console.log(`${category} limit set to ${numValue}`);
            }
          }
        });
      }
    });
  },

  registerThemeToggle() {
    // Register theme toggle button handler
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        theme.toggleTheme();
        console.log('Theme toggled to:', state.theme);
      });
    }
  },

  registerAll() {
    this.registerFormSubmit();
    this.registerDeleteButtons();
    this.registerMonthFilter();
    this.registerLimitInputs();
    this.registerThemeToggle();
  }
};

// ===========================
// App Initialization
// ===========================
function init() {
  // Initialize state from localStorage
  state.init();

  // Initialize and apply theme
  theme.initTheme();

  // Initialize chart
  chart.init();

  // Render initial UI
  render.renderTransactionList(state.transactions);
  render.renderBalance(state.transactions);

  // Register event listeners
  events.registerAll();

  console.log('Expense & Budget Visualizer loaded');
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', init);
