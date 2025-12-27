import { Router } from "express";
import { activateAccount,
     activateViaToken,
     loginUser,
     registerUser,
    resendActivationCode,  } from "../controllers/auth.controller.js";


let authRouter = Router();
authRouter.post("/register", registerUser);
authRouter.post("/activate", activateAccount);
authRouter.get("/activate-via-token", activateViaToken);
authRouter.post("/resend-activation", resendActivationCode);
authRouter.post("/login", loginUser);

export default authRouter;