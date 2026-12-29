import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { chargerRadio, fluxCoupe, pauseVolontaire } from './radio';

const RAFRAICHIR = 15000;
const ATTENTE_MAX = 45000;
const ESSAIS_MAX = 5;
const PANNE = 'La radio ne répond pas. Vérifie ta connexion et réessaie.';

export function useLecteur() {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [info, setInfo] = useState(null);
  const [erreur, setErreur] = useState('');
  const [attente, setAttente] = useState(false);
  const voulu = useRef(false); // la personne veut écouter
  const parti = useRef(false); // le son a joué depuis le dernier départ
  const essais = useRef(0);
  const flux = useRef(null);
  const lu = useRef(0); // dernière lecture de la toune en ondes
  const relancer = useRef(null);

  const meta = useCallback(
    (i) => ({
      title: i?.titre || 'Radio Bigfatbaloney',
      artist: i?.artiste || 'La musique du Saguenay–Lac-Saint-Jean',
      artworkUrl: i?.pochette || undefined,
    }),
    [],
  );

  useEffect(() => {
    setAudioModeAsync({
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
      playsInSilentMode: true,
    }).catch(() => {});
  }, []);

  const charger = useCallback(() => {
    lu.current = Date.now();
    chargerRadio().then(setInfo).catch(() => {});
  }, []);

  // Toune en ondes. Écran verrouillé, Android suspend les minuteries de React Native :
  // on se sert alors des nouvelles que le lecteur envoie pendant qu'il joue.
  useEffect(() => {
    charger();
    const id = setInterval(() => {
      if (AppState.currentState === 'active') charger();
    }, RAFRAICHIR);
    const ecran = AppState.addEventListener('change', (etat) => etat === 'active' && charger());
    const lecteur = player.addListener('playbackStatusUpdate', () => {
      if (voulu.current && Date.now() - lu.current >= RAFRAICHIR) charger();
    });
    return () => {
      clearInterval(id);
      ecran.remove();
      lecteur.remove();
    };
  }, [charger, player]);

  useEffect(() => {
    if (parti.current) player.updateLockScreenMetadata(meta(info));
  }, [info, meta, player]);

  const arreter = useCallback(
    (message = '') => {
      voulu.current = false;
      parti.current = false;
      setAttente(false);
      setErreur(message);
      player.pause();
    },
    [player],
  );

  const partir = useCallback(async () => {
    voulu.current = true;
    parti.current = false;
    setErreur('');
    setAttente(true);
    try {
      if (!flux.current) flux.current = (await chargerRadio()).flux;
      if (!flux.current) throw new Error('flux absent');
      if (!voulu.current) return;
      // On recharge à chaque départ pour revenir au direct.
      player.replace({ uri: flux.current });
      player.setActiveForLockScreen(true, meta(info), {
        isLiveStream: true,
        showSeekForward: false,
        showSeekBackward: false,
      });
      player.play();
    } catch {
      flux.current = null;
      arreter(PANNE);
    }
  }, [arreter, info, meta, player]);

  useEffect(() => {
    if (status.playing) {
      voulu.current = true; // couvre aussi la reprise depuis l'écran verrouillé
      parti.current = true;
      essais.current = 0;
      setAttente(false);
      setErreur('');
    }
  }, [status.playing]);

  useEffect(() => {
    if (pauseVolontaire({ parti: parti.current, joue: status.playing, etat: status.playbackState })) {
      voulu.current = false;
      setAttente(false);
    }
  }, [status.playing, status.playbackState]);

  // Coupure du flux : on se rebranche, de moins en moins vite.
  const coupe = fluxCoupe({
    voulu: voulu.current,
    parti: parti.current,
    essais: essais.current,
    joue: status.playing,
    fini: status.didJustFinish,
    etat: status.playbackState,
  });
  relancer.current = partir;
  useEffect(() => {
    if (!coupe || !voulu.current) return undefined;
    if (essais.current >= ESSAIS_MAX) {
      arreter(PANNE);
      return undefined;
    }
    essais.current += 1;
    setAttente(true);
    // Premier essai sans minuterie, pour qu'il parte même écran verrouillé.
    if (essais.current === 1) {
      relancer.current();
      return undefined;
    }
    const id = setTimeout(() => relancer.current(), 2000 * essais.current);
    return () => clearTimeout(id);
  }, [coupe, arreter]);

  useEffect(() => {
    if (!attente) return undefined;
    const id = setTimeout(() => arreter(PANNE), ATTENTE_MAX);
    return () => clearTimeout(id);
  }, [attente, arreter]);

  const basculer = () => {
    if (status.playing || attente) return arreter();
    essais.current = 0;
    return partir();
  };

  return { info, erreur, attente, joue: status.playing, basculer };
}
