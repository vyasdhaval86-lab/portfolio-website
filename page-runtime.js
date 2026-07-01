(function () {
  const nav = document.getElementById('siteNavLinks');
  if (!nav) return;

  const pages = JSON.parse(localStorage.getItem('kadxPages') || '[]');
  const makeLink = (page) => {
    const link = document.createElement('a');
    link.href = `${page.slug}.html`;
    link.textContent = `${page.icon || '📄'} ${page.title}`;
    return link;
  };

  const staticLinks = [
    { href: 'index.html', text: 'Home' },
    { href: 'about.html', text: 'About Us' },
    { href: 'privacy-policy.html', text: 'Privacy Policy' },
    { href: 'index.html#contact', text: 'Contact' }
  ];

  staticLinks.forEach((entry) => {
    const link = document.createElement('a');
    link.href = entry.href;
    link.textContent = entry.text;
    nav.appendChild(link);
  });

  const renderChildren = (parentId, container) => {
    const children = pages.filter((page) => page.parentId === parentId);
    if (!children.length) return;

    const list = document.createElement('ul');
    list.className = 'nav-tree';
    children.forEach((page) => {
      const item = document.createElement('li');
      item.appendChild(makeLink(page));
      renderChildren(page.id, item);
      list.appendChild(item);
    });
    container.appendChild(list);
  };

  const rootItems = pages.filter((page) => !page.parentId);
  const list = document.createElement('ul');
  list.className = 'nav-tree';
  rootItems.forEach((page) => {
    const item = document.createElement('li');
    item.appendChild(makeLink(page));
    renderChildren(page.id, item);
    list.appendChild(item);
  });

  nav.appendChild(list);
})();
