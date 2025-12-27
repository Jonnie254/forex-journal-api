import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";


const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({})
);

app.use("/api/v1", authRouter);

app.listen(3005, () => {
  console.log("Server is running on port 3005");
});