import { Ionicons } from "@expo/vector-icons";
import { signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../firebaseConfig";
import i18n, { t } from "../i18n";

const LANGUAGES = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "ua", label: "Українська", flag: "🇺🇦" },
  { code: "pl", label: "Polski", flag: "🇵🇱" },
];

interface AccountScreenProps {
  familyId: string;
  onLogout: () => void;
  onLanguageChange: (code: string) => void;
}

export const AccountScreen = ({
  familyId,
  onLogout,
  onLanguageChange,
}: AccountScreenProps) => {
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [showInviteCode, setShowInviteCode] = useState(false);
  const [currentLang, setCurrentLang] = useState(i18n.locale);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchFamily = async () => {
      // язык пользователя
      const userDoc = await getDoc(doc(db, "users", user!.uid));
      if (userDoc.exists() && userDoc.data().language) {
        const savedLang = userDoc.data().language;
        i18n.locale = savedLang;
        setCurrentLang(savedLang);
      }

      const familyDoc = await getDoc(doc(db, "families", familyId));
      if (familyDoc.exists()) {
        setInviteCode(familyDoc.data().inviteCode);
      }
    };
    fetchFamily();
  }, [familyId]);

  const handleLanguageChange = async (code: string) => {
    i18n.locale = code;
    setCurrentLang(code);
    onLanguageChange(code);

    // сохраняем в Firestore
    try {
      await setDoc(
        doc(db, "users", user!.uid),
        { language: code },
        { merge: true }, // merge чтобы не перезаписать familyId
      );
    } catch (e) {
      console.log("Failed to save language:", e);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t("account.logoutConfirmTitle"),
      t("account.logoutConfirmMessage"),
      [
        { text: t("account.logoutCancel"), style: "cancel" },
        {
          text: t("account.logoutConfirm"),
          style: "destructive",
          onPress: async () => {
            await signOut(auth);
            onLogout();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Аватар */}
        <View style={styles.avatarBlock}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.displayName?.charAt(0).toUpperCase() ?? "?"}
            </Text>
          </View>
          <Text style={styles.name}>
            {user?.displayName ?? t("account.noName")}
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {/* Инфо */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>{t("account.inviteCode")}</Text>
            <Text style={styles.rowValue} numberOfLines={1}>
              {showInviteCode ? inviteCode : "••••••••"}
            </Text>
            <TouchableOpacity
              onPress={() => setShowInviteCode(!showInviteCode)}
            >
              <Ionicons
                name={showInviteCode ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#aaa"
              />
            </TouchableOpacity>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>{t("account.email")}</Text>
            <Text style={styles.rowValue}>{user?.email}</Text>
          </View>
        </View>

        {/* Язык */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Language</Text>
          {LANGUAGES.map((lang, index) => (
            <React.Fragment key={lang.code}>
              <TouchableOpacity
                style={styles.row}
                onPress={() => handleLanguageChange(lang.code)}
              >
                <Text style={styles.langFlag}>{lang.flag}</Text>
                <Text style={styles.rowLabel}>{lang.label}</Text>
                {currentLang === lang.code && (
                  <Ionicons name="checkmark" size={20} color="#007AFF" />
                )}
              </TouchableOpacity>
              {index < LANGUAGES.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>

        {/* Выход */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>{t("account.logoutConfirm")}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  scrollContent: {
    padding: 24,
    gap: 16,
    paddingBottom: 40,
  },
  avatarBlock: {
    alignItems: "center",
    gap: 8,
    marginTop: 32,
    marginBottom: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#fff",
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  email: {
    fontSize: 14,
    color: "#888",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#999",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    padding: 14,
    paddingBottom: 4,
  },
  langFlag: {
    fontSize: 20,
    marginRight: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
  },
  rowLabel: {
    fontSize: 15,
    color: "#555",
  },
  rowValue: {
    fontSize: 14,
    color: "#aaa",
    maxWidth: "60%",
    textAlign: "right",
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginHorizontal: 14,
  },
  logoutBtn: {
    backgroundColor: "#FF3B30",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
