// DOM Elements
const cookieCountEl = document.getElementById('cookieCount');
const exportAllBtn = document.getElementById('exportAllBtn');
const importBtn = document.getElementById('importBtn');
const exportFilteredBtn = document.getElementById('exportFilteredBtn');
const fileInput = document.getElementById('fileInput');
const statusEl = document.getElementById('status');
const includeDomainsInput = document.getElementById('includeDomains');
const excludeDomainsInput = document.getElementById('excludeDomains');

// Initialize
updateCookieCount();

// Event Listeners
exportAllBtn.addEventListener('click', exportAllCookies);
importBtn.addEventListener('click', () => fileInput.click());
exportFilteredBtn.addEventListener('click', exportFilteredCookies);
fileInput.addEventListener('change', handleFileSelect);

/**
 * Update the cookie count display
 */
async function updateCookieCount() {
  try {
    const cookies = await chrome.cookies.getAll({});
    cookieCountEl.textContent = `Total Cookies: ${cookies.length.toLocaleString()}`;
  } catch (error) {
    cookieCountEl.textContent = 'Error loading cookies';
    console.error('Error getting cookies:', error);
  }
}

/**
 * Export all cookies to a JSON file
 */
async function exportAllCookies() {
  try {
    const cookies = await chrome.cookies.getAll({});

    if (cookies.length === 0) {
      showStatus('No cookies to export', 'info');
      return;
    }

    const exportData = {
      exportDate: new Date().toISOString(),
      version: 1,
      totalCookies: cookies.length,
      cookies: cookies
    };

    downloadJSON(exportData, `cookies-${Date.now()}.json`);
    showStatus(`Successfully exported ${cookies.length.toLocaleString()} cookies`, 'success');
  } catch (error) {
    showStatus(`Error exporting cookies: ${error.message}`, 'error');
    console.error('Export error:', error);
  }
}

/**
 * Export filtered cookies based on include/exclude domains
 */
async function exportFilteredCookies() {
  try {
    const allCookies = await chrome.cookies.getAll({});
    const includeDomains = parseDomainsInput(includeDomainsInput.value);
    const excludeDomains = parseDomainsInput(excludeDomainsInput.value);

    if (includeDomains.length === 0 && excludeDomains.length === 0) {
      showStatus('Please enter domains to filter', 'info');
      return;
    }

    const filteredCookies = filterCookies(allCookies, includeDomains, excludeDomains);

    if (filteredCookies.length === 0) {
      showStatus('No cookies match the filter criteria', 'info');
      return;
    }

    const exportData = {
      exportDate: new Date().toISOString(),
      version: 1,
      totalCookies: filteredCookies.length,
      filters: {
        include: includeDomains,
        exclude: excludeDomains
      },
      cookies: filteredCookies
    };

    downloadJSON(exportData, `cookies-filtered-${Date.now()}.json`);
    showStatus(
      `Exported ${filteredCookies.length.toLocaleString()} of ${allCookies.length.toLocaleString()} cookies`,
      'success'
    );
  } catch (error) {
    showStatus(`Error exporting filtered cookies: ${error.message}`, 'error');
    console.error('Export filtered error:', error);
  }
}

/**
 * Handle file selection for import
 */
function handleFileSelect(event) {
  const file = event.target.files[0];
  if (file) {
    importCookies(file);
  }
  // Reset file input
  fileInput.value = '';
}

/**
 * Import cookies from a JSON file
 */
async function importCookies(file) {
  try {
    const fileContent = await readFileAsText(file);
    const data = JSON.parse(fileContent);

    if (!data.cookies || !Array.isArray(data.cookies)) {
      showStatus('Invalid cookie file format', 'error');
      return;
    }

    const cookies = data.cookies;
    let successCount = 0;
    let failCount = 0;

    showStatus(`Importing ${cookies.length.toLocaleString()} cookies...`, 'info');

    for (const cookie of cookies) {
      try {
        await setCookie(cookie);
        successCount++;
      } catch (error) {
        failCount++;
        console.warn(`Failed to set cookie ${cookie.name}:`, error.message);
      }
    }

    const message = failCount > 0
      ? `Imported ${successCount.toLocaleString()} of ${cookies.length.toLocaleString()} cookies (${failCount} failed)`
      : `Successfully imported ${successCount.toLocaleString()} cookies`;

    showStatus(message, failCount > 0 ? 'info' : 'success');

    // Update cookie count after import
    setTimeout(updateCookieCount, 500);
  } catch (error) {
    if (error instanceof SyntaxError) {
      showStatus('Invalid cookie file format', 'error');
    } else {
      showStatus(`Error importing cookies: ${error.message}`, 'error');
    }
    console.error('Import error:', error);
  }
}

/**
 * Set a single cookie using Chrome API
 */
async function setCookie(cookie) {
  // Construct URL from domain and path
  const protocol = cookie.secure ? 'https:' : 'http:';
  const domain = cookie.domain.startsWith('.') ? cookie.domain.substring(1) : cookie.domain;
  const path = cookie.path || '/';
  const url = `${protocol}//${domain}${path}`;

  const cookieDetails = {
    url: url,
    name: cookie.name,
    value: cookie.value,
    domain: cookie.domain,
    path: path,
    secure: cookie.secure || false,
    sameSite: cookie.sameSite || 'Lax'
  };

  // Only add expirationDate if it exists and is in the future
  if (cookie.expirationDate && cookie.expirationDate > Date.now() / 1000) {
    cookieDetails.expirationDate = cookie.expirationDate;
  }

  await chrome.cookies.set(cookieDetails);
}

/**
 * Filter cookies based on include/exclude domain lists
 */
function filterCookies(cookies, includeDomains, excludeDomains) {
  let filtered = cookies;

  // Apply include filter
  if (includeDomains.length > 0) {
    filtered = filtered.filter(cookie =>
      includeDomains.some(domain => cookie.domain.includes(domain))
    );
  }

  // Apply exclude filter
  if (excludeDomains.length > 0) {
    filtered = filtered.filter(cookie =>
      !excludeDomains.some(domain => cookie.domain.includes(domain))
    );
  }

  return filtered;
}

/**
 * Parse comma-separated domains input
 */
function parseDomainsInput(input) {
  if (!input || !input.trim()) {
    return [];
  }
  return input
    .split(',')
    .map(domain => domain.trim())
    .filter(domain => domain.length > 0);
}

/**
 * Download data as JSON file
 */
function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Read file as text
 */
function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

/**
 * Show status message
 */
function showStatus(message, type = 'info') {
  statusEl.textContent = message;
  statusEl.className = `status show ${type}`;

  // Auto-hide after 5 seconds for success messages
  if (type === 'success') {
    setTimeout(() => {
      statusEl.classList.remove('show');
    }, 5000);
  }
}
