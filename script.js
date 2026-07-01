const yearElement = document.getElementById('year');
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = data.get('name')?.toString().trim() || 'there';

    formStatus.textContent = `Thank you, ${name}. Your message has been prepared for KADX.`;
    contactForm.reset();
  });
}

const storageKey = 'kadxEditorState';
const orderKey = 'kadxEditorOrder';
const themeStorageKey = 'kadxEditorTheme';
const fontStorageKey = 'kadxEditorFont';
const pageStorageKey = 'kadxPages';
const toggleEditor = document.getElementById('toggleEditor');
const closeEditor = document.getElementById('closeEditor');
const editorPanel = document.getElementById('editorPanel');
const editableSelect = document.getElementById('editableSelect');
const editableText = document.getElementById('editableText');
const fontSizeSlider = document.getElementById('fontSizeSlider');
const fontSizeValue = document.getElementById('fontSizeValue');
const applyTextButton = document.getElementById('applyText');
const resetContentButton = document.getElementById('resetContent');
const logoUpload = document.getElementById('logoUpload');
const themePrimary = document.getElementById('themePrimary');
const themeSecondary = document.getElementById('themeSecondary');
const themeBackground = document.getElementById('themeBackground');
const applyThemeButton = document.getElementById('applyTheme');
const exportButton = document.getElementById('exportSite');
const publishButton = document.getElementById('publishSite');
const createPageButton = document.getElementById('createPage');
const deletePageButton = document.getElementById('deletePage');
const pageTitleInput = document.getElementById('pageTitleInput');
const pageParentSelect = document.getElementById('pageParentSelect');
const pageIconInput = document.getElementById('pageIconInput');
const pageManagerList = document.getElementById('pageManagerList');
const siteNavLinks = document.getElementById('siteNavLinks');
const contentSections = document.getElementById('contentSections');
let selectedPageId = '';
const editableElements = Array.from(document.querySelectorAll('[data-key]'));
const logoImage = document.getElementById('logoImage');
const logoMark = document.getElementById('logoMark');
const fontSelector = document.getElementById('fontSelector');
const heroDropZone = document.getElementById('heroDropZone');
const heroImage = document.getElementById('heroImage');

const defaultValues = {
  logoText: 'KADX',
  heroTitle: 'Practical support for your next milestone.',
  heroText: 'KADX - Consultancy & Services helps businesses move forward with clear guidance, dependable delivery, and solutions tailored to real-world needs.',
  heroCardTitle: 'Why clients choose KADX',
  aboutHeading: 'Supporting organizations with clarity and confidence.',
  aboutText: 'KADX - Consultancy & Services brings together practical expertise and responsive support to help clients solve challenges, improve operations, and move forward with confidence.',
  servicesHeading: 'Tailored support for evolving business needs.',
  contactHeading: 'Let’s discuss how we can support your goals.',
  contactText: 'Reach out to KADX - Consultancy & Services for inquiries, consultations, or service requests.',
  footerText: 'KADX - Consultancy & Services. All rights reserved.'
};

const defaultTheme = {
  primary: '#2563eb',
  secondary: '#7c3aed',
  background: '#f8fafc',
  logoData: '',
  font: 'Inter, sans-serif',
  heroImageData: ''
};

function getSavedState() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '{}');
  } catch (error) {
    return {};
  }
}

function getSavedTheme() {
  try {
    return JSON.parse(localStorage.getItem(themeStorageKey) || '{}');
  } catch (error) {
    return {};
  }
}

function getSavedFont() {
  return localStorage.getItem(fontStorageKey) || 'Inter, sans-serif';
}

function getSavedPages() {
  try {
    return JSON.parse(localStorage.getItem(pageStorageKey) || '[]');
  } catch (error) {
    return [];
  }
}

