import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useMemo, useState } from 'react';
import { useGymData } from '../context/GymDataContext';
import {
  buildJoinMessage,
  buildWhatsAppUrl,
  formatRs,
  triggerExternalLink,
} from '../utils/whatsapp';

interface JoinModalProps {
  open: boolean;
  initialPackageId?: string | null;
  onClose: () => void;
}

export function JoinModal({ open, initialPackageId, onClose }: JoinModalProps) {
  const { packages, settings } = useGymData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [error, setError] = useState('');
  const [confirmedUrl, setConfirmedUrl] = useState<string | null>(null);
  const [confirmedMsg, setConfirmedMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      const defaultId =
        initialPackageId ||
        packages.find((p) => p.featured)?.id ||
        packages[0]?.id ||
        '';
      setSelectedPackageId(defaultId);
      setError('');
      setConfirmedUrl(null);
      setConfirmedMsg('');
      setCopied(false);
    }
  }, [open, initialPackageId, packages]);

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) ?? packages[0] ?? null,
    [packages, selectedPackageId],
  );

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage) {
      setError('Please select a package.');
      return;
    }

    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }

    setError('');
    const message = buildJoinMessage({
      customerName: cleanName,
      customerPhone: cleanPhone,
      packageName: selectedPackage.name,
      price: selectedPackage.price,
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
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121215] rounded-lg overflow-hidden shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-white/10">
              <h2 className="font-display text-2xl font-bold tracking-wide text-zinc-950 dark:text-white">
                Join {settings.gymName}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close join form"
                className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {confirmedUrl ? (
                <div className="space-y-4">
                  <div className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] p-4 rounded-md space-y-2">
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                      Ready to Send on WhatsApp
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
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirm} className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Select Package
                    </label>
                    <div className="grid grid-cols-1 gap-2.5 max-h-56 overflow-y-auto pr-1">
                      {packages.map((pkg) => {
                        const isSelected = selectedPackage?.id === pkg.id;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => setSelectedPackageId(pkg.id)}
                            className={`w-full text-left p-3.5 rounded-md border transition-colors flex items-center justify-between gap-3 ${
                              isSelected
                                ? 'border-[#DC2626] bg-red-50 dark:bg-[#1F0B0D]'
                                : 'border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] hover:border-zinc-300 dark:hover:border-white/25'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                                  {pkg.name}
                                </span>
                                <span className="text-xs text-zinc-600 dark:text-zinc-400">
                                  · {pkg.billingCycle}
                                </span>
                              </div>
                              <p className="text-xs text-zinc-600 dark:text-zinc-400 truncate mt-0.5">
                                {pkg.description}
                              </p>
                            </div>
                            <span className="font-mono text-base font-semibold text-[#DC2626] dark:text-[#EF4444] tabular-nums shrink-0">
                              Rs. {formatRs(pkg.price)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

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
                        placeholder="Your name"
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

                  {error ? (
                    <p className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">{error}</p>
                  ) : null}

                  <button
                    type="submit"
                    className="w-full py-3 px-5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-md transition-colors duration-150"
                  >
                    Confirm &amp; Join via WhatsApp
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
