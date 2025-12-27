import { prisma } from "../lib/prisma.js";
import { Res, UserLogin, UserRegister } from "../interfaces/interfaces.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sendActivationEmail } from "./email.service.js";
import { randomUUID } from "crypto";

export class AuthService {
  // User registration
  async registerUser(user: UserRegister): Promise<Res> {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (existingUser) {
        return { success: false, message: "Email already in use", data: null };
      }

      const hashedPassword = await bcrypt.hash(user.password, 6);

      const newUser = await prisma.user.create({
        data: {
          email: user.email,
          password: hashedPassword,
          name: user.name,
          isActive: false,
        },
      });

      const activationCode = Math.floor(100000 + Math.random() * 900000).toString();
      const activationToken = randomUUID();
      const expiresAt = new Date(Date.now() + 45 * 60 * 1000);

      await prisma.activationCode.create({
        data: {
          userId: newUser.id,
          code: activationCode,
          token: activationToken,
          type: "ACCOUNT_ACTIVATION",
          expiresAt,
        },
      });

      await sendActivationEmail(
        newUser.email,
        newUser.name,
        activationCode,
        `https://yourdomain.com/activate?token=${activationToken}`
      );

      return {
        success: true,
        message: "User registered successfully. Please check your email for the activation code or link.",
        data: null,
      };
    } catch (error) {
      return { success: false, message: "Registration failed", data: null };
    }
  }

  // Activate account via code
  async activateAccount(email: string, code: string): Promise<Res> {
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) return { success: false, message: "User not found", data: null };
      if (user.isActive) return { success: false, message: "Account already activated", data: null };

      const activation = await prisma.activationCode.findFirst({
        where: { userId: user.id, code, type: "ACCOUNT_ACTIVATION", used: false },
      });

      if (!activation) return { success: false, message: "Invalid or used activation code", data: null };
      if (activation.expiresAt < new Date()) return { success: false, message: "Activation code expired", data: null };

      await prisma.user.update({ where: { id: user.id }, data: { isActive: true } });
      await prisma.activationCode.update({ where: { id: activation.id }, data: { used: true } });

      return { success: true, message: "Account activated successfully", data: null };
    } catch (error) {
      return { success: false, message: "Account activation failed", data: null };
    }
  }

  // Activate account via token link
  async activateAccountByToken(token: string): Promise<Res> {
    try {
      const activation = await prisma.activationCode.findFirst({
        where: { token, type: "ACCOUNT_ACTIVATION", used: false },
        include: { user: true },
      });

      if (!activation) return { success: false, message: "Invalid or used token", data: null };
      if (activation.expiresAt < new Date()) return { success: false, message: "Token expired", data: null };

      await prisma.user.update({ where: { id: activation.userId }, data: { isActive: true } });
      await prisma.activationCode.update({ where: { id: activation.id }, data: { used: true } });

      return { success: true, message: "Account activated successfully", data: null };
    } catch (error) {
      return { success: false, message: "Activation failed", data: null };
    }
  }

  // Resend activation email
  async resendActivationEmail(email: string): Promise<Res> {
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) 
        return { success: false, message: "User not found", data: null };
      if (user.isActive)
         return { success: false, message: "Account already active", data: null };

      await prisma.activationCode.updateMany({
        where: { userId: user.id, type: "ACCOUNT_ACTIVATION", used: false },
        data: { used: true },
      });

      const activationCode = Math.floor(100000 + Math.random() * 900000).toString();
      const activationToken = randomUUID();
      const expiresAt = new Date(Date.now() + 45 * 60 * 1000);

      await prisma.activationCode.create({
        data: { userId: user.id, code: activationCode, token: activationToken, type: "ACCOUNT_ACTIVATION", expiresAt },
      });

      await sendActivationEmail(
        user.email,
        user.name,
        activationCode,
        `https://yourdomain.com/activate?token=${activationToken}`
      );

      return { success: true, message: "Activation email resent", data: null };
    } catch (error) {

      return { success: false, message: "Failed to resend activation email", data: null };
    }
  }

  async loginUser(userDetails: UserLogin): Promise<Res> {
    try {
      const user = await prisma.user.findUnique({
        where: { 
          email: userDetails.email,
          isActive: true 
        },
      });
      if (!user) {
        return {
          success: false,
          message: "User with this email does not exist",
          data: null,
        };
      }
       if (!user.isActive) {
        return {
          success: false,
          message: "User account is inactive",
          data: null,
        };
      }
       const passwordMatch = await bcrypt.compare(
        userDetails.password,
        user.password
      );
      if (!passwordMatch) {
        return {
          success: false,
          message: "Invalid password",
          data: null,
        };
      }
      const token = jwt.sign(
        { email: user.email },
        process.env.JWT_SECRET as string,
        { expiresIn: "1h" }
      );
      return {
        success: true,
        message: "User logged in successfully",
        data: token,
      };
    } catch (error: any) {
      return {
        success: false,
        message: "An error occurred while logging in user",
        data: null,
      };
    } 
    }
  }


        