function renderSiteNavigation() {
  const nav = document.getElementById('siteNavLinks');
  if (!nav) return;

  const pages = getSavedPages();
  nav.innerHTML = '';

  const staticLinks = [
    { href: 'index.html', text: 'Home' },
    { href: 'about.html', text: 'About Us' },
    { href: 'privacy-policy.html', text: 'Privacy Policy' },
    { href: '#contact', text: 'Contact' }
  ];

  staticLinks.forEach((entry) => {
    const link = document.createElement('a');
    link.href = entry.href;
    link.textContent = entry.text;
    nav.appendChild(link);
  });

  const appendPageBranch = (parentId, container) => {
    const children = pages.filter((page) => page.parentId === parentId);
    if (!children.length) return;

    const list = document.createElement('ul');
    list.className = 'nav-tree';

    children.forEach((page) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `${page.slug}.html`;
      link.textContent = `${page.icon || '📄'} ${page.title}`;
      link.className = 'nav-link';
      item.appendChild(link);
      appendPageBranch(page.id, item);
      list.appendChild(item);
    });

    container.appendChild(list);
  };

  appendPageBranch('', nav);
}

function applyState(state) {
  editableElements.forEach((element) => {
    const key = element.getAttribute('data-key');
    const value = state[key] ?? defaultValues[key] ?? element.textContent.trim();
    element.textContent = value;
  });
}

function saveState() {
  const state = {};
  editableElements.forEach((element) => {
    state[element.getAttribute('data-key')] = element.textContent.trim();
  });
  localStorage.setItem(storageKey, JSON.stringify(state));
  if (contentSections) {
    const order = Array.from(contentSections.querySelectorAll('.content-section')).map((section) => section.getAttribute('data-section-id'));
    localStorage.setItem(orderKey, JSON.stringify(order));
  }
}

function saveThemeState() {
  const themeState = {
    primary: themePrimary?.value || defaultTheme.primary,
    secondary: themeSecondary?.value || defaultTheme.secondary,
    background: themeBackground?.value || defaultTheme.background,
    logoData: logoImage?.src || '',
    font: fontSelector?.value || defaultTheme.font,
    heroImageData: heroImage?.src || ''
  };
  localStorage.setItem(themeStorageKey, JSON.stringify(themeState));
  if (fontSelector) localStorage.setItem(fontStorageKey, fontSelector.value);
}

function applyThemeState(theme = {}) {
  const resolved = { ...defaultTheme, ...theme };
  document.documentElement.style.setProperty('--accent', resolved.primary);
  document.documentElement.style.setProperty('--accent-2', resolved.secondary);
  document.documentElement.style.setProperty('--bg', resolved.background);
  document.documentElement.style.setProperty('--surface-2', `${resolved.background}dd`);
  document.body.style.background = `linear-gradient(135deg, #ffffff 0%, ${resolved.background} 60%, #eef2ff 100%)`;
  document.body.style.fontFamily = resolved.font || defaultTheme.font;

  if (themePrimary) themePrimary.value = resolved.primary;
  if (themeSecondary) themeSecondary.value = resolved.secondary;
  if (themeBackground) themeBackground.value = resolved.background;
  if (fontSelector) fontSelector.value = resolved.font || defaultTheme.font;

  if (logoImage) {
    if (resolved.logoData) {
      logoImage.src = resolved.logoData;
      logoImage.classList.add('is-visible');
      logoMark?.classList.add('is-hidden');
    } else {
      logoImage.removeAttribute('src');
      logoImage.classList.remove('is-visible');
      logoMark?.classList.remove('is-hidden');
    }
  }

  if (heroImage) {
    if (resolved.heroImageData) {
      heroImage.src = resolved.heroImageData;
      heroImage.classList.add('is-visible');
    } else {
      heroImage.removeAttribute('src');
      heroImage.classList.remove('is-visible');
    }
  }
}

function restoreDefaults() {
  localStorage.removeItem(storageKey);
  localStorage.removeItem(orderKey);
  localStorage.removeItem(themeStorageKey);
  localStorage.removeItem(fontStorageKey);
  applyState(defaultValues);
  applyThemeState(defaultTheme);
  saveState();
  saveThemeState();
  populateSelect();
  updateEditorValue();
}

function populateSelect() {
  editableSelect.innerHTML = '';
  editableElements.forEach((element) => {
    const option = document.createElement('option');
    option.value = element.getAttribute('data-key');
    option.textContent = element.getAttribute('data-label') || element.getAttribute('data-key');
    editableSelect.appendChild(option);
  });
}

