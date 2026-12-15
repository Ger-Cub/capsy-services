import React, { useState, useRef, useCallback, Suspense } from 'react';
import LucideIcon from './LucideIcon';
import { getCrmContactUrl } from '../config/api';
const LeafletMap = React.lazy(() => import('./LeafletMap'));

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function ContactSection() {
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [honeypot, setHoneypot] = useState(''); // champ piège anti-bot (caché)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Généré une seule fois par montage (anti-double-soumission)
  const requestIdRef = useRef<string>(generateUUID());

  const handleMessageSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(getCrmContactUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          email: formEmail.trim(),
          phone: formPhone.trim() || undefined,
          message: formMessage.trim(),
          request_id: requestIdRef.current,
          page_source: window.location.href,
          honeypot,
        }),
      });

      let data: any;
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok || !data.success) {
        throw new Error(data.error || `Erreur ${response.status} — veuillez réessayer.`);
      }

      // Succès : réinitialisation + nouveau request_id pour une future soumission
      setIsSubmitted(true);
      setFormName('');
      setFormEmail('');
      setFormPhone('');
      setFormMessage('');
      setHoneypot('');
      requestIdRef.current = generateUUID();

      setTimeout(() => setIsSubmitted(false), 7000);
    } catch (err: any) {
      setSubmitError(err.message || 'Une erreur inattendue est survenue. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  }, [formName, formEmail, formPhone, formMessage, honeypot, isSubmitting]);

  return (
    <section className="py-20 bg-white" id="contact">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Title Alignment */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-confidence/20 border border-brand-confidence/40 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-dark">CAPSY ACCUEIL</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-poppins font-black text-brand-wellbeing tracking-tight mt-1">
            Contactez Notre Centre
          </h2>
          <p className="text-sm text-brand-gray-text mt-3">
            Une question, un doute, besoin d'un renseignement immédiat ? Nos secrétaires cliniques vous répondent tous les jours ouvrables de la semaine.
          </p>
        </div>

        {/* Emergency Alert Callout (N°11) */}
        {/* <div className="mb-10 max-w-4xl mx-auto p-4 sm:p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3.5 text-amber-900">
          <LucideIcon name="AlertTriangle" className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm leading-relaxed">
            <strong className="font-semibold">Urgence :</strong> En cas de danger immédiat, de risque de violence ou d’urgence médicale, contactez les services d’urgence disponibles dans votre zone ou rendez-vous dans la structure de santé la plus proche. CAPSY ne remplace pas les services d’urgence.
          </p>
        </div> */}

        {/* Info Grid Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch font-sans">

          {/* Column Left: Contact specifics */}
          <div className="lg:col-span-5 space-y-8 flex flex-col justify-between" id="contact-info-list">

            <div className="space-y-6">

              {/* Address detail - Goma & Kinshasa */}
              <div className="flex gap-4">
                <div className="p-3 bg-brand-wellbeing/10 text-brand-wellbeing rounded-xl shrink-0 h-12 w-12 flex items-center justify-center">
                  <LucideIcon name="MapPin" className="h-6 w-6 text-brand-wellbeing" />
                </div>
                <div>
                  <h4 className="font-poppins font-bold text-brand-dark text-base">Nos Cabinets (RDC)</h4>
                  <div className="text-sm text-brand-gray-text mt-2 space-y-3">
                    <div>
                      <p className="font-bold text-xs text-brand-green uppercase tracking-wider">Siège de Goma</p>
                      <p className="text-xs mt-0.5">N°18, av. Des écoles, Q. Les Volcans, Goma, RDC</p>
                    </div>
                    <div>
                      <p className="font-bold text-xs text-brand-wellbeing uppercase tracking-wider">Cabinet de Kinshasa</p>
                      <p className="text-xs mt-0.5">N°63, av. Kabinda, Q. Boyoma, Kinshasa, RDC</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phone details */}
              <div className="flex gap-4">
                <div className="p-3 bg-brand-green/10 text-brand-green rounded-xl shrink-0 h-12 w-12 flex items-center justify-center">
                  <LucideIcon name="Phone" className="h-6 w-6 text-brand-green" />
                </div>
                <div>
                  <h4 className="font-poppins font-bold text-brand-dark text-base">Téléphone & WhatsApp</h4>
                  <div className="text-sm text-brand-gray-text mt-1 space-y-1 font-mono font-semibold">
                    <p className="flex items-center gap-1.5 hover:text-brand-green transition-colors">
                      <a href="tel:+243838248355">+243 838 248 355</a>
                      <span className="text-[9px] bg-brand-green/10 text-brand-green py-0.5 px-1.5 rounded-sm font-bold uppercase tracking-wider">WhatsApp</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Email details */}
              <div className="flex gap-4">
                <div className="p-3 bg-brand-wellbeing/10 text-brand-wellbeing rounded-xl shrink-0 h-12 w-12 flex items-center justify-center">
                  <LucideIcon name="Globe" className="h-6 w-6 text-brand-wellbeing" />
                </div>
                <div>
                  <h4 className="font-poppins font-bold text-brand-dark text-base">Secrétariat & Web</h4>
                  <div className="text-sm text-brand-gray-text mt-1 font-semibold space-y-0.5">
                    <p className="hover:text-brand-wellbeing transition-colors">
                      <a href="mailto:contact@capsy-rdc.org">contact@capsy-rdc.org</a>
                    </p>
                    <p className="text-brand-green">
                      <a href="https://www.capsy-rdc.org" target="_blank" rel="noopener noreferrer">www.capsy-rdc.org</a>
                    </p>
                  </div>
                </div>
              </div>

              {/* Working Hours */}
              <div className="flex gap-4">
                <div className="p-3 bg-brand-wellbeing/10 text-brand-wellbeing rounded-xl shrink-0 h-12 w-12 flex items-center justify-center">
                  <LucideIcon name="Clock" className="h-6 w-6 text-brand-wellbeing" />
                </div>
                <div>
                  <h4 className="font-poppins font-bold text-brand-dark text-base">Heures d'Ouverture</h4>
                  <p className="text-sm text-brand-gray-text mt-1 leading-relaxed">
                    Lundi au vendredi : 08 h 00 à 16 h 00<br />
                    Samedi : sur rendez-vous<br />
                    Dimanche : fermé
                  </p>
                </div>
              </div>

            </div>

            {/* Social handles list card mirroring Image 1 footer */}
            <div className="bg-brand-gray-light p-5 rounded-2xl border border-gray-150 space-y-3">
              <p className="text-xs font-bold text-brand-dark uppercase tracking-wider font-poppins">Suivez-nous sur les réseaux</p>
              <div className="flex gap-2.5">
                <a
                  href="https://wa.me/243838248355?text=Bonjour%20CAPSY%20Services%2C%20je%20souhaite%20obtenir%20des%20informations."
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Capsy Services WhatsApp"
                  className="h-9 w-9 bg-white text-brand-green rounded-full flex items-center justify-center border border-gray-250 transition-all hover:bg-brand-green hover:text-white"
                  aria-label="Capsy Services WhatsApp"
                >
                  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </a>

                <a
                  href="https://www.facebook.com/profile.php?id=61595173442324"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Capsy Services Facebook"
                  className="h-9 w-9 bg-white text-brand-dark rounded-full flex items-center justify-center border border-gray-250 transition-all hover:bg-brand-wellbeing hover:text-white"
                  aria-label="Capsy Services Facebook"
                >
                  <span className="text-lg font-black leading-none">f</span>
                </a>

                <a
                  href="https://www.instagram.com/capsyservices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Capsy Services Instagram"
                  className="h-9 w-9 bg-white text-brand-dark rounded-full flex items-center justify-center border border-gray-250 transition-all hover:bg-brand-wellbeing hover:text-white"
                  aria-label="Capsy Services Instagram"
                >
                  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-none stroke-current stroke-[1.8]" aria-hidden="true">
                    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                    <circle cx="12" cy="12" r="4.2" />
                    <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" stroke="none" />
                  </svg>
                </a>

                <a
                  href="https://x.com/CapsyServices"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Capsy Services X"
                  className="h-9 w-9 bg-white text-brand-dark rounded-full flex items-center justify-center border border-gray-250 transition-all hover:bg-brand-wellbeing hover:text-white"
                  aria-label="Capsy Services X"
                >
                  <span className="text-base font-black leading-none">X</span>
                </a>

                <a
                  href="https://www.linkedin.com/company/capsy-rdc/posts/?viewAsMember=true"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Capsy Services LinkedIn"
                  className="h-9 w-9 bg-white text-brand-dark rounded-full flex items-center justify-center border border-gray-250 transition-all hover:bg-brand-wellbeing hover:text-white"
                  aria-label="Capsy Services LinkedIn"
                >
                  <span className="text-base font-black leading-none">in</span>
                </a>

                <a
                  href="https://www.tiktok.com/@capsyservices"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Capsy Services TikTok"
                  className="h-9 w-9 bg-white text-brand-dark rounded-full flex items-center justify-center border border-gray-250 transition-all hover:bg-brand-wellbeing hover:text-white"
                  aria-label="Capsy Services TikTok"
                >
                  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current" aria-hidden="true">
                    <path d="M14.5 3.5c.7 1.7 2.1 2.8 4.1 3.1v2.6c-1.4 0-2.7-.4-3.8-1.3v6.3a5.2 5.2 0 1 1-5.2-5.2c.3 0 .7 0 1 .1v2.7a2.6 2.6 0 1 0 1.8 2.5V3.5h2.1Z"/>
                  </svg>
                </a>
              </div>
            </div>

          </div>

          {/* Column Right: Interactive messaging form & map placeholder */}
          <div className="lg:col-span-7 flex flex-col gap-6" id="contact-form-plane">
            {/* Action Messaging card */}
            <div className="bg-brand-gray-light rounded-2xl p-6 sm:p-8 border border-gray-150">
              <h4 className="font-poppins font-bold text-brand-wellbeing text-lg mb-4">Écrivez-nous un message</h4>

              <form onSubmit={handleMessageSubmit} className="space-y-4">
                {/* Champ piège anti-bot (caché des utilisateurs réels) */}
                <input
                  type="text"
                  name="website_url"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-dark uppercase tracking-wide mb-1.5">Nom complet *</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Ex: David Kabasubabo"
                      className="w-full p-3 bg-white border border-gray-200 rounded-xl text-brand-dark text-sm outline-none focus:border-brand-wellbeing transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-brand-dark uppercase tracking-wide mb-1.5">E-mail (Conseillé)</label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="votre.email@domaine.com"
                      className="w-full p-3 bg-white border border-gray-200 rounded-xl text-brand-dark text-sm outline-none focus:border-brand-wellbeing transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-dark uppercase tracking-wide mb-1.5">Téléphone (Optionnel)</label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+243 8XX XXX XXX"
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl text-brand-dark text-sm outline-none focus:border-brand-wellbeing transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-dark uppercase tracking-wide mb-1.5">Votre message ou requête *</label>
                  <textarea
                    required
                    rows={4}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Dites-nous comment nous pouvons vous orienter..."
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl text-brand-dark text-sm outline-none focus:border-brand-wellbeing transition-colors resize-none"
                  />
                  <p className="text-[11px] text-brand-gray-text mt-1.5 leading-relaxed">
                    Pour votre sécurité, ne décrivez pas ici votre situation personnelle en détail. Ce formulaire sert à demander une information ou un rendez-vous.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pt-2">
                  <p className="text-[11px] text-brand-gray-text flex items-center gap-1.5">
                    <LucideIcon name="ShieldCheck" className="h-4 w-4 text-brand-green shrink-0" />
                    <span>Les informations transmises sont traitées conformément à notre politique de confidentialité.</span>
                  </p>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 bg-brand-wellbeing hover:bg-brand-wellbeing/90 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold font-poppins rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer shrink-0"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        <span>Envoi en cours…</span>
                      </>
                    ) : (
                      <>
                        <LucideIcon name="Send" className="h-3.5 w-3.5 text-brand-green" />
                        <span>Envoyer le Message</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Message de succès */}
                {isSubmitted && (
                  <div className="p-3.5 bg-brand-green/10 border border-brand-green/20 rounded-xl text-xs text-brand-green font-semibold flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2">
                    <LucideIcon name="CheckCircle2" className="h-5 w-5 shrink-0" strokeWidth={2.5} />
                    <span>Merci ! Votre message a bien été transmis à notre équipe. Nous vous répondrons promptement.</span>
                  </div>
                )}

                {/* Message d'erreur */}
                {submitError && (
                  <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold flex items-start gap-2.5">
                    <LucideIcon name="AlertCircle" className="h-5 w-5 shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span>{submitError}</span>
                  </div>
                )}
              </form>
            </div>

            {/* Real Interactive Map using Leaflet pointing at Goma: -1.6815, 29.2306 */}
            <div className="h-64 bg-brand-dark/15 rounded-2xl relative overflow-hidden border border-gray-200 shadow-inner z-10 group">
              <Suspense fallback={<div className="h-full w-full flex items-center justify-center">Chargement de la carte...</div>}>
                <LeafletMap
                  lat={-1.6815}
                  lng={29.2306}
                  zoom={16}
                  title="CAPSY Services (Goma)"
                  address="N°18, av. Des écoles, Q. Les Volcans, Goma, RDC"
                />
              </Suspense>
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg text-[9px] font-bold font-poppins uppercase tracking-wider text-brand-wellbeing z-20 select-none shadow-2xs pointer-events-none">
                📍 Goma : -1.6815, 29.2306
              </div>
            </div>


          </div>

        </div>

      </div>
    </section>
  );
}
