export interface MailConfig {
  host?: string;
  port?: number;
  secure?: boolean;
  service?: string;   
  requireTLS?: {
    rejectUnauthorized: boolean;
  };
 auth?: {
    user: string;
    pass: string;
  };
}