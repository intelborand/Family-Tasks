// screens/AddTaskScreen.tsx
import { addDoc, collection, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../firebaseConfig";
import { t } from "../i18n";

interface Member {
  id: string;
  name: string;
  role: string;
}

interface AddTaskScreenProps {
  familyId: string;
  onClose: () => void;
  onAdded: () => void;
}

export const AddTaskScreen = ({
  familyId,
  onClose,
  onAdded,
}: AddTaskScreenProps) => {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [saving, setSaving] = useState(false);

  // fetching family members to assign task to
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const snapshot = await getDocs(
          collection(db, "families", familyId, "members"),
        );
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Member[];
        setMembers(data);
      } catch (e) {
        Alert.alert(t("common.error"), "Failed to load members");
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchMembers();
  }, [familyId]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert(t("common.error"), "Enter a task title");
      return;
    }
    if (!selectedMember) {
      Alert.alert(t("common.error"), "Select who to assign the task to");
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "families", familyId, "tasks"), {
        title: title.trim(),
        details: details.trim(),
        assignedTo: selectedMember.name,
        assignedToId: selectedMember.id,
        status: "pending",
        createdAt: new Date(),
      });
      onAdded();
    } catch (e) {
      Alert.alert(t("common.error"), "Failed to save task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.inner}>
          {/* Шапка */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backButton}>
              <Text style={styles.backText}>← {t("common.cancel")}</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t("tasks.addTask")}</Text>
            <View style={{ width: 70 }} />
          </View>

          {/* Title */}
          <View style={styles.section}>
            <Text style={styles.label}>{t("tasks.title")}</Text>
            <TextInput
              style={styles.input}
              placeholder={t("tasks.titlePlaceholder")}
              placeholderTextColor="#aaa"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Details */}
          <View style={styles.section}>
            <Text style={styles.label}>{t("tasks.details")}</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder={t("tasks.detailsPlaceholder")}
              placeholderTextColor="#aaa"
              value={details}
              onChangeText={setDetails}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Assign To */}
          <View style={styles.section}>
            <Text style={styles.label}>{t("tasks.assignTo")}</Text>
            {loadingMembers ? (
              <ActivityIndicator color="#007AFF" style={{ marginTop: 12 }} />
            ) : (
              <View style={styles.membersGrid}>
                {members.map((member) => (
                  <TouchableOpacity
                    key={member.id}
                    style={[
                      styles.memberCard,
                      selectedMember?.id === member.id &&
                        styles.memberCardActive,
                    ]}
                    onPress={() => setSelectedMember(member)}
                  >
                    <View
                      style={[
                        styles.memberAvatar,
                        selectedMember?.id === member.id &&
                          styles.memberAvatarActive,
                      ]}
                    >
                      <Text style={styles.memberAvatarText}>
                        {member.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.memberName,
                        selectedMember?.id === member.id &&
                          styles.memberNameActive,
                      ]}
                    >
                      {member.name}
                    </Text>
                    {member.role === "admin" && (
                      <Text style={styles.memberRole}>admin</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Кнопка сохранить */}
          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>{t("tasks.addTask")}</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  inner: {
    padding: 16,
    gap: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  backButton: {
    paddingVertical: 6,
    paddingRight: 12,
  },
  backText: {
    fontSize: 16,
    color: "#007AFF",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#999",
    textTransform: "uppercase",
    letterSpacing: 0.5,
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
  textArea: {
    height: 100,
    paddingTop: 14,
  },
  membersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  memberCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    gap: 6,
    width: "30%",
    borderWidth: 2,
    borderColor: "transparent",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  memberCardActive: {
    borderColor: "#007AFF",
    backgroundColor: "#F0F7FF",
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E5E5EA",
    alignItems: "center",
    justifyContent: "center",
  },
  memberAvatarActive: {
    backgroundColor: "#007AFF",
  },
  memberAvatarText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  memberName: {
    fontSize: 13,
    fontWeight: "500",
    color: "#1a1a1a",
    textAlign: "center",
  },
  memberNameActive: {
    color: "#007AFF",
    fontWeight: "600",
  },
  memberRole: {
    fontSize: 10,
    color: "#aaa",
    textTransform: "uppercase",
  },
  saveBtn: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