function updateEditorValue() {
  const selectedKey = editableSelect.value;
  const target = editableElements.find((element) => element.getAttribute('data-key') === selectedKey);
  if (!target) return;
  editableText.innerHTML = target.innerHTML.trim();
  const size = target.style.fontSize || '';
  const numeric = size ? parseInt(size, 10) : 16;
  if (fontSizeSlider) fontSizeSlider.value = numeric;
  if (fontSizeValue) fontSizeValue.textContent = `${numeric}px`;
}

function renderPageManager() {
  const pages = getSavedPages();
  if (!pageManagerList) return;

  pageManagerList.innerHTML = '';
  if (!pages.length) {
    pageManagerList.innerHTML = '<p class="editor-help">No custom pages yet.</p>';
    return;
  }

  const fragment = document.createDocumentFragment();
  pages.forEach((page) => {
    const row = document.createElement('div');
    row.className = 'page-manager-item';
    row.innerHTML = `<span>${page.icon || '📄'} ${page.title}</span><button type="button" data-page-id="${page.id}">Open</button>`;
    fragment.appendChild(row);
  });
  pageManagerList.appendChild(fragment);
}

function setSelectedPage(pageId) {
  selectedPageId = pageId;
  const pages = getSavedPages();
  const selectedPage = pages.find((page) => page.id === pageId);
  if (selectedPage) {
    if (pageTitleInput) pageTitleInput.value = selectedPage.title;
    if (pageParentSelect) pageParentSelect.value = selectedPage.parentId || '';
    if (pageIconInput) pageIconInput.value = selectedPage.icon || '';
  }
}

function populateParentSelect() {
  if (!pageParentSelect) return;
  const pages = getSavedPages();
  pageParentSelect.innerHTML = '<option value="">Top level</option>';
  pages.forEach((page) => {
    const option = document.createElement('option');
    option.value = page.id;
    option.textContent = `${page.icon || '📄'} ${page.title}`;
    pageParentSelect.appendChild(option);
  });
}

function setActivePage(pageId) {
  const pages = getSavedPages();
  const selectedPage = pages.find((page) => page.id === pageId);
  if (!selectedPage) return;
  setSelectedPage(pageId);
  window.location.href = `${selectedPage.slug}.html`;
}

function setupDragAndDrop() {
  if (!contentSections) return;

  const sections = Array.from(contentSections.querySelectorAll('.content-section'));
  let draggedId = null;

  sections.forEach((section) => {
    section.addEventListener('dragstart', (event) => {
      draggedId = section.getAttribute('data-section-id');
      section.classList.add('dragging');
      event.dataTransfer.effectAllowed = 'move';
    });

    section.addEventListener('dragend', () => {
      section.classList.remove('dragging');
      draggedId = null;
      sections.forEach((item) => item.classList.remove('drop-target'));
    });

    section.addEventListener('dragover', (event) => {
      event.preventDefault();
      section.classList.add('drop-target');
    });

    section.addEventListener('dragleave', () => {
      section.classList.remove('drop-target');
    });

    section.addEventListener('drop', (event) => {
      event.preventDefault();
      section.classList.remove('drop-target');
      if (!draggedId || draggedId === section.getAttribute('data-section-id')) return;

      const draggedSection = contentSections.querySelector(`.content-section[data-section-id="${draggedId}"]`);
      if (draggedSection) {
        contentSections.insertBefore(draggedSection, section);
        saveState();
      }
    });
  });
}

if (toggleEditor && closeEditor && editorPanel) {
  toggleEditor.addEventListener('click', () => {
    const loggedIn = localStorage.getItem('kadxAdminLoggedIn') === 'true';
    if (!loggedIn) {
      window.location.href = 'admin-login.html?redirect=index.html';
      return;
    }
    editorPanel.classList.toggle('is-open');
  });

  closeEditor.addEventListener('click', () => {
    editorPanel.classList.remove('is-open');
  });
}

if (editableSelect && editableText && applyTextButton && resetContentButton) {
  populateSelect();
  editableSelect.addEventListener('change', updateEditorValue);
  applyTextButton.addEventListener('click', () => {
    const selectedKey = editableSelect.value;
    const target = editableElements.find((element) => element.getAttribute('data-key') === selectedKey);
    if (target) {
      target.innerHTML = editableText.innerHTML.trim();
      if (fontSizeSlider) target.style.fontSize = `${fontSizeSlider.value}px`;
      saveState();
    }
  });

  resetContentButton.addEventListener('click', restoreDefaults);
}

Array.from(document.querySelectorAll('.editor-toolbar button[data-command]')).forEach((button) => {
  button.addEventListener('click', () => {
    editableText?.focus();
    const command = button.getAttribute('data-command');
    if (command === 'createLink') {
      const url = window.prompt('Enter link URL', 'https://');
      if (url) {
        document.execCommand('createLink', false, url);
      }
    } else {
      document.execCommand(command, false, null);
    }
  });
});

if (fontSizeSlider && fontSizeValue) {
  fontSizeSlider.addEventListener('input', () => {
    const value = fontSizeSlider.value;
    fontSizeValue.textContent = `${value}px`;
  });
}

if (pageManagerList) {
  pageManagerList.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-page-id]');
    if (button) {
      setActivePage(button.getAttribute('data-page-id'));
    }
  });
}

if (logoUpload) {
  logoUpload.addEventListener('change', (event) => {
    const [file] = event.target.files || [];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (logoImage) {
        logoImage.src = dataUrl;
        logoImage.classList.add('is-visible');
        logoMark?.classList.add('is-hidden');
      }
      if (themePrimary) {
        const themeState = getSavedTheme();
        themeState.logoData = dataUrl;
        localStorage.setItem(themeStorageKey, JSON.stringify(themeState));
      }
    };
    reader.readAsDataURL(file);
  });
}

if (applyThemeButton) {
  applyThemeButton.addEventListener('click', () => {
    const themeState = {
      primary: themePrimary?.value || defaultTheme.primary,
      secondary: themeSecondary?.value || defaultTheme.secondary,
      background: themeBackground?.value || defaultTheme.background,
      logoData: logoImage?.src || '',
      font: fontSelector?.value || defaultTheme.font,
      heroImageData: heroImage?.src || ''
    };
    applyThemeState(themeState);
    saveThemeState();
  });
}

if (heroDropZone && heroImage) {
  const handleImageDrop = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      heroImage.src = reader.result;
      heroImage.classList.add('is-visible');
      const themeState = getSavedTheme();
      themeState.heroImageData = reader.result;
      localStorage.setItem(themeStorageKey, JSON.stringify(themeState));
    };
    reader.readAsDataURL(file);
  };

  heroDropZone.addEventListener('dragover', (event) => {
    event.preventDefault();
    heroDropZone.classList.add('drag-over');
  });

  heroDropZone.addEventListener('dragleave', () => {
    heroDropZone.classList.remove('drag-over');
  });

  heroDropZone.addEventListener('drop', (event) => {
    event.preventDefault();
    heroDropZone.classList.remove('drag-over');
    const [file] = event.dataTransfer?.files || [];
    handleImageDrop(file);
  });

  heroDropZone.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (event) => handleImageDrop(event.target.files?.[0]);
    input.click();
  });
}

if (publishButton) {
  publishButton.addEventListener('click', () => {
    const htmlContent = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>KADX Published Site</title><style>${document.querySelector('style')?.textContent || ''}</style></head><body>${document.body.innerHTML}</body></html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kadx-publish.html';
    link.click();
    URL.revokeObjectURL(url);
    alert('Publish package ready. Upload this HTML file to Netlify, Vercel, or GitHub Pages as a static site.');
  });
}

if (createPageButton && pageTitleInput) {
  createPageButton.addEventListener('click', async () => {
    const pageName = pageTitleInput.value.trim();
    if (!pageName) {
      alert('Please enter a page name.');
      return;
    }

    const slug = pageName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (!slug) {
      alert('Please enter a valid page name.');
      return;
    }

    const response = await fetch('/create-page', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: pageName,
        slug,
        icon: pageIconInput?.value.trim() || '📄',
        parentId: pageParentSelect?.value || ''
      })
    });

    if (!response.ok) {
      throw new Error('Page creation failed');
    }

    const pages = getSavedPages();
    const page = {
      id: `${slug}-${Date.now()}`,
      title: pageName,
      slug,
      icon: pageIconInput?.value.trim() || '📄',
      parentId: pageParentSelect?.value || ''
    };

    const nextPages = [...pages, page];
    localStorage.setItem(pageStorageKey, JSON.stringify(nextPages));

    pageTitleInput.value = '';
    if (pageIconInput) pageIconInput.value = '';
    if (pageParentSelect) pageParentSelect.value = '';
    renderPageManager();
    populateParentSelect();
    renderSiteNavigation();
    alert(`Page created: ${slug}.html`);
  });
}

