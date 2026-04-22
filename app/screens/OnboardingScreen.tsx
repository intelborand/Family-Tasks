// screens/OnboardingScreen.tsx
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../firebaseConfig";
import { t } from "../i18n";

interface OnboardingScreenProps {
  onDone: (familyId: string) => void;
}

// генерируем случайный 4-символьный код
const generateCode = () =>
  Math.random().toString(36).substring(2, 6).toUpperCase();

export const OnboardingScreen = ({ onDone }: OnboardingScreenProps) => {
  const [mode, setMode] = useState<"choose" | "create" | "join">("choose");
  const [familyName, setFamilyName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);

  // --- Создать семью ---
  const handleCreate = async () => {
    if (!familyName.trim()) {
      Alert.alert(t("common.error"), t("onboarding.errorFillName"));
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser!;
      const familyRef = doc(collection(db, "families"));
      const code = generateCode();

      await setDoc(familyRef, {
        name: familyName.trim(),
        inviteCode: code,
        createdBy: user.uid,
        createdAt: new Date(),
      });

      // добавляем создателя как admin
      await setDoc(doc(db, "families", familyRef.id, "members", user.uid), {
        name: user.displayName || "Без имени",
        role: "admin",
        joinedAt: new Date(),
      });

      await setDoc(doc(db, "users", user.uid), { familyId: familyRef.id });

      Alert.alert(
        "🎉" + t("onboarding.successTitle"),
        t("onboarding.successMessage", { code }),
        [
          {
            text: t("onboarding.successBtn"),
            onPress: () => onDone(familyRef.id),
          },
        ],
      );
    } catch (e: any) {
      Alert.alert(t("common.error"), e.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Войти по коду ---
  const handleJoin = async () => {
    if (!inviteCode.trim()) {
      Alert.alert(t("common.error"), t("onboarding.errorFillCode"));
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser!;

      // ищем семью по коду
      const q = query(
        collection(db, "families"),
        where("inviteCode", "==", inviteCode.trim().toUpperCase()),
      );
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        Alert.alert(t("common.error"), t("onboarding.errorNotFound"));
        return;
      }

      const familyDoc = snapshot.docs[0];

      // проверяем — вдруг уже состоит в семье
      const memberRef = doc(db, "families", familyDoc.id, "members", user.uid);
      const memberSnap = await getDoc(memberRef);

      if (memberSnap.exists()) {
        // уже в семье — просто входим
        onDone(familyDoc.id);
        return;
      }

      // добавляем как member
      await setDoc(memberRef, {
        name: user.displayName || "Без имени",
        role: "member",
        joinedAt: new Date(),
      });

      await setDoc(doc(db, "users", user.uid), { familyId: familyDoc.id });

      onDone(familyDoc.id);
    } catch (e: any) {
      Alert.alert(t("common.error"), e.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Экран выбора ---
  if (mode === "choose") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.titleBlock}>
          <Text style={styles.emoji}>👨‍👩‍👧‍👦</Text>
          <Text style={styles.title}>{t("onboarding.title")}</Text>
          <Text style={styles.subtitle}>{t("onboarding.subtitle")}</Text>
        </View>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => setMode("create")}
        >
          <Text style={styles.optionEmoji}>🏠</Text>
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>
              {t("onboarding.createFamily")}
            </Text>
            <Text style={styles.optionDesc}>{t("onboarding.createDesc")}</Text>
          </View>
          <Text style={styles.optionArrow}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => setMode("join")}
        >
          <Text style={styles.optionEmoji}>🔑</Text>
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>{t("onboarding.joinFamily")}</Text>
            <Text style={styles.optionDesc}>{t("onboarding.joinDesc")}</Text>
          </View>
          <Text style={styles.optionArrow}>→</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // --- Создать / Войти ---
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.inner}>
          <TouchableOpacity
            onPress={() => setMode("choose")}
            style={styles.backButton}
          >
            <Text style={styles.backText}>{t("onboarding.back")}</Text>
          </TouchableOpacity>

          <View style={styles.titleBlock}>
            <Text style={styles.emoji}>{mode === "create" ? "🏠" : "🔑"}</Text>
            <Text style={styles.title}>
              {mode === "create"
                ? t("onboarding.createFamily")
                : t("onboarding.joinFamily")}
            </Text>
          </View>

          {mode === "create" ? (
            <>
              <TextInput
                style={styles.input}
                placeholder={t("onboarding.familyNamePlaceholder")}
                placeholderTextColor="#aaa"
                value={familyName}
                onChangeText={setFamilyName}
                autoCapitalize="words"
              />
              <TouchableOpacity
                style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                onPress={handleCreate}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitText}>
                    {t("onboarding.create")}
                  </Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TextInput
                style={[styles.input, styles.codeInput]}
                placeholder={t("onboarding.codePlaceholder")}
                placeholderTextColor="#aaa"
                value={inviteCode}
                onChangeText={setInviteCode}
                autoCapitalize="characters"
                maxLength={4}
              />
              <TouchableOpacity
                style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                onPress={handleJoin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitText}>{t("onboarding.join")}</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    padding: 24,
    justifyContent: "center",
    gap: 16,
  },
  inner: {
    flex: 1,
    justifyContent: "center",
    gap: 16,
  },
  titleBlock: {
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  emoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  subtitle: {
    fontSize: 15,
    color: "#888",
    textAlign: "center",
  },
  optionCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  optionEmoji: {
    fontSize: 28,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  optionDesc: {
    fontSize: 13,
    color: "#888",
  },
  optionArrow: {
    fontSize: 18,
    color: "#ccc",
  },
  backButton: {
    marginBottom: 8,
  },
  backText: {
    fontSize: 16,
    color: "#007AFF",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#1a1a1a",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  codeInput: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 8,
  },
  submitBtn: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
