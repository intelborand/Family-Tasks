import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { Button, View } from "react-native";
import { auth, db } from "../firebaseConfig";

import { AuthScreen } from "./screens/AuthScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";

import { CardDetails } from "./components/cardDetails";
import { Task, TaskList } from "./components/taskCard";

export default function Index() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [familyId, setFamilyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    if (isAuthed && familyId) {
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
    } else {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          setIsAuthed(true);
          // читаем familyId из Firestore
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            setFamilyId(userDoc.data().familyId);
          }
        }
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [isAuthed, familyId]);

  const addTask = async () => {
    if (!familyId) return;
    await addDoc(collection(db, "families", familyId, "tasks"), {
      title: "Купить молоко",
      assignedTo: "Папа",
      status: "done",
      createdAt: new Date(),
    });
  };

  const handleFamilyDone = (id: string) => {
    setFamilyId(id);
  };

  if (loading) return null; // или сплэш экран

  if (!isAuthed) return <AuthScreen onAuth={() => setIsAuthed(true)} />;
  if (!familyId) return <OnboardingScreen onDone={handleFamilyDone} />;

  // если задача выбрана — показываем детали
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

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Button title="Добавить задачу" onPress={() => addTask()} />
      <TaskList tasks={tasks} onPress={setSelectedTask} />
    </View>
  );
}
