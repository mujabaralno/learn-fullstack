import { readFile, writeFile } from "node:fs/promises";
import fetchSample from "./fetch.js";

interface Todo {
  id: number;
  title: string;
  status: boolean;
}

async function loadTodos(): Promise<Todo[]> {
  let todos: Todo[] = [];
  try {
    const rawText = await readFile("./todos.json", "utf-8");

    todos = JSON.parse(rawText) as Todo[];
  } catch (err) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      err.code === "ENOENT"
    ) {
    } else {
      throw err;
    }
  }

  return todos;
}

async function saveTodos(todos: Todo[]): Promise<void> {
  try {
    const addTodos = JSON.stringify(todos, null, 2);
    await writeFile("todos.json", addTodos, "utf-8");
  } catch (err) {
    throw err;
  }
}

async function main() {
  const loadTodo = await loadTodos();
  const getData = await fetchSample()

  console.log("data: ", getData)

  const title = process.argv[2];

  if (!title) { console.log("Cara pakai: npm run dev -- <judul>"); return; }

  const newTodo: Todo = { id: Date.now(), title, status: false };

  loadTodo.push(newTodo)

  await saveTodos(loadTodo);

  console.log("Berhasil disimpan!");
}

main();
