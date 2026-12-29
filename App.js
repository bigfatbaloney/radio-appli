import { ActivityIndicator, Image, Linking, Pressable, ScrollView, Share, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useLecteur } from './useLecteur';

const HORAIRE = 'https://bigfatbaloney.ca/#radio';
const CONFIDENTIALITE = 'https://bigfatbaloney.ca/confidentialite-radio.html';
const FOND = '#0E0E10';
const ROUGE = '#C1121F';

const ouvrir = (url) => Linking.openURL(url).catch(() => {});

function Lien({ titre, role = 'link', onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole={role} style={s.zoneLien}>
      <Text style={s.lien}>{titre}</Text>
    </Pressable>
  );
}

export default function App() {
  const { info, erreur, attente, joue, basculer } = useLecteur();
  const action = attente ? 'Annuler' : joue ? 'Pause' : 'Écouter';

  return (
    <ScrollView style={s.fond} contentContainerStyle={s.page}>
      <StatusBar barStyle="light-content" backgroundColor={FOND} />
      <Image source={require('./assets/logo.png')} style={s.logo} resizeMode="contain" accessibilityLabel="Radio Bigfatbaloney" />
      <Text style={s.slogan}>La musique du Saguenay–Lac-Saint-Jean, en tout temps.</Text>
      <View style={s.ondes} accessible accessibilityLiveRegion="polite">
        <Text style={s.etiquette}>{info?.enDirect ? 'EN DIRECT' : 'EN ONDES'}</Text>
        <Text style={s.titre} numberOfLines={2}>{info?.titre || '…'}</Text>
        <Text style={s.artiste} numberOfLines={1}>{info?.artiste}</Text>
      </View>
      <Pressable style={s.bouton} onPress={basculer} accessibilityRole="button" accessibilityLabel={action} accessibilityState={{ busy: attente }}>
        {attente ? <ActivityIndicator color="#fff" /> : <Text style={s.boutonTexte}>{action.toUpperCase()}</Text>}
      </Pressable>
      <Text style={s.erreur} accessibilityLiveRegion="assertive">{erreur}</Text>
      {info?.dernieres.length > 0 && (
        <View style={s.dernieres}>
          <Text style={s.etiquette} accessibilityRole="header">DERNIÈREMENT</Text>
          {info.dernieres.map((toune, i) => (
            <Text key={i} style={s.ancienne} numberOfLines={1}>
              {toune.artiste ? `${toune.artiste} – ${toune.titre}` : toune.titre}
            </Text>
          ))}
        </View>
      )}
      <View style={s.liens}>
        <Lien titre="Horaire" onPress={() => ouvrir(HORAIRE)} />
        <Lien titre="Partager" role="button" onPress={() => Share.share({ message: 'Écoute Radio Bigfatbaloney : ' + HORAIRE }).catch(() => {})} />
      </View>
      <Lien titre="Confidentialité" onPress={() => ouvrir(CONFIDENTIALITE)} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  fond: { backgroundColor: FOND },
  page: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, paddingVertical: 48 },
  logo: { width: '100%', height: 200 },
  slogan: { color: '#bbb', marginTop: 4, marginBottom: 28, textAlign: 'center' },
  ondes: { alignItems: 'center', minHeight: 96 },
  etiquette: { color: '#999', fontSize: 12, letterSpacing: 3 },
  titre: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center', marginTop: 8 },
  artiste: { color: '#ccc', fontSize: 16, marginTop: 4 },
  bouton: { backgroundColor: ROUGE, minWidth: 220, minHeight: 68, paddingHorizontal: 24, borderRadius: 34, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  boutonTexte: { color: '#fff', fontSize: 20, fontWeight: '900' },
  erreur: { color: '#ff8a80', marginTop: 12, textAlign: 'center', minHeight: 20 },
  dernieres: { alignSelf: 'stretch', alignItems: 'center', marginBottom: 8 },
  ancienne: { color: '#bbb', fontSize: 14, marginTop: 6, textAlign: 'center' },
  liens: { flexDirection: 'row', gap: 24, marginTop: 8 },
  zoneLien: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8 },
  lien: { color: '#fff', fontSize: 16, textDecorationLine: 'underline' },
});
