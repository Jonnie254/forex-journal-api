import path from "path";
import ejs from "ejs";
import { sendMail } from "../bg-services/helpermail.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const sendActivationEmail = async (
  email: string,
  name: string,
  activationCode: string,
  activationLink: string
) => {
  const templatePath = path.join(
    __dirname,
    "../../templates/activation-account.ejs"
  );

  const html = await ejs.renderFile(templatePath, {
    name,
    activationCode,
    activationLink, 
  });

  await sendMail({
    from: '"Forex Journal" <no-reply@forex.com>',
    to: email,
    subject: "Activate your account",
    html,
  });
};
