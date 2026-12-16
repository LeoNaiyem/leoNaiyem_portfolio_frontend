// Inline <head> scripts (server) and the keys they share with the client stores.
// Each runs before first paint, so the page never flashes the wrong state.

export const THEME_STORAGE_KEY = "theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

export const AUDIENCE_STORAGE_KEY = "audience";
/** `?for=recruiter` in a shared link opens the recruiter view and remembers it. */
export const AUDIENCE_PARAM = "for";

/** Sets data-theme on <html>. Must resolve the same way as `resolve()` in theme.ts. */
export const THEME_SCRIPT = `(function(){try{var p=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var d=p==="dark"||(p!=="light"&&matchMedia(${JSON.stringify(DARK_QUERY)}).matches);document.documentElement.setAttribute("data-theme",d?"dark":"light")}catch(e){}})()`;

/** Sets data-audience on <html> from ?for=…, then the saved choice, else "client". */
export const AUDIENCE_SCRIPT = `(function(){try{var k=${JSON.stringify(AUDIENCE_STORAGE_KEY)},q=new URLSearchParams(location.search).get(${JSON.stringify(AUDIENCE_PARAM)});if(q==="client"||q==="recruiter")localStorage.setItem(k,q);var a=localStorage.getItem(k);document.documentElement.setAttribute("data-audience",a==="recruiter"?"recruiter":"client")}catch(e){}})()`;
