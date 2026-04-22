import { Timestamp } from "firebase/firestore";
import React from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { t } from "../i18n";

const CARD_WIDTH = (Dimensions.get("window").width - 12 * 3) / 2;

interface Task {
  id: string;
  title: string;
  details?: string;
  assignedTo: string;
  status: "pending" | "inProgress" | "done";
  createdAt: Timestamp | null;
}

interface StatusConfig {
  label: string;
  bg: string;
  color: string;
}

const StatusBadge = ({ status }: { status: Task["status"] }) => {
  const config: Record<Task["status"], StatusConfig> = {
    pending: {
      label: t("tasks.status.pending"),
      bg: "#FFF3CD",
      color: "#856404",
    },
    inProgress: {
      label: t("tasks.status.inProgress"),
      bg: "#CCE5FF",
      color: "#004085",
    },
    done: { label: t("tasks.status.done"), bg: "#D1E7DD", color: "#0A3622" },
  };
  const s = config[status];

  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeText, { color: s.color }]}>{s.label}</Text>
    </View>
  );
};

const TaskCard = ({ task }: { task: Task }) => {
  const date =
    task.createdAt instanceof Timestamp
      ? task.createdAt.toDate().toLocaleDateString(undefined, {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : t("tasks.unknownDate");

  return (
    <View style={styles.card}>
      <Text style={styles.title} numberOfLines={2}>
        {task.title}
      </Text>
      <StatusBadge status={task.status} />
      <View style={styles.cardFooter}>
        <Text style={styles.assignee}>👤 {task.assignedTo}</Text>
        <Text style={styles.date}>📅 {date}</Text>
      </View>
    </View>
  );
};

export const TaskList = ({
  tasks,
  onPress,
}: {
  tasks: Task[];
  onPress: (task: Task) => void;
}) => {
  return (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.id}
      numColumns={2}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => onPress(item)}>
          <TaskCard task={item} />
        </TouchableOpacity>
      )}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
    />
  );
};

export type { Task };

const styles = StyleSheet.create({
  list: {
    padding: 12,
    gap: 12,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  cardFooter: {
    marginTop: 4,
    gap: 2,
  },
  assignee: {
    fontSize: 13,
    color: "#555",
  },
  date: {
    fontSize: 11,
    color: "#999",
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
