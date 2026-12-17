import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { profile } from '../data/profile';

// index.html holds the homepage defaults; capture them before any page overrides them.
const defaultTitle = document.title;
const descriptionTag = document.querySelector('meta[name="description"]');
const defaultDescription = descriptionTag?.getAttribute('content') ?? '';

/** Sets the tab title, meta description and canonical URL for the current page. No arguments = homepage defaults. */
export function usePageMeta(title?: string, description?: string) {
  const { pathname } = useLocation();

  // Syncs document <head> (outside React's tree) with the current route.
  useEffect(() => {
    document.title = title ? `${title} | ${profile.name}` : defaultTitle;
    descriptionTag?.setAttribute('content', description || defaultDescription);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${profile.siteUrl}${pathname}`);
  }, [title, description, pathname]);
}
