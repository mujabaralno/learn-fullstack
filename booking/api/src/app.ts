import express, { type Express } from "express";
import authRouter from "./routes/auth";
import fieldsRouter from "./routes/fields";
import bookingRouter from "./routes/booking";
import session from "express-session";
import cors from 'cors'

const app: Express = express();

app.use(express.json());


app.use(
  session({
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", secure: false },
  }),
);

app.use(cors({ origin: "http://localhost:5173", credentials: true }))

app.use(authRouter)
app.use(fieldsRouter)
app.use(bookingRouter)

export default  app