import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Tab = "dashboard" | "account";

interface TabBarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  onAddTask: () => void;
}

export const TabBar = ({ activeTab, onTabChange, onAddTask }: TabBarProps) => {
  return (
    <View style={styles.container}>
      {/* Dashboard */}
      <TouchableOpacity
        style={styles.tab}
        onPress={() => onTabChange("dashboard")}
      >
        <Text
          style={[
            styles.tabIcon,
            activeTab === "dashboard" && styles.tabIconActive,
          ]}
        >
          🏠
        </Text>
        <Text
          style={[
            styles.tabLabel,
            activeTab === "dashboard" && styles.tabLabelActive,
          ]}
        >
          Dashboard
        </Text>
      </TouchableOpacity>

      {/* Add Task — центральная кнопка */}
      <TouchableOpacity style={styles.addButton} onPress={onAddTask}>
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      {/* My Account */}
      <TouchableOpacity
        style={styles.tab}
        onPress={() => onTabChange("account")}
      >
        <Text
          style={[
            styles.tabIcon,
            activeTab === "account" && styles.tabIconActive,
          ]}
        >
          👤
        </Text>
        <Text
          style={[
            styles.tabLabel,
            activeTab === "account" && styles.tabLabelActive,
          ]}
        >
          Account
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingBottom: 12,
    paddingTop: 12,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 10,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  tabIcon: {
    fontSize: 18,
    opacity: 0.4,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "#aaa",
  },
  tabLabelActive: {
    color: "#007AFF",
    fontWeight: "600",
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 28,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonText: {
    fontSize: 20,
    color: "#fff",
    lineHeight: 32,
  },
});
