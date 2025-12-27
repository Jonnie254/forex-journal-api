import { Router } from "express";
import { activateAccount, registerUser } from "../controllers/auth.controller.js";


let authRouter = Router();
authRouter.post("/register", registerUser);
authRouter.post("/activate", activateAccount);

export default authRouter;