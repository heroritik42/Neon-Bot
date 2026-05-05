const Module = require('module');
const origLoad = Module._load;

const NEW_IMAGE = 'https://files.catbox.moe/kh4wjs.png';
const BOT_NAME_SC = 'ɴᴇᴏɴ ᴀɪ';
const STARTED_TEXT_SC = '*ɴᴇᴏɴ ᴀɪ ꜱᴛᴀʀᴛᴇᴅ*';

function fixString(s) {
  if (typeof s !== 'string') return s;
  return s
    .replace(/ᴘʜᴏᴇɴɪx[\s\-_]?ᴍᴅ/gi, BOT_NAME_SC)
    .replace(/Phoenix[\s\-_]?MD/gi, 'Neon AI')
    .replace(/Phoenix_MD/gi, 'Neon_AI')
    .replace(/Abhishek[\s\-_]?Suresh/gi, 'Hero Ritik')
    .replace(/https:\/\/i\.ibb\.co\/[^\s"']+/g, NEW_IMAGE)
    .replace(/https?:\/\/raw\.githubusercontent\.com\/heroritik42\/neon-bot-image\/[^\s"')]+/g, NEW_IMAGE)
    .replace(/https?:\/\/raw\.githubusercontent\.com\/Abhishek[\w-]+\/[^\s"')]+/g, NEW_IMAGE);
}

function deepFix(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'string') {
      obj[key] = fixString(obj[key]);
    } else if (obj[key] && typeof obj[key] === 'object') {
      deepFix(obj[key]);
    }
  }
}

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

const origLog = console.log.bind(console);
console.log = function(...args) {
  if (typeof args[0] === 'string' && args[0].includes('MESSAGE') && args[0].includes('LOG')) {
    for (let i = 1; i < args.length; i++) {
      if (args[i] && typeof args[i] === 'object') {
        deepFix(args[i]);
      }
    }
  }
  return origLog(...args);
};

require('./index.js');