if (deletePageButton) {
  deletePageButton.addEventListener('click', async () => {
    const pages = getSavedPages();
    const selectedId = selectedPageId || pageParentSelect?.value;
    if (!selectedId) {
      alert('Choose a page in the manager or parent list to delete.');
      return;
    }

    const selectedPage = pages.find((page) => page.id === selectedId);
    if (!selectedPage) {
      alert('The selected page could not be found.');
      return;
    }

    try {
      const response = await fetch('/delete-page', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: selectedPage.slug })
      });

      if (!response.ok) {
        throw new Error('Page deletion failed');
      }

      const remainingPages = pages.filter((page) => page.id !== selectedId);
      localStorage.setItem(pageStorageKey, JSON.stringify(remainingPages));
      selectedPageId = '';
      renderPageManager();
      populateParentSelect();
      renderSiteNavigation();
      alert('Page deleted from the manager.');
    } catch (error) {
      console.error(error);
      alert('Could not delete the page.');
    }
  });
}

if (exportButton) {
  exportButton.addEventListener('click', async () => {
    try {
      const response = await fetch('styles.css');
      const cssText = await response.text();
      const root = document.documentElement.cloneNode(true);
      const head = root.querySelector('head');
      const stylesheetLink = head.querySelector('link[rel="stylesheet"]');
      if (stylesheetLink) stylesheetLink.remove();
      const styleTag = document.createElement('style');
      styleTag.textContent = `:root { --accent: ${themePrimary?.value || defaultTheme.primary}; --accent-2: ${themeSecondary?.value || defaultTheme.secondary}; --bg: ${themeBackground?.value || defaultTheme.background}; --surface: #ffffff; --surface-2: ${themeBackground?.value || defaultTheme.background}; --text: #0f172a; --muted: #475569; --border: rgba(15, 23, 42, 0.12); }
      body { background: linear-gradient(135deg, #ffffff 0%, ${themeBackground?.value || defaultTheme.background} 60%, #eef2ff 100%); }
      ${cssText}`;
      head.appendChild(styleTag);

      const body = root.querySelector('body');
      body.querySelector('#toggleEditor')?.remove();
      body.querySelector('#editorPanel')?.remove();
      body.querySelector('script[src="script.js"]')?.remove();

      const htmlContent = `<!DOCTYPE html>${root.outerHTML}`;
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'kadx-website-export.html';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert('Export failed. Please try again.');
    }
  });
}

const savedState = getSavedState();
const savedTheme = getSavedTheme();
applyState(savedState);
applyThemeState(savedTheme);
saveThemeState();
renderPageManager();
populateParentSelect();
renderSiteNavigation();

Array.from(document.querySelectorAll('.content-section')).forEach((section) => {
  const resizeHandle = document.createElement('div');
  resizeHandle.className = 'resize-handle';
  resizeHandle.setAttribute('title', 'Resize section');
  section.appendChild(resizeHandle);
  resizeHandle.addEventListener('mousedown', (event) => {
    event.preventDefault();
    const startHeight = section.offsetHeight;
    const startY = event.clientY;
    const onMove = (moveEvent) => {
      const nextHeight = Math.max(180, startHeight + (moveEvent.clientY - startY));
      section.style.minHeight = `${nextHeight}px`;
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });
});
setupDragAndDrop();

if (editableSelect) {
  updateEditorValue();
}

try {
  if (contentSections) {
    const savedOrder = JSON.parse(localStorage.getItem(orderKey) || '[]');
    if (savedOrder.length) {
      const sections = Array.from(contentSections.querySelectorAll('.content-section'));
      const orderMap = new Map(sections.map((section, index) => [section.getAttribute('data-section-id'), index]));
      const ordered = [...savedOrder].sort((a, b) => (orderMap.get(a) ?? 0) - (orderMap.get(b) ?? 0));
      ordered.forEach((sectionId) => {
        const section = contentSections.querySelector(`.content-section[data-section-id="${sectionId}"]`);
        if (section) {
          contentSections.appendChild(section);
        }
      });
    }
  }
} catch (error) {
  console.error(error);
}
