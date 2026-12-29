// Logique sans interface : lecture de l'API AzuraCast et validation de ce qu'elle renvoie.
export const API = 'https://a2.asurahosting.com/api/nowplaying/bigfatbaloney';

const HOTE = /^https:\/\/([a-z0-9-]+\.)*asurahosting\.com(:\d+)?\//i;

// On ne joue et n'affiche que ce qui vient de notre hébergeur, en HTTPS.
export function adresseSure(url) {
  return typeof url === 'string' && HOTE.test(url) ? url : null;
}

// Les étiquettes de vieux MP3 arrivent souvent mal encodées : Android affiche alors un carré barré.
const WINDOWS_1252 = '€ ‚ƒ„…†‡ˆ‰Š‹Œ Ž  ‘’“”•–—˜™š›œ žŸ';
const ENTITES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
const code = (n) => (n <= 0x10ffff ? String.fromCodePoint(n) : '');

export function nettoyer(v) {
  if (typeof v !== 'string') return '';
  return v
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => code(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => code(Number(n)))
    .replace(/&(amp|quot|apos|lt|gt);/g, (_, n) => ENTITES[n])
    .replace(/â€™|â€˜/g, "'")
    .replace(/[\u0080-\u009f]/g, (c) => WINDOWS_1252[c.charCodeAt(0) - 0x80].trim())
    .replace(/[\u2018\u2019\u02bc\u2032\u00b4\uff07]/g, "'")
    // Un caractère illisible coincé entre deux lettres était une apostrophe.
    .replace(/(?<=\p{L})[\u0000-\u0008\u000e-\u001f\u007f\ue000-\uf8ff\ufffd](?=\p{L})/gu, "'")
    .replace(/[\u0000-\u0008\u000e-\u001f\u007f\ue000-\uf8ff\ufeff\ufffd]/g, '')
    .normalize('NFC')
    .trim()
    .slice(0, 200);
}

// Les trois dernières tounes avant celle en ondes, la plus récente en premier.
function historique(liste) {
  if (!Array.isArray(liste)) return [];
  return liste
    .map((h) => ({
      titre: nettoyer(h?.song?.title) || nettoyer(h?.song?.text),
      artiste: nettoyer(h?.song?.artist),
    }))
    .filter((h) => h.titre)
    .slice(0, 3);
}

export function lireReponse(data) {
  const toune = data?.now_playing?.song;
  return {
    titre: nettoyer(toune?.title) || nettoyer(toune?.text),
    artiste: nettoyer(toune?.artist),
    pochette: adresseSure(toune?.art),
    enDirect: data?.live?.is_live === true,
    flux: adresseSure(data?.station?.listen_url),
    dernieres: historique(data?.song_history),
  };
}

export async function chargerRadio(chercher = fetch, delai = 8000) {
  const coupe = new AbortController();
  const minuterie = setTimeout(() => coupe.abort(), delai);
  try {
    const r = await chercher(API, { signal: coupe.signal });
    if (!r.ok) throw new Error('API ' + r.status);
    return lireReponse(await r.json());
  } finally {
    clearTimeout(minuterie);
  }
}

// Le flux est tombé si on veut écouter, qu'il a déjà joué (ou qu'on réessaie) et que le lecteur a lâché.
// Une simple pause laisse le lecteur « ready » et ne déclenche rien.
export function fluxCoupe({ voulu, parti, essais, joue, fini, etat }) {
  return voulu && (parti || essais > 0) && !joue && (fini || etat === 'idle' || etat === 'ended');
}

// Pause demandée (écran verrouillé, casque, autre appli) : on ne doit pas repartir tout seul ensuite.
export function pauseVolontaire({ parti, joue, etat }) {
  return parti && !joue && etat === 'ready';
}
