import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ExpenseFlow - Modern Expense Management System",
  description:
    "Streamline your expense management with intelligent automation, powerful analytics, and seamless approval workflows.",
  keywords:
    "expense management, expense tracking, approval workflow, OCR receipts, business expenses",
  authors: [{ name: "ExpenseFlow Team" }],
  openGraph: {
    title: "ExpenseFlow - Modern Expense Management System",
    description:
      "Streamline your expense management with intelligent automation",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-gray-900 text-white antialiased`}
        suppressHydrationWarning
      >
        <Header />
        <main className="pt-16 md:pt-20">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
