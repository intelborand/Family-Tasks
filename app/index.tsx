import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { auth, db } from "../firebaseConfig";

import { AuthScreen } from "./screens/AuthScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";

import { CardDetails } from "./components/cardDetails";
import { Task, TaskList } from "./components/taskCard";

import { SafeAreaView } from "react-native-safe-area-context";
import { TabBar } from "./components/TabBar";
import i18n from "./i18n";
import { AccountScreen } from "./screens/AccountScreen";
import { AddTaskScreen } from "./screens/AddTaskScreen";

export default function Index() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [familyId, setFamilyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [locale, setLocale] = useState(i18n.locale);

  const [activeTab, setActiveTab] = useState<"dashboard" | "account">(
    "dashboard",
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsAuthed(true);
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            setFamilyId(userDoc.data().familyId);
          }
        } catch (e) {
          console.log(e);
        }
      } else {
        setIsAuthed(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthed || !familyId) return;

    const unsubscribe = onSnapshot(
      collection(db, "families", familyId, "tasks"),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTasks(data as any);
      },
    );
    return () => unsubscribe();
  }, [isAuthed, familyId]);

  const handleFamilyDone = (id: string) => {
    setFamilyId(id);
  };

  if (loading) return null;
  if (!isAuthed) return <AuthScreen onAuth={() => setIsAuthed(true)} />;
  if (!familyId) return <OnboardingScreen onDone={handleFamilyDone} />;

  if (selectedTask) {
    return (
      <CardDetails
        task={selectedTask}
        familyId={familyId}
        onClose={() => setSelectedTask(null)}
        onDeleted={() => setSelectedTask(null)}
        onUpdated={(updated) => setSelectedTask(updated)}
      />
    );
  }

  if (showAddTask) {
    return (
      <AddTaskScreen
        familyId={familyId}
        onClose={() => setShowAddTask(false)}
        onAdded={() => setShowAddTask(false)}
      />
    );
  }

  // рендер основного контента
  const renderScreen = () => {
    if (activeTab === "account") {
      return (
        <AccountScreen
          familyId={familyId}
          onLogout={() => {
            setIsAuthed(false);
            setFamilyId(null);
          }}
          onLanguageChange={(code) => {
            i18n.locale = code;
            setLocale(code);
          }}
        />
      );
    }
    return <TaskList tasks={tasks} onPress={setSelectedTask} />;
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F2F2F7" }}>
      {renderScreen()}
      <TabBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddTask={() => setShowAddTask(true)}
      />
    </SafeAreaView>
  );
}
