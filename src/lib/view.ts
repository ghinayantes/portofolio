/** Pages that come in both layouts: the home page, each project page and education (the compact home links to its transcript). Every other page belongs to the full site. */
export const COMPACT_PATH = /^\/(?:en|id)(?:\/project\/[^/]+|\/education)?\/?$/
export const hasCompactView = (pathname: string): boolean => COMPACT_PATH.test(pathname)

/**
 * Runs before first paint (layout.tsx) and leaves the layout in <html data-view>.
 * Each tab keeps its own choice. A tab opened from a link on this site takes over the layout it was opened from; any other visit opens compact.
 */
export const VIEW_INIT = `(function(){var v='compact';try{v=sessionStorage.getItem('view')||(document.referrer.indexOf(location.origin+'/')===0&&localStorage.getItem('view'))||v}catch(e){}
v=v==='full'||!${COMPACT_PATH}.test(location.pathname)?'full':'compact';document.documentElement.dataset.view=v;try{sessionStorage.setItem('view',v)}catch(e){}})();`

/** Window event: stop any scroll in progress at the top of the page. */
export const SCROLL_TOP = 'scroll-top'
