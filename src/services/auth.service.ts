import { prisma } from "../lib/prisma.js";
import { Res, UserRegister } from "../interfaces/interfaces.js";
import  bcrypt from "bcrypt";
import { sendActivationEmail } from "./email.service.js";


export class AuthService {
  // User registration code
  async registerUser(user: UserRegister): Promise<Res> {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (existingUser) {
        return {
          success: false,
          message: "Email already in use",
          data: null,
        };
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

      const activationCode = Math.floor(
        100000 + Math.random() * 900000
      ).toString();

      const expiresAt = new Date(Date.now() + 45 * 60 * 1000);

      await prisma.activationCode.create({
        data: {
          userId: newUser.id,
          code: activationCode,
          type: "ACCOUNT_ACTIVATION",
          expiresAt,
        },
      });

      await sendActivationEmail(
        newUser.email,
        newUser.name,
        activationCode
      );

      return {
        success: true,
        message:
          "User registered successfully. Please check your email for the activation code.",
        data: null,
      };
    } catch (error) {
      console.error("Registration error:", error);
      return {
        success: false,
        message: "Registration failed",
        data: null,
      };
    }
  }
  // Activate account code
  async activateAccount( email: string, code: string): Promise<Res> {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return {
          success: false,
          message: "User not found",
          data: null,
        };
      }

      if (user.isActive) {
        return {
          success: false,
          message: "Account already activated",
          data: null,
        };
      }

      const activationCode = await prisma.activationCode.findFirst({
        where: {
          userId: user.id,
          code,
          type: "ACCOUNT_ACTIVATION",
        },
      });

      if (!activationCode) {
        return {
          success: false,
          message: "Invalid activation code",
          data: null,
        };
      }

      if (activationCode.expiresAt < new Date()) {
        return {
          success: false,
          message: "Activation code has expired",
          data: null,
        };
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { isActive: true },
      });

      return {
        success: true,
        message: "Account activated successfully",
        data: null,
      };
    } catch (error) {
      console.error("Activation error:", error);
      return {
        success: false,
        message: "Account activation failed",
        data: null,
      };
    }
  }


}