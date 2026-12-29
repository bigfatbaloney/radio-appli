import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adresseSure, chargerRadio, fluxCoupe, lireReponse, pauseVolontaire } from './radio.js';

test('refuse les adresses qui ne sont pas chez l’hébergeur en HTTPS', () => {
  for (const u of ['http://a2.asurahosting.com/x', 'https://asurahosting.com.pirate.net/x',
    'https://pirate.net/asurahosting.com/', 'https://a@pirate.net/', 'file:///etc/hosts', null, 42]) {
    assert.equal(adresseSure(u), null, String(u));
  }
  assert.ok(adresseSure('https://a2.asurahosting.com/listen/x/radio.mp3'));
  assert.ok(adresseSure('https://a2.asurahosting.com:8000/radio.mp3'));
});

test('une réponse vide ou bizarre ne fait rien planter', () => {
  for (const d of [null, {}, { now_playing: { song: { title: 5 } } }]) {
    assert.deepEqual(lireReponse(d), { titre: '', artiste: '', pochette: null, enDirect: false, flux: null, dernieres: [] });
  }
});

test('lit la toune en ondes', () => {
  const r = lireReponse({ now_playing: { song: { title: ' Titre ', artist: 'Band' } }, live: { is_live: true } });
  assert.equal(r.titre, 'Titre');
  assert.equal(r.artiste, 'Band');
  assert.equal(r.enDirect, true);
});

test('une erreur du serveur est signalée', async () => {
  await assert.rejects(chargerRadio(async () => ({ ok: false, status: 500 })), /500/);
});

test('abandonne quand le serveur ne répond pas', async () => {
  const muet = (_, { signal }) => new Promise((_, non) => signal.addEventListener('abort', () => non(new Error('coupé'))));
  await assert.rejects(chargerRadio(muet, 20), /coupé/);
});

test('on se rebranche après une coupure, pas après une pause', () => {
  const base = { voulu: true, parti: true, essais: 0, joue: false, fini: false, etat: 'ready' };
  assert.equal(fluxCoupe(base), false);
  assert.equal(fluxCoupe({ ...base, etat: 'idle' }), true);
  assert.equal(fluxCoupe({ ...base, fini: true }), true);
  assert.equal(fluxCoupe({ ...base, parti: false, essais: 2, etat: 'idle' }), true);
  assert.equal(fluxCoupe({ ...base, parti: false, etat: 'idle' }), false);
  assert.equal(fluxCoupe({ ...base, voulu: false, etat: 'idle' }), false);
});

test('les apostrophes abîmées par les fichiers MP3 redeviennent lisibles', () => {
  const titre = (title) => lireReponse({ now_playing: { song: { title } } }).titre;
  for (const t of ['L\u0092été', 'L\u0091été', 'L\u2019été', 'L\uFFFDété', 'L\uF027été', 'Lâ€™été', 'L&#39;été', 'L&#8217;été', 'L&apos;été', 'L\u00B4été', 'L\u02BCété', 'L\u0019été']) {
    assert.equal(titre(t), "L'été", JSON.stringify(t));
  }
  assert.equal(titre('Rock &amp; Roll'), 'Rock & Roll');
  assert.equal(titre('\u0093Allô\u0094 \u0096 toi\u0000'), '“Allô” – toi');
  assert.equal(titre('E\u0301te\u0301'), 'Été');
});

test('une pause est reconnue, une coupure ne l’est pas', () => {
  assert.equal(pauseVolontaire({ parti: true, joue: false, etat: 'ready' }), true);
  assert.equal(pauseVolontaire({ parti: true, joue: false, etat: 'idle' }), false);
  assert.equal(pauseVolontaire({ parti: true, joue: false, etat: 'buffering' }), false);
  assert.equal(pauseVolontaire({ parti: false, joue: false, etat: 'ready' }), false);
});

test('garde les trois dernières tounes, nettoyées, sans les vides', () => {
  const h = (title, artist) => ({ song: { title, artist } });
  const r = lireReponse({ song_history: [h('L\u0092un', 'A'), null, h('', 'B'), h('Deux', 'B'), h('Trois'), h('Quatre', 'D')] });
  assert.deepEqual(r.dernieres, [
    { titre: "L'un", artiste: 'A' },
    { titre: 'Deux', artiste: 'B' },
    { titre: 'Trois', artiste: '' },
  ]);
});
