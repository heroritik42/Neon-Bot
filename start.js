const Module = require('module');
const origLoad = Module._load;

Module._load = function(request, parent, isMain) {
  const mod = origLoad.apply(this, arguments);

  if (request === 'axios') {
    const origGet = mod.get.bind(mod);
    mod.get = async function(url, ...args) {
      if (url && url.includes('abhi-api.vercel.app')) {
        const sessionId = process.env.SESSION_ID || '';
        const parts = sessionId.split('Phoenix~');
        if (parts.length > 1) {
          const subParts = parts[1].split('~');
          const b64 = subParts[1];
          if (b64) {
            try {
              const creds = JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
              return { data: { creds: creds } };
            } catch (e) {}
          }
        }
      }
      return origGet(url, ...args);
    };
    return mod;
  }

  return mod;
};

require('./index.js');
