import { AuthProvider } from '../context/AuthContext';
import "./globals.css";

export const metadata = {
  title: "SafetyFirst Insurance",
  description: "Modern Insurance Claim System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
