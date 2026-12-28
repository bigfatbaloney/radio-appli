// Logique sans interface : lecture de l'API AzuraCast et validation de ce qu'elle renvoie.
export const API = 'https://a2.asurahosting.com/api/nowplaying/bigfatbaloney';

const HOTE = /^https:\/\/([a-z0-9-]+\.)*asurahosting\.com(:\d+)?\//i;

// On ne joue et n'affiche que ce qui vient de notre hébergeur, en HTTPS.
export function adresseSure(url) {
  return typeof url === 'string' && HOTE.test(url) ? url : null;
}

const texte = (v) => (typeof v === 'string' ? v.trim().slice(0, 200) : '');

export function lireReponse(data) {
  const toune = data?.now_playing?.song;
  return {
    titre: texte(toune?.title) || texte(toune?.text),
    artiste: texte(toune?.artist),
    pochette: adresseSure(toune?.art),
    enDirect: data?.live?.is_live === true,
    flux: adresseSure(data?.station?.listen_url),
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
