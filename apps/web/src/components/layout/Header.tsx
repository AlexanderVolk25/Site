'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, ShoppingCart, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { items } = useCart();

  const navLinks = [
    { href: '/', label: 'Главная' },
    { href: '/news', label: 'Новости' },
    { href: '/shop', label: 'Магазин' },
    { href: '/top', label: 'Топ' },
    { href: '/how-to-play', label: 'Как играть' },
    { href: '/rules', label: 'Правила' },
  ];

  return (
    <header className="bg-mc-panel border-b-2 border-mc-border sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="font-minecraft text-mc-green text-sm md:text-base hover:text-white transition-colors">
            ⛏️ MyCraft
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} className="text-gray-400 hover:text-white transition-colors text-sm">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/shop/cart" className="relative text-gray-400 hover:text-white transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {items.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-mc-green text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </Link>
            <Link href="/cabinet" className="text-gray-400 hover:text-white transition-colors">
              <User className="w-5 h-5" />
            </Link>
            <button
              className="md:hidden text-gray-400 hover:text-white"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="md:hidden pb-4 space-y-2">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2 text-gray-400 hover:text-white transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
