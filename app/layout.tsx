

import "./globals.css";

export const metadata = {
  title: "Smart Recipe Generator",
  description: "AI-powered recipe generator using ingredients and images",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
