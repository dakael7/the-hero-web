export interface AdminUser {
  uid: string;
  email: string;
  role: 'admin' | 'editor'; // Puedes ampliar roles en el futuro
  name?: string;
  createdAt: Date;
}