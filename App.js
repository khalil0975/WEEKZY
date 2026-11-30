import React, { useMemo, useState } from "react";
import {
  SafeAreaView, View, Text, StyleSheet, ScrollView, Pressable,
  Modal, TextInput, KeyboardAvoidingView, Platform, StatusBar
} from "react-native";

const COLORS = {
  bg: "#101827", panel: "#202D40", muted: "#AAB8CD",
  blue: "#397CEB", school: "#294D82", work: "#24624F",
  exam: "#704B91", personal: "#8A6238", white: "#FFFFFF"
};

const initialEvents = [
  { id: "1", day: 0, time: "08:30", title: "Wiskunde", detail: "Les · School", category: "School" },
  { id: "2", day: 0, time: "12:00", title: "Werk", detail: "Studentenjob", category: "Werk" },
  { id: "3", day: 0, time: "16:00", title: "Examen voorbereiden", detail: "Geschiedenis", category: "Examen" },
];

const categories = ["School", "Werk", "Examen", "Persoonlijk"];
const categoryColors = {
  School: COLORS.school, Werk: COLORS.work,
  Examen: COLORS.exam, Persoonlijk: COLORS.personal
};
const days = ["MA", "DI", "WO", "DO", "VR", "ZA", "ZO"];

function mondayOfCurrentWeek() {
  const d = new Date();
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}
function dateLabel(date) {
  return date.toLocaleDateString("nl-BE", { day: "numeric", month: "long" });
}
function timeToMinutes(value) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

export default function App() {
  const monday = useMemo(mondayOfCurrentWeek, []);
  const weekDates = useMemo(() => days.map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  }), [monday]);

  const [selectedDay, setSelectedDay] = useState(0);
  const [events, setEvents] = useState(initialEvents);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("09:00");
  const [detail, setDetail] = useState("");
  const [category, setCategory] = useState("School");

  const selectedEvents = events
    .filter((event) => event.day === selectedDay)
    .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

  function addEvent() {
    if (!title.trim()) return;
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return;
    setEvents((current) => [...current, {
      id: String(Date.now()), day: selectedDay, time,
      title: title.trim(), detail: detail.trim() || category,
      category
    }]);
    setTitle("");
    setDetail("");
    setTime("09:00");
    setCategory("School");
    setModalVisible(false);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>MYWEEK.</Text>
          <Text style={styles.subtitle}>Jouw planning, helemaal op één plek.</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>M</Text></View>
      </View>

      <View style={styles.headingRow}>
        <View>
          <Text style={styles.pageTitle}>Mijn week</Text>
          <Text style={styles.weekLabel}>
            {dateLabel(weekDates[0])} – {dateLabel(weekDates[6])}
          </Text>
        </View>
        <View style={styles.weekTag}><Text style={styles.weekTagText}>WEEK</Text></View>
      </View>

      <View style={styles.daysRow}>
        {weekDates.map((date, index) => {
          const active = selectedDay === index;
          return (
            <Pressable key={days[index]} onPress={() => setSelectedDay(index)}
              style={[styles.dayButton, active && styles.dayButtonActive]}>
              <Text style={[styles.dayName, active && styles.activeText]}>{days[index]}</Text>
              <Text style={[styles.dayNumber, active && styles.activeText]}>{date.getDate()}</Text>
              {events.some((e) => e.day === index) && <View style={[styles.dot, active && styles.activeDot]} />}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            {days[selectedDay]} {weekDates[selectedDay].getDate()} {weekDates[selectedDay].toLocaleDateString("nl-BE", { month: "long" })}
          </Text>
          <Text style={styles.sectionHint}>{selectedEvents.length} geplande {selectedEvents.length === 1 ? "activiteit" : "activiteiten"}</Text>
        </View>
        <Pressable onPress={() => setModalVisible(true)} style={styles.addButton}>
          <Text style={styles.addButtonText}>＋</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.timeline} showsVerticalScrollIndicator={false}>
        {selectedEvents.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Nog niets gepland</Text>
            <Text style={styles.emptyText}>Voeg een les, werkshift of activiteit toe aan deze dag.</Text>
            <Pressable onPress={() => setModalVisible(true)} style={styles.emptyAction}>
              <Text style={styles.emptyActionText}>＋ Activiteit toevoegen</Text>
            </Pressable>
          </View>
        ) : selectedEvents.map((event) => (
          <View key={event.id} style={styles.eventRow}>
            <Text style={styles.eventTime}>{event.time}</Text>
            <View style={[styles.eventCard, { backgroundColor: categoryColors[event.category] || COLORS.panel }]}>
              <View style={styles.eventTop}>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <Text style={styles.categoryPill}>{event.category}</Text>
              </View>
              <Text style={styles.eventDetail}>{event.detail}</Text>
            </View>
          </View>
        ))}
        <Text style={styles.footerNote}>Kleine stappen. Een overzichtelijke week.</Text>
      </ScrollView>

      <View style={styles.bottomNav}>
        <View style={styles.navItem}><Text style={styles.navIconActive}>▦</Text><Text style={styles.navTextActive}>Week</Text></View>
        <View style={styles.navItem}><Text style={styles.navIcon}>☑</Text><Text style={styles.navText}>Taken</Text></View>
        <View style={styles.navItem}><Text style={styles.navIcon}>▤</Text><Text style={styles.navText}>School</Text></View>
        <View style={styles.navItem}><Text style={styles.navIcon}>⚙</Text><Text style={styles.navText}>Instellingen</Text></View>
      </View>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHandle} />
            <View style={styles.modalTitleRow}>
              <Text style={styles.modalTitle}>Nieuwe activiteit</Text>
              <Pressable onPress={() => setModalVisible(false)}><Text style={styles.closeText}>✕</Text></Pressable>
            </View>
            <Text style={styles.inputLabel}>Naam</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="Bijv. Engels studeren"
              placeholderTextColor="#718096" style={styles.input} />
            <Text style={styles.inputLabel}>Uur (24-uursnotatie)</Text>
            <TextInput value={time} onChangeText={setTime} placeholder="09:00" keyboardType="numbers-and-punctuation"
              placeholderTextColor="#718096" style={styles.input} maxLength={5} />
            <Text style={styles.inputLabel}>Categorie</Text>
            <View style={styles.categoryRow}>
              {categories.map((item) => (
                <Pressable key={item} onPress={() => setCategory(item)}
                  style={[styles.categoryChoice, category === item && { backgroundColor: categoryColors[item], borderColor: categoryColors[item] }]}>
                  <Text style={styles.categoryChoiceText}>{item}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.inputLabel}>Extra informatie</Text>
            <TextInput value={detail} onChangeText={setDetail} placeholder="Bijv. lokaal 2.14"
              placeholderTextColor="#718096" style={styles.input} />
            <Pressable onPress={addEvent} style={styles.saveButton}>
              <Text style={styles.saveButtonText}>Activiteit opslaan</Text>
            </Pressable>
            <Text style={styles.validationHint}>Gebruik een uur zoals 08:30 of 14:00.</Text>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg, paddingTop: Platform.OS === "android" ? 8 : 0 },
  header: { paddingHorizontal: 20, paddingTop: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  logo: { color: COLORS.white, fontSize: 25, fontWeight: "900", letterSpacing: 1.1 },
  subtitle: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.panel, alignItems: "center", justifyContent: "center" },
  avatarText: { color: COLORS.white, fontWeight: "800" },
  headingRow: { marginTop: 30, paddingHorizontal: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pageTitle: { color: COLORS.white, fontSize: 29, fontWeight: "800" },
  weekLabel: { color: COLORS.muted, fontSize: 13, marginTop: 5, textTransform: "capitalize" },
  weekTag: { backgroundColor: "#1C3558", paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20 },
  weekTagText: { color: "#8DBAFF", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  daysRow: { flexDirection: "row", paddingHorizontal: 14, marginTop: 23, justifyContent: "space-between" },
  dayButton: { width: "13.2%", paddingVertical: 10, borderRadius: 13, alignItems: "center", backgroundColor: COLORS.panel, minHeight: 65 },
  dayButtonActive: { backgroundColor: COLORS.blue },
  dayName: { color: COLORS.muted, fontSize: 10, fontWeight: "700" },
  dayNumber: { color: COLORS.white, fontSize: 17, fontWeight: "800", marginTop: 5 },
  activeText: { color: COLORS.white },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#78A9F5", marginTop: 3 },
  activeDot: { backgroundColor: COLORS.white },
  sectionHeader: { paddingHorizontal: 20, marginTop: 30, marginBottom: 15, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { color: COLORS.white, fontSize: 16, fontWeight: "800", textTransform: "capitalize" },
  sectionHint: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  addButton: { backgroundColor: COLORS.blue, width: 39, height: 39, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  addButtonText: { color: COLORS.white, fontSize: 25, lineHeight: 29 },
  timeline: { paddingHorizontal: 18, paddingBottom: 24, flexGrow: 1 },
  eventRow: { flexDirection: "row", alignItems: "stretch", marginBottom: 12 },
  eventTime: { color: COLORS.muted, width: 54, fontSize: 12, paddingTop: 15, fontWeight: "600" },
  eventCard: { flex: 1, borderRadius: 13, padding: 14, minHeight: 72, justifyContent: "center" },
  eventTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  eventTitle: { color: COLORS.white, fontSize: 14, fontWeight: "800", flexShrink: 1 },
  categoryPill: { color: "#E6EDF7", fontSize: 9, fontWeight: "700", opacity: 0.9 },
  eventDetail: { color: "#D4DFEF", fontSize: 11, marginTop: 5 },
  emptyState: { backgroundColor: COLORS.panel, borderRadius: 16, padding: 22, alignItems: "center", marginTop: 5 },
  emptyTitle: { color: COLORS.white, fontSize: 16, fontWeight: "800" },
  emptyText: { color: COLORS.muted, textAlign: "center", fontSize: 12, lineHeight: 18, marginTop: 8 },
  emptyAction: { backgroundColor: COLORS.blue, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 10, marginTop: 16 },
  emptyActionText: { color: COLORS.white, fontWeight: "800", fontSize: 12 },
  footerNote: { color: "#66758B", fontSize: 10, textAlign: "center", marginTop: 24, marginBottom: 10 },
  bottomNav: { borderTopWidth: 1, borderTopColor: "#29374A", paddingTop: 11, paddingBottom: 8, flexDirection: "row", justifyContent: "space-around", backgroundColor: "#121D2C" },
  navItem: { alignItems: "center", minWidth: 55 },
  navIcon: { color: COLORS.muted, fontSize: 19 },
  navIconActive: { color: "#69A5FF", fontSize: 19 },
  navText: { color: COLORS.muted, fontSize: 9, marginTop: 4 },
  navTextActive: { color: "#69A5FF", fontSize: 9, fontWeight: "800", marginTop: 4 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.68)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: "#172335", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22, paddingBottom: 30 },
  modalHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: "#526176", alignSelf: "center", marginBottom: 18 },
  modalTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  modalTitle: { color: COLORS.white, fontSize: 20, fontWeight: "800" },
  closeText: { color: COLORS.muted, fontSize: 20, padding: 4 },
  inputLabel: { color: "#D5DEEA", fontSize: 11, fontWeight: "700", marginBottom: 7, marginTop: 10 },
  input: { backgroundColor: COLORS.panel, borderRadius: 10, color: COLORS.white, paddingHorizontal: 13, paddingVertical: 12, fontSize: 14 },
  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  categoryChoice: { borderWidth: 1, borderColor: "#45546A", paddingHorizontal: 11, paddingVertical: 9, borderRadius: 9, backgroundColor: COLORS.panel },
  categoryChoiceText: { color: COLORS.white, fontSize: 10, fontWeight: "700" },
  saveButton: { backgroundColor: COLORS.blue, padding: 15, borderRadius: 12, alignItems: "center", marginTop: 22 },
  saveButtonText: { color: COLORS.white, fontSize: 14, fontWeight: "800" },
  validationHint: { color: COLORS.muted, fontSize: 10, textAlign: "center", marginTop: 9 }
});
