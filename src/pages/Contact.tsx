import { Facebook, MapPin, Phone } from 'lucide-react';

export default function Contact() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Liên hệ</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-stone-900">Kết nối với vườn ươm</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <a href="tel:0395606644" className="rounded-2xl border border-stone-200 bg-white p-6 transition-shadow hover:shadow-md">
          <Phone size={22} className="text-green-700" />
          <p className="mt-3 text-sm font-semibold text-stone-900">Hotline</p>
          <p className="mt-1 text-sm text-stone-600">039 560 6644</p>
        </a>
        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <MapPin size={22} className="text-green-700" />
          <p className="mt-3 text-sm font-semibold text-stone-900">Địa chỉ</p>
          <p className="mt-1 text-sm text-stone-600">Phú Thọ hoặc Lạng Sơn Việt Nam</p>
        </div>
        <a
          href="https://www.facebook.com/duoclieucaygiong88"
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl border border-stone-200 bg-white p-6 transition-shadow hover:shadow-md"
        >
          <Facebook size={22} className="text-green-700" />
          <p className="mt-3 text-sm font-semibold text-stone-900">Fanpage</p>
          <p className="mt-1 text-sm text-stone-600">fb.com/duoclieucaygiong88</p>
        </a>
      </div>
      <p className="mt-8 text-sm leading-relaxed text-stone-600">
        Quý khách có thể gọi trực tiếp hotline để được tư vấn giống cây phù hợp với vùng trồng, xem ảnh/video
cây thật trước khi gửi, hoặc ghé thăm vườn ươm tại Phú Thọ hoặc Lạng Sơn Việt Nam.
      </p>
    </div>
  );
}
