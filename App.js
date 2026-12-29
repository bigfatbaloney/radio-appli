import { ActivityIndicator, Image, Linking, Pressable, ScrollView, Share, StatusBar, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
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
  // Sur un petit écran, le logo rétrécit pour que les liens restent visibles.
  const hauteurLogo = Math.max(120, Math.min(200, useWindowDimensions().height - 590));
  const action = attente ? 'Annuler' : joue ? 'Pause' : 'Écouter';

  return (
    <ScrollView style={s.fond} contentContainerStyle={s.page}>
      <StatusBar barStyle="light-content" backgroundColor={FOND} />
      <View style={s.centre}>
      <Image source={require('./assets/logo.png')} style={[s.logo, { height: hauteurLogo }]} resizeMode="contain" accessibilityLabel="Radio Bigfatbaloney" />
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
      </View>
      <View style={s.liens}>
        <Lien titre="Horaire" onPress={() => ouvrir(HORAIRE)} />
        <Lien titre="Partager" role="button" onPress={() => Share.share({ message: 'Écoute Radio Bigfatbaloney : ' + HORAIRE }).catch(() => {})} />
        <Lien titre="Confidentialité" onPress={() => ouvrir(CONFIDENTIALITE)} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  fond: { backgroundColor: FOND },
  page: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 24, paddingTop: 24, paddingBottom: 12 },
  centre: { flexGrow: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  logo: { width: '100%' },
  slogan: { color: '#bbb', marginTop: 8, marginBottom: 20, textAlign: 'center' },
  ondes: { alignItems: 'center', minHeight: 88 },
  etiquette: { color: '#999', fontSize: 12, letterSpacing: 3 },
  titre: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center', marginTop: 8 },
  artiste: { color: '#ccc', fontSize: 16, marginTop: 4 },
  bouton: { backgroundColor: ROUGE, minWidth: 220, minHeight: 68, paddingHorizontal: 24, borderRadius: 34, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  boutonTexte: { color: '#fff', fontSize: 20, fontWeight: '900' },
  erreur: { color: '#ff8a80', marginTop: 8, textAlign: 'center', minHeight: 20 },
  dernieres: { alignSelf: 'stretch', alignItems: 'center', marginTop: 12, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#2a2a2e' },
  ancienne: { color: '#999', fontSize: 13, marginTop: 8, textAlign: 'center' },
  liens: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, marginTop: 8 },
  zoneLien: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  lien: { color: '#ccc', fontSize: 14, textDecorationLine: 'underline' },
});
