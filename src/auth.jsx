import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';

function AuthRuntime() {
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await import('../api.js');
        await import('../picker.js');
        await import('../script.js');

        // Marketing-page account links arrive here with an explicit intent.
        // Wait until the existing in-project flow has registered its handlers,
        // then open that flow instead of sending the visitor to another site.
        if (!active) return;
        const action = location.hash.slice(1).toLowerCase();
        const buttonId = action === 'signup' ? 'l-signup' : action === 'login' ? 'l-login' : '';
        if (buttonId) document.getElementById(buttonId)?.click();
      } catch (error) {
        if (active) console.error('[Strap] Could not start the authentication flow.', error);
      }
    })();
    return () => { active = false; };
  }, []);
  return null;
}

const host = document.getElementById('react-runtime');
if (host) createRoot(host).render(<AuthRuntime />);
