/**
 * ClawFi Extension - Background Service Worker
 * Handles API communication, storage, and message routing
 */

const API_BASE = 'https://api.clawfi.ai';
const DEXSCREENER_API = 'https://api.dexscreener.com';

interface Settings {
  apiKey: string;
  killSwitch: boolean;
  notifications: boolean;
}

interface Signal {
  id: string;
  type: string;
  severity: string;
  title: string;
  summary: string;
  timestamp: number;
}

// Default settings
const DEFAULT_SETTINGS: Settings = {
  apiKey: '',
  killSwitch: false,
  notifications: true,
};

// Get settings from storage
async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.sync.get('settings');
  return { ...DEFAULT_SETTINGS, ...result.settings };
}

// Save settings
async function saveSettings(settings: Partial<Settings>): Promise<void> {
  const current = await getSettings();
  await chrome.storage.sync.set({ settings: { ...current, ...settings } });
}

// Fetch signals from API
async function fetchSignals(token: string, chain?: string): Promise<Signal[]> {
  const settings = await getSettings();
  
  try {
    const url = chain 
      ? `${API_BASE}/signals/${chain}/${token}`
      : `${API_BASE}/signals/${token}`;
    
    const headers: Record<string, string> = {
      'Accept': 'application/json',
    };
    
    if (settings.apiKey) {
      headers['Authorization'] = `Bearer ${settings.apiKey}`;
    }
    
    const response = await fetch(url, { headers });
    
    if (!response.ok) {
      console.warn('[ClawFi] API error:', response.status);
      return [];
    }
    
    return await response.json();
  } catch (error) {
    console.error('[ClawFi] Failed to fetch signals:', error);
    return [];
  }
}

// Fetch market data from Dexscreener
async function fetchMarketData(token: string, chain?: string): Promise<unknown> {
  try {
    const url = `${DEXSCREENER_API}/latest/dex/tokens/${token}`;
    const response = await fetch(url);
    
    if (!response.ok) return null;
    
    const data = await response.json();
    return data.pairs?.[0] || null;
  } catch {
    return null;
  }
}

// Message handler
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const { type, ...payload } = message;
  
  switch (type) {
    case 'GET_SETTINGS':
      getSettings().then(sendResponse);
      return true;
    
    case 'SAVE_SETTINGS':
      saveSettings(payload.settings).then(() => sendResponse({ success: true }));
      return true;
    
    case 'GET_SIGNALS':
      fetchSignals(payload.token, payload.chain).then(sendResponse);
      return true;
    
    case 'GET_MARKET_DATA':
      fetchMarketData(payload.token, payload.chain).then(sendResponse);
      return true;
    
    case 'DETECTED_TOKEN':
      console.log('[ClawFi] Token detected:', payload.token, 'Chain:', payload.chain);
      break;
  }
});

// Keep service worker alive
setInterval(() => {
  console.log('[ClawFi] Service worker heartbeat');
}, 20000);

console.log('[ClawFi] Background service worker initialized');
