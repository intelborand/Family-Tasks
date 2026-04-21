// CardDetails.tsx
import { Timestamp, deleteDoc, doc, updateDoc } from "firebase/firestore";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../../firebaseConfig";
import { Task } from "./taskCard";

interface CardDetailsProps {
  task: Task;
  familyId: string;
  onClose: () => void;
  onDeleted: () => void;
  onUpdated: (updatedTask: Task) => void;
}

const STATUSES: {
  value: Task["status"];
  label: string;
  bg: string;
  color: string;
}[] = [
  { value: "pending", label: "В ожидании", bg: "#FFF3CD", color: "#856404" },
  { value: "inProgress", label: "В процессе", bg: "#CCE5FF", color: "#004085" },
  { value: "done", label: "Готово", bg: "#D1E7DD", color: "#0A3622" },
];

export const CardDetails = ({
  task,
  familyId,
  onClose,
  onDeleted,
  onUpdated,
}: CardDetailsProps) => {
  const [status, setStatus] = useState<Task["status"]>(task.status);
  const [loading, setLoading] = useState(false);

  const date =
    task.createdAt instanceof Timestamp
      ? task.createdAt.toDate().toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : "Дата неизвестна";

  const handleStatusChange = async (newStatus: Task["status"]) => {
    setStatus(newStatus);
    try {
      await updateDoc(doc(db, "families", familyId, "tasks", task.id), {
        status: newStatus,
      });
      onUpdated({ ...task, status: newStatus });
    } catch (e) {
      Alert.alert("Ошибка", "Не удалось обновить статус");
      setStatus(task.status); // откатываем
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Удалить задачу?",
      `"${task.title}" будет удалена безвозвратно.`,
      [
        { text: "Отмена", style: "cancel" },
        {
          text: "Удалить",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              await deleteDoc(doc(db, "families", familyId, "tasks", task.id));
              onDeleted();
            } catch (e) {
              Alert.alert("Ошибка", "Не удалось удалить задачу");
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const currentStatus = STATUSES.find((s) => s.value === status)!;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Шапка */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backButton}>
          <Text style={styles.backText}>← Назад</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Задача</Text>
        <View style={{ width: 70 }} />
      </View>

      {/* Основная инфо */}
      <View style={styles.card}>
        <Text style={styles.taskTitle}>{task.title}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Назначено</Text>
          <Text style={styles.infoValue}>👤 {task.assignedTo}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Создано</Text>
          <Text style={styles.infoValue}>📅 {date}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Статус</Text>
          <View style={[styles.badge, { backgroundColor: currentStatus.bg }]}>
            <Text style={[styles.badgeText, { color: currentStatus.color }]}>
              {currentStatus.label}
            </Text>
          </View>
        </View>
      </View>

      {/* Изменить статус */}
      <Text style={styles.sectionTitle}>Изменить статус</Text>
      <View style={styles.statusGroup}>
        {STATUSES.map((s) => (
          <TouchableOpacity
            key={s.value}
            style={[
              styles.statusButton,
              { backgroundColor: s.bg, borderColor: s.color },
              status === s.value && styles.statusButtonActive,
            ]}
            onPress={() => handleStatusChange(s.value)}
          >
            <Text style={[styles.statusButtonText, { color: s.color }]}>
              {status === s.value ? "✓ " : ""}
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Удалить */}
      <TouchableOpacity
        style={[styles.deleteButton, loading && styles.deleteButtonDisabled]}
        onPress={handleDelete}
        disabled={loading}
      >
        <Text style={styles.deleteButtonText}>
          {loading ? "Удаление..." : "🗑 Удалить задачу"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
    backgroundColor: "#F2F2F7",
    minHeight: "100%",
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
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  taskTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    color: "#999",
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#999",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 4,
  },
  statusGroup: {
    gap: 10,
  },
  statusButton: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  statusButtonActive: {
    borderWidth: 2.5,
  },
  statusButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#FF3B30",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  deleteButtonDisabled: {
    opacity: 0.5,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
