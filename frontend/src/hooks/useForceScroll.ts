import { useEffect } from 'react';

export const useForceScroll = () => {
  useEffect(() => {
    const forceScroll = () => {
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
      
      // Force enable scroll on current page container
      const containers = document.querySelectorAll(`
        .dashboard-container,
        .my-dashboard-container,
        .my-projects-container,
        .projects-page,
        .assets,
        .home-container,
        .coding-container,
        .admin-users,
        .admin-revenue,
        .profile-page,
        .mdash,
        .page-content
      `);
      
      containers.forEach(element => {
        if (element instanceof HTMLElement) {
          element.style.setProperty('overflow-y', 'auto', 'important');
          element.style.setProperty('scrollbar-width', 'thin', 'important');
          element.style.setProperty('-ms-overflow-style', 'auto', 'important');
        }
      });
    };
    
    // Force scroll immediately
    forceScroll();
    
    // Force scroll after a short delay to override any CSS
    const timeouts = [
      setTimeout(forceScroll, 100),
      setTimeout(forceScroll, 500),
      setTimeout(forceScroll, 1000)
    ];
    
    return () => {
      timeouts.forEach(timeout => clearTimeout(timeout));
    };
  }, []);
};