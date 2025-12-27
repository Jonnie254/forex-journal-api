import e, { Request, Response } from "express";
import { Res, UserLogin, UserRegister } from "../interfaces/interfaces.js";
import { AuthService } from "../services/auth.service.js";



const authService = new AuthService();

export const loginUser = async (req: Request, res: Response) => {
  let user: UserLogin = req.body;
  let response: Res = await authService.loginUser(user);
  if (response.success) {
    res.status(200).json(response);
  } else {
    res.status(400).json(response);
  }
};

export const registerUser = async (req: Request, res: Response) => {
  let user: UserRegister = req.body;
  let response: Res = await authService.registerUser(user);
  if (response.success) {
    res.status(201).json(response);
  } else {
    res.status(400).json(response);
  }
};

export const activateAccount = async (req: Request, res: Response) => {
  const { email, code } = req.body;
  let response: Res = await authService.activateAccount(email, code);
  if (response.success) {
    res.status(200).json(response);
  }
  else {
    res.status(400).json(response);
  }
};

export const activateViaToken = async (req: Request, res: Response) => {
  const { token } = req.query as { token: string };
  let response: Res = await authService.activateAccountByToken(token);  
  if (response.success) {
    res.status(200).json(response);
  }
  else {
    res.status(400).json(response);
  }
};

export const resendActivationCode = async (req: Request, res: Response) => {
  const { email } = req.body;
  let response: Res = await authService.resendActivationEmail(email);
  if (response.success) {
    res.status(200).json(response);
  } else {
    res.status(400).json(response);
  }
};