// app/layout.js

import { AuthProvider } from '@/context/AuthProvider';

import { Montserrat } from 'next/font/google';
import './globals.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const montserrat = Montserrat({
  variable: '--font-montserrat',
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
});

export const metadata = {
  title: 'Money Mind - Inicio',
  description: 'Administrá tus finanzas personales con MoneyMind.',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${montserrat.variable} h-full`}>
      <body className="font-sans min-h-screen ">
        <AuthProvider>
          <Navbar />
          <div className="pt-[68px]">{children}</div>
          {/* <Footer /> */}
        </AuthProvider>
      </body>
    </html>
  );
}
