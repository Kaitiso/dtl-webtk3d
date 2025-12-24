// Force enable scrolling with JavaScript
(function() {
  'use strict';
  
  function forceEnableScroll() {
    // Force enable scroll on html and body
    const html = document.documentElement;
    const body = document.body;
    
    if (html) {
      html.style.setProperty('overflow-y', 'auto', 'important');
      html.style.setProperty('overflow-x', 'hidden', 'important');
      html.style.setProperty('scrollbar-width', 'thin', 'important');
      html.style.setProperty('-ms-overflow-style', 'auto', 'important');
    }
    
    if (body) {
      body.style.setProperty('overflow-y', 'auto', 'important');
      body.style.setProperty('overflow-x', 'hidden', 'important');
      body.style.setProperty('scrollbar-width', 'thin', 'important');
      body.style.setProperty('-ms-overflow-style', 'auto', 'important');
    }
    
    // Force enable scroll on all page containers
    const containers = [
      '.dashboard-container',
      '.my-dashboard-container',
      '.my-projects-container',
      '.projects-page',
      '.assets',
      '.home-container',
      '.coding-container',
      '.admin-users',
      '.admin-revenue',
      '.profile-page',
      '.mdash',
      '.page-content'
    ];
    
    containers.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        element.style.setProperty('overflow-y', 'auto', 'important');
        element.style.setProperty('scrollbar-width', 'thin', 'important');
        element.style.setProperty('-ms-overflow-style', 'auto', 'important');
      });
    });
  }
  
  // Run immediately
  forceEnableScroll();
  
  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', forceEnableScroll);
  }
  
  // Run when page is fully loaded
  window.addEventListener('load', forceEnableScroll);
  
  // Run periodically to override any dynamic CSS changes
  setInterval(forceEnableScroll, 1000);
  
  // Run when route changes (for SPA)
  let currentPath = window.location.pathname;
  setInterval(() => {
    if (window.location.pathname !== currentPath) {
      currentPath = window.location.pathname;
      setTimeout(forceEnableScroll, 100);
    }
  }, 500);
  
})();