import app from "./app.js";
import request from "supertest";
import { describe, it, expect } from "vitest";

describe("auth & notes", () => {
  const agentA = request.agent(app);
  const agentB = request.agent(app);
  const stamp = Date.now();
  const userA = { email: `a-${stamp}@test.com`, password: "password123" };
  const userB = { email: `b-${stamp}@test.com`, password: "password123" };
  let noteId: string | number;

  it("register berhasil", async () => {
    const res = await agentA.post("/register").send(userA);
    expect(res.status).toBe(201);
  });

  it("login berhasil", async () => {
    const res = await agentA.post("/login").send(userA);
    expect(res.status).toBe(200);
  });

  it("berhasil membuat note", async () => {
    const res = await agentA.post("/notes").send({ text: "Halo ini text testing" });
    expect(res.status).toBe(201);
    noteId = res.body.id; 
    expect(noteId).toBeDefined();
  });

  it("note muncul di daftar", async () => {
    const res = await agentA.get("/notes");
    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: noteId })]),
    );
  });

  it("user B tidak bisa melihat note user A", async () => {
    await agentB.post("/register").send(userB).expect(201);
    await agentB.post("/login").send(userB).expect(200);

    const res = await agentB.get(`/notes/${noteId}`);
    expect(res.status).toBe(404);
  });

  it("user A bisa menghapus note", async () => {
    await agentA.delete(`/notes/${noteId}`).expect(200);
    await agentA.get(`/notes/${noteId}`).expect(404);
  });
});