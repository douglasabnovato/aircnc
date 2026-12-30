/* Lista de spots por tecnologia; recebe em tempo real a resposta das reservas e permite sair */
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, Image, Text, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { io } from "socket.io-client";
import SpotList from "../components/SpotList";
import { api, API_URL, bookingStatus, dateBR, goToLogin } from "../lib/api";
import logo from "../assets/logo.png";

export default function List({ navigation }) {
  const [techs, setTechs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingsError, setBookingsError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  /* Reservas pedidas, com a resposta: quem estava com o app fechado também fica sabendo */
  const loadBookings = useCallback(async () => {
    try {
      setBookings(await api("/bookings/mine"));
      setBookingsError("");
    } catch (err) {
      if (err.status === 401) goToLogin(navigation);
      else setBookingsError(err.message);
    }
  }, [navigation]);

  /* Recarrega ao abrir a tela e ao voltar do pedido de reserva */
  useFocusEffect(useCallback(() => { loadBookings(); }, [loadBookings]));

  /* Puxar para baixo: reservas e spots de novo */
  async function handleRefresh() {
    setRefreshing(true);
    setRefresh((n) => n + 1);
    await loadBookings();
    setRefreshing(false);
  }

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity accessibilityRole="button" onPress={logout}><Text style={styles.logout}>Sair</Text></TouchableOpacity>
      ),
    });
  });

  /* Apaga a sessão e volta ao login */
  async function logout() {
    await AsyncStorage.multiRemove(["token", "techs"]);
    navigation.replace("Login");
  }

  useEffect(() => {
    let socket;
    let closed = false;
    const expired = async () => { await AsyncStorage.removeItem("token"); goToLogin(navigation); };
    AsyncStorage.multiGet(["token", "techs"]).then(([[, token], [, saved]]) => {
      setTechs((saved || "").split(",").map((t) => t.trim()).filter(Boolean));
      if (closed) return;
      socket = io(API_URL, { auth: { token } });
      socket.on("booking_response", (b) => {
        Alert.alert("Reserva", `Sua reserva em ${b.spot?.company} para ${dateBR(b.date)} foi ${b.approved ? "APROVADA" : "REJEITADA"}.`);
        loadBookings();
      });
      /* A cada conexão, inclusive na volta de uma queda, busca as respostas que não chegaram ao vivo */
      socket.on("connect", loadBookings);
      socket.on("session_expired", expired);
      socket.on("connect_error", (err) => { if (err?.message === "unauthorized") expired(); });
    });
    return () => { closed = true; socket?.disconnect(); };
  }, [loadBookings, navigation]);

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <Image style={styles.logo} source={logo} accessibilityLabel="AirCnC" />
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}>
        {(bookings.length > 0 || bookingsError) ? (
          <View style={styles.bookings}>
            <Text style={styles.title} accessibilityRole="header">Minhas reservas</Text>
            {bookingsError ? <Text style={styles.booking}>{bookingsError}</Text> : null}
            {bookings.map((b) => (
              <Text key={b._id} style={styles.booking}>{dateBR(b.date)} · {b.spot?.company} · <Text style={styles.bold}>{bookingStatus(b.approved)}</Text></Text>
            ))}
          </View>
        ) : null}
        {techs.map((tech) => <SpotList key={tech} tech={tech} refresh={refresh} />)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  logo: { height: 32, resizeMode: "contain", alignSelf: "center", marginTop: 10 },
  bookings: { marginTop: 24, paddingHorizontal: 20 },
  title: { fontSize: 20, color: "#444", marginBottom: 8 },
  booking: { fontSize: 16, lineHeight: 26, color: "#444" },
  bold: { fontWeight: "bold" },
  logout: { color: "#c7383a", fontWeight: "bold", fontSize: 16, padding: 8 },
});
/* Fim de List.js */
