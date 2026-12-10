import { Droplets, Sprout, TreePine } from 'lucide-react';

export default function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Giới thiệu</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-stone-900">Cây Giống Gỗ Quý</h1>
      <p className="mt-5 leading-relaxed text-stone-600">
        Cây Giống Gỗ Quý là vườn ươm chuyên cung cấp cây giống gỗ quý, cây công trình và cây dược liệu tại Phú Thọ - Lạng Sơn,
        . Chúng tôi tự nhân giống và tuyển chọn từng cây con trước khi bán: đúng giống,
        rễ khỏe, thân mập, không sâu bệnh.
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {[
          { icon: Sprout, title: 'Tự nhân giống', desc: 'Gốc ghép từ cây mẹ cho trái, có nhãn giống rõ ràng.' },
          { icon: TreePine, title: 'Cây khỏe chuẩn xuất vườn', desc: 'Cây con đủ chiều cao, lá xanh, bộ rễ phát triển tốt.' },
          { icon: Droplets, title: 'Đồng hành cùng vườn nhà', desc: 'Hướng dẫn trồng, chăm sóc và bón phân trọn đời cây.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-stone-200 bg-white p-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Icon size={22} />
            </span>
            <p className="mt-3 font-semibold text-stone-900">{title}</p>
            <p className="mt-1 text-sm text-stone-500">{desc}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 leading-relaxed text-stone-600">
        Cây giống được đóng bầu đất nguyên vẹn, bọc mút chống sốc khi gửi đi. Nếu cây chết trong 7 ngày đầu
        do vận chuyển, chúng tôi gửi cây thay thế miễn phí. Khách hàng có thể gọi hotline để được tư vấn
        giống phù hợp với thổ nhưỡng và khí hậu vùng mình trồng.
      </p>
    </div>
  );
}
