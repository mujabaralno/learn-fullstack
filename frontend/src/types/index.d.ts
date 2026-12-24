export type User = {
  id: number;
  email: string;
};

export type Note = {
  id: number;
  text: string;
  authorId: number;
  createdAt: string;
};
