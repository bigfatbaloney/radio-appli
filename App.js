import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, Share, StatusBar, StyleSheet, Text, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

const API = 'https://a2.asurahosting.com/api/nowplaying/bigfatbaloney';
const SITE = 'https://bigfatbaloney.ca/#radio';

async function lireRadio() {
  const r = await fetch(API);
  if (!r.ok) throw new Error('API ' + r.status);
  return r.json();
}

export default function App() {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [info, setInfo] = useState(null);
  const [erreur, setErreur] = useState('');
  const [demande, setDemande] = useState(false);
  const flux = useRef(null);

  const toune = info?.now_playing?.song;
  const titre = toune?.title || toune?.text || '';
  const artiste = toune?.artist || '';
  const enDirect = info?.live?.is_live;
  const meta = () => ({
    title: titre || 'Radio Bigfatbaloney',
    artist: artiste || 'La musique du Saguenay–Lac-Saint-Jean',
    artworkUrl: toune?.art || undefined,
  });

  useEffect(() => {
    setAudioModeAsync({ shouldPlayInBackground: true, interruptionMode: 'doNotMix', playsInSilentMode: true });
    const charger = () => lireRadio().then(setInfo).catch(() => {});
    charger();
    const id = setInterval(charger, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (status.playing) {
      setDemande(false);
      player.updateLockScreenMetadata(meta());
    }
  }, [status.playing, titre, artiste]);

  async function basculer() {
    setErreur('');
    if (status.playing || demande) {
      player.pause();
      setDemande(false);
      return;
    }
    setDemande(true);
    try {
      if (!flux.current) {
        const d = info || (await lireRadio());
        flux.current = d.station?.listen_url;
      }
      if (!flux.current) throw new Error('flux absent');
      // On recharge à chaque départ pour revenir au direct, pas à l'endroit de la pause.
      player.replace({ uri: flux.current });
      player.setActiveForLockScreen(true, meta(), { isLiveStream: true, showSeekForward: false, showSeekBackward: false });
      player.play();
    } catch (e) {
      setDemande(false);
      setErreur('La radio ne répond pas. Vérifie ta connexion et réessaie.');
    }
  }

  const attente = demande && !status.playing;

  return (
    <View style={s.page}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <Text style={s.nom}>Radio Bigfatbaloney</Text>
      <Text style={s.slogan}>La musique du Saguenay–Lac-Saint-Jean, en tout temps.</Text>
      <Image source={require('./assets/mascottes.png')} style={s.mascottes} resizeMode="contain" />
      <View style={s.ondes}>
        <Text style={s.etiquette}>{enDirect ? 'EN DIRECT' : 'EN ONDES'}</Text>
        <Text style={s.titre} numberOfLines={2}>{titre || '…'}</Text>
        <Text style={s.artiste} numberOfLines={1}>{artiste}</Text>
      </View>
      <Pressable style={s.bouton} onPress={basculer} accessibilityRole="button">
        {attente ? <ActivityIndicator color="#000" /> : <Text style={s.boutonTexte}>{status.playing ? 'PAUSE' : 'ÉCOUTER'}</Text>}
      </Pressable>
      <Text style={s.erreur}>{erreur}</Text>
      <View style={s.liens}>
        <Pressable onPress={() => Linking.openURL(SITE)}><Text style={s.lien}>Horaire</Text></Pressable>
        <Pressable onPress={() => Share.share({ message: 'Écoute Radio Bigfatbaloney : ' + SITE })}><Text style={s.lien}>Partager</Text></Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 24 },
  nom: { color: '#fff', fontSize: 28, fontWeight: '900', textAlign: 'center' },
  slogan: { color: '#bbb', marginTop: 6, textAlign: 'center' },
  mascottes: { width: '100%', height: 200, marginVertical: 24 },
  ondes: { alignItems: 'center', minHeight: 100 },
  etiquette: { color: '#888', fontSize: 12, letterSpacing: 3 },
  titre: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center', marginTop: 8 },
  artiste: { color: '#ccc', fontSize: 16, marginTop: 4 },
  bouton: { backgroundColor: '#fff', width: 220, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  boutonTexte: { color: '#000', fontSize: 20, fontWeight: '900' },
  erreur: { color: '#ff8a80', marginTop: 12, textAlign: 'center', minHeight: 20 },
  liens: { flexDirection: 'row', gap: 40, marginTop: 16 },
  lien: { color: '#fff', fontSize: 16, textDecorationLine: 'underline' },
});
