import { Check, Copy, ExternalLink, Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useMemo, useState } from 'react';
import { useGymData } from '../context/GymDataContext';
import { ShopItem } from '../types';
import {
  buildShopOrderMessage,
  buildWhatsAppUrl,
  formatRs,
  triggerExternalLink,
} from '../utils/whatsapp';
import { SafeImage } from './SafeImage';

interface ShopOrderModalProps {
  item: ShopItem | null;
  onClose: () => void;
}

export function ShopOrderModal({ item, onClose }: ShopOrderModalProps) {
  const { settings } = useGymData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [confirmedUrl, setConfirmedUrl] = useState<string | null>(null);
  const [confirmedMsg, setConfirmedMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (item) {
      setQty(1);
      setError('');
      setConfirmedUrl(null);
      setConfirmedMsg('');
      setCopied(false);
    }
  }, [item]);

  const total = useMemo(() => {
    if (!item) return 0;
    return item.price * qty;
  }, [item, qty]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (cleanAddress.length < 4) {
      setError('Please enter your delivery address.');
      return;
    }

    setError('');
    const message = buildShopOrderMessage({
      itemName: item.name,
      price: item.price,
      qty,
      total,
      customerName: cleanName,
      customerPhone: cleanPhone,
      customerAddress: cleanAddress,
    });
    const url = buildWhatsAppUrl(settings.whatsappNumber, message);
    setConfirmedMsg(message);
    setConfirmedUrl(url);
    triggerExternalLink(url);
  };

  const handleCopy = async () => {
    if (!confirmedMsg) return;
    try {
      await navigator.clipboard.writeText(confirmedMsg);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <AnimatePresence>
      {item ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121215] rounded-lg overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-white/10">
              <h2 className="font-display text-2xl font-bold tracking-wide text-zinc-950 dark:text-white">
                Order Item
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order form"
                className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4 border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] p-3.5 rounded-md">
                <SafeImage
                  src={item.photoUrl}
                  alt={item.name}
                  className="w-20 h-16 object-cover rounded shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">{item.category}</p>
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white truncate">
                    {item.name}
                  </h3>
                  <p className="font-mono text-sm font-semibold text-[#DC2626] dark:text-[#EF4444] tabular-nums mt-0.5">
                    Rs. {formatRs(item.price)}
                  </p>
                </div>
              </div>

              {confirmedUrl ? (
                <div className="space-y-4">
                  <div className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] p-4 rounded-md space-y-2">
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                      Order Ready for WhatsApp
                    </p>
                    <pre className="text-xs font-mono text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">
                      {confirmedMsg}
                    </pre>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href={confirmedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-md transition-colors"
                    >
                      <span>Open WhatsApp</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-zinc-300 dark:border-white/15 hover:border-zinc-400 dark:hover:border-white/30 text-zinc-700 dark:text-zinc-200 text-sm font-medium rounded-md transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-[#22C55E]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirm} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Phone
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={25}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="077 123 4567"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Address
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={180}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Delivery street, city"
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-[#09090B] border border-zinc-300 dark:border-white/15 focus:border-[#DC2626] focus:outline-none rounded-md text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] p-4 rounded-md">
                    <div>
                      <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        Qty
                      </span>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          aria-label="Decrease quantity"
                          className="w-9 h-9 inline-flex items-center justify-center border border-zinc-300 dark:border-white/15 rounded hover:border-zinc-500 dark:hover:border-white/35 text-zinc-900 dark:text-white transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          value={qty}
                          onChange={(e) =>
                            setQty(
                              Math.max(1, Math.min(99, Number(e.target.value) || 1)),
                            )
                          }
                          className="w-14 h-9 text-center font-mono text-sm font-semibold bg-white dark:bg-[#121215] border border-zinc-300 dark:border-white/15 rounded text-zinc-950 dark:text-white tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.min(99, q + 1))}
                          aria-label="Increase quantity"
                          className="w-9 h-9 inline-flex items-center justify-center border border-zinc-300 dark:border-white/15 rounded hover:border-zinc-500 dark:hover:border-white/35 text-zinc-900 dark:text-white transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        Total
                      </span>
                      <span className="font-mono text-2xl font-semibold text-zinc-950 dark:text-white tabular-nums">
                        Rs. {formatRs(total)}
                      </span>
                    </div>
                  </div>

                  {error ? (
                    <p className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">{error}</p>
                  ) : null}

                  <button
                    type="submit"
                    className="w-full py-3 px-5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-md transition-colors duration-150"
                  >
                    Confirm &amp; Order via WhatsApp
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
