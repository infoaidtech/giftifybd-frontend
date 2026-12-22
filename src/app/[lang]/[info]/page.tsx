import DesignPage from "@/components/design-page"
import { notFound } from "next/navigation"
import { Lang, text } from "@/lib/types"
const copy: Record<string, [string, string, string, string]> = {
  delivery: [
    "Delivery",
    "ডেলিভারি",
    "This is a development preview. Dhaka delivery is shown for testing only. Final delivery coverage, fees and dates will be confirmed before the store opens.",
    "এটি ডেভেলপমেন্ট প্রিভিউ। ঢাকার ডেলিভারি শুধু পরীক্ষার জন্য। দোকান চালুর আগে এলাকা, খরচ ও সময় নিশ্চিত করা হবে।",
  ],
  returns: [
    "Returns & refunds",
    "ফেরত ও রিফান্ড",
    "The store is not accepting real orders yet. The business will publish its verified cancellation, returns and refund policy before launch.",
    "এখনো প্রকৃত অর্ডার নেওয়া হচ্ছে না। চালুর আগে বাতিল, ফেরত ও রিফান্ড নীতি প্রকাশ করা হবে।",
  ],
  privacy: [
    "Your privacy",
    "আপনার গোপনীয়তা",
    "Use fictional details while testing. Checkout details go to the store backend. Cart and login cookies keep your session; personal details are not stored in browser local storage. A complete business privacy policy is pending launch.",
    "পরীক্ষার সময় কাল্পনিক তথ্য ব্যবহার করুন। চেকআউটের তথ্য দোকানের ব্যাকএন্ডে যায়। কার্ট ও লগইন কুকি সেশন রাখে। পূর্ণ গোপনীয়তা নীতি চালুর আগে প্রকাশ করা হবে।",
  ],
  terms: [
    "Store terms",
    "দোকানের শর্তাবলি",
    "Sample catalog, imagery, prices and stock are for development only. No payment is collected or gift dispatched. Verified business terms will replace this notice before live selling.",
    "পণ্য, ছবি, দাম ও মজুত ডেভেলপমেন্টের নমুনা। টাকা নেওয়া বা উপহার পাঠানো হচ্ছে না। প্রকৃত বিক্রির আগে ব্যবসার শর্তাবলি প্রকাশ করা হবে।",
  ],
  contact: [
    "Say hello",
    "যোগাযোগ",
    "GiftifyBD is being prepared. Verified customer support contact details will appear here before launch.",
    "GiftifyBD প্রস্তুত হচ্ছে। চালুর আগে যাচাইকৃত গ্রাহকসেবার তথ্য এখানে দেওয়া হবে।",
  ],
}
export function generateStaticParams() {
  return ["en", "bn"].flatMap((lang) =>
    Object.keys(copy).map((info) => ({ lang, info }))
  )
}
export default async function Page({
  params,
}: {
  params: Promise<{ lang: Lang; info: string }>
}) {
  const { lang, info } = await params
  const p = copy[info]
  if (!p) notFound()
  return <DesignPage lang={lang} info={{title:text(lang, p[0], p[1]), description:text(lang, p[2], p[3])}} />
}
