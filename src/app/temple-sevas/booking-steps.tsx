'use client';

import { ClipboardList, Landmark, MessageCircle, ReceiptText } from 'lucide-react';
import { useLanguage } from '../language-provider';

const steps = [
  {
    icon: Landmark,
    en: { title: 'Select Temple & Add Sevas', text: 'Browse your preferred temple, choose the pujas or sevas you want to offer, set the quantity, and add them to your cart.' },
    kn: { title: 'ದೇವಾಲಯ ಆಯ್ಕೆ ಮಾಡಿ, ಸೇವೆಗಳನ್ನು ಸೇರಿಸಿ', text: 'ನಿಮ್ಮ ಮೆಚ್ಚಿನ ದೇವಾಲಯವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ. ಪೂಜೆ ಅಥವಾ ಸೇವೆಗಳ ಪ್ರಮಾಣವನ್ನು ಹೊಂದಿಸಿ ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ.' },
  },
  {
    icon: ClipboardList,
    en: { title: 'Open Cart & Enter Sankalpa Details', text: 'Click Cart to review your list. Enter the devotee’s name and phone number, along with Rashi, Nakshatra and Gotra if known.' },
    kn: { title: 'ಕಾರ್ಟ್ ತೆರೆದು ಸಂಕಲ್ಪದ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ', text: 'ಕಾರ್ಟ್ ತೆರೆದು ಪಟ್ಟಿಯನ್ನು ಪರಿಶೀಲಿಸಿ. ಭಕ್ತರ ಹೆಸರು ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ. ತಿಳಿದಿದ್ದರೆ ರಾಶಿ, ನಕ್ಷತ್ರ ಮತ್ತು ಗೋತ್ರವನ್ನೂ ಸೇರಿಸಿ.' },
  },
  {
    icon: MessageCircle,
    en: { title: 'Confirm & Pay via WhatsApp', text: 'Tap Book on WhatsApp to open your seva list and details in WhatsApp. Send the message to our team to confirm your booking and complete payment.' },
    kn: { title: 'WhatsApp ಮೂಲಕ ದೃಢೀಕರಿಸಿ ಮತ್ತು ಪಾವತಿಸಿ', text: 'WhatsApp ನಲ್ಲಿ ಬುಕ್ ಮಾಡಿ ಆಯ್ಕೆಯನ್ನು ಒತ್ತಿ. ಸೇವೆಗಳ ಪಟ್ಟಿ ಮತ್ತು ವಿವರಗಳಿರುವ ಸಂದೇಶವನ್ನು ನಮ್ಮ ತಂಡಕ್ಕೆ ಕಳುಹಿಸಿ, ಬುಕ್ಕಿಂಗ್ ದೃಢೀಕರಿಸಿ ಪಾವತಿಸಿ.' },
  },
  {
    icon: ReceiptText,
    en: { title: 'Puja Performed & Receipt Shared', text: 'There is no need to visit the temple. We will arrange the seva on your behalf and send the official temple receipt directly to your WhatsApp.' },
    kn: { title: 'ಪೂಜೆ ನೆರವೇರಿಸಿ ರಸೀದಿ ಹಂಚಿಕೊಳ್ಳುತ್ತೇವೆ', text: 'ನೀವು ದೇವಾಲಯಕ್ಕೆ ಭೇಟಿ ನೀಡುವ ಅಗತ್ಯವಿಲ್ಲ. ನಿಮ್ಮ ಪರವಾಗಿ ನಾವು ಸೇವೆಯನ್ನು ಏರ್ಪಡಿಸಿ, ಅಧಿಕೃತ ದೇವಾಲಯದ ರಸೀದಿಯನ್ನು ನಿಮ್ಮ WhatsApp ಗೆ ಕಳುಹಿಸುತ್ತೇವೆ.' },
  },
] as const;

export default function BookingSteps() {
  const { language } = useLanguage();
  return <section aria-labelledby="booking-steps-heading" className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-8 lg:px-12">
    <div className="rounded-[24px] border border-[#f0dfc2] bg-gradient-to-br from-white via-[#fffaf1] to-[#fff2da] p-4 shadow-warm sm:p-7 lg:p-9">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-[#a96919]">{language === 'kn' ? 'ಸೇವೆಯ ಪ್ರಯಾಣ' : 'Your seva journey'}</p>
      <h2 id="booking-steps-heading" className="mt-1 font-serif text-2xl font-bold text-[#3f2f20] sm:text-3xl">{language === 'kn' ? 'ಬುಕ್ಕಿಂಗ್ ಹೇಗೆ ನಡೆಯುತ್ತದೆ' : 'How booking works'}</h2>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
        {steps.map(({ icon: Icon, ...step }, index) => <li key={index} className="rounded-2xl border border-[#f0e1c8] bg-white/90 p-4 shadow-[0_5px_16px_rgba(120,75,15,.06)] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff0d5] text-[#b76a14]"><Icon size={22} aria-hidden="true"/></span>
            <span className="rounded-full bg-[#fff5e2] px-2.5 py-1 text-xs font-bold text-[#96620b]">{String(index + 1).padStart(2, '0')}</span>
          </div>
          <h3 className="mt-3 text-base font-bold leading-snug text-[#3f2f20]">{step[language].title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#65584b]">{step[language].text}</p>
        </li>)}
      </ol>
    </div>
  </section>;
}
