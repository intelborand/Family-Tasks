import { Ionicons } from "@expo/vector-icons";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../firebaseConfig";

interface AccountScreenProps {
  familyId: string;
  onLogout: () => void;
}

export const AccountScreen = ({ familyId, onLogout }: AccountScreenProps) => {
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [showInviteCode, setShowInviteCode] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchFamily = async () => {
      const familyDoc = await getDoc(doc(db, "families", familyId));
      if (familyDoc.exists()) {
        setInviteCode(familyDoc.data().inviteCode);
      }
    };
    fetchFamily();
  }, [familyId]);

  const handleLogout = () => {
    Alert.alert("Sign out?", "You will need to sign in again.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await signOut(auth);
          onLogout();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Аватар */}
      <View style={styles.avatarBlock}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.displayName?.charAt(0).toUpperCase() ?? "?"}
          </Text>
        </View>
        <Text style={styles.name}>{user?.displayName ?? "No name"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Инфо */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Invite Code</Text>
          <Text style={styles.rowValue} numberOfLines={1}>
            {showInviteCode ? inviteCode : "••••••••"}
          </Text>
          <TouchableOpacity onPress={() => setShowInviteCode(!showInviteCode)}>
            <Ionicons
              name={showInviteCode ? "eye-off-outline" : "eye-outline"}
              size={20}
              color="#aaa"
            />
          </TouchableOpacity>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Email</Text>
          <Text style={styles.rowValue}>{user?.email}</Text>
        </View>
      </View>

      {/* Выход */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    padding: 24,
    gap: 20,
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
