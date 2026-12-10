# Thiết lập quản trị

## 1. Cập nhật schema và danh mục

Mở Supabase Dashboard của project đang được cấu hình trong `.env`, vào **SQL Editor**.

- Nếu chưa chạy migration quản trị, chạy [migration quản trị](./migrations/20261210040000_admin_dashboard.sql) trước.
- Sau đó chạy [migration danh mục mới](./migrations/20261210131000_update_product_categories.sql).
- Tiếp theo chạy [migration đánh giá sản phẩm](./migrations/20261210140000_product_reviews.sql).
- Tiếp theo chạy [migration cấu hình ảnh banner trang chủ](./migrations/20261210150000_homepage_settings.sql).
- Tiếp theo chạy [migration danh sách sản phẩm mới trang chủ](./migrations/20261210160000_homepage_new_products.sql).
- Tiếp theo chạy [migration thứ tự danh mục](./migrations/20261210170000_category_sort_order.sql).
- Chạy thêm [migration yêu cầu tư vấn](./migrations/20261210180000_contact_leads.sql) để bật form liên hệ và hộp thư admin.
- Cuối cùng chạy [migration thêm danh mục Cây gỗ quý](./migrations/20261210190000_add_cay_go_quy_category.sql).

Migration danh mục chuyển `cay-an-trai` và `cay-canh` sang `hoang-dan-tuyet`, `cay-rau-cay` sang `tram-huong-ghep`; các slug `cay-cong-trinh` và `cay-duoc-lieu` được thêm mới.
Danh mục **Cây gỗ quý** dùng slug `cay-go-quy`; sau khi thêm, bạn có thể gán sản phẩm vào danh mục này trong mục **Sản phẩm** của admin.

Đánh giá khách hàng mới mặc định chờ duyệt; chỉ đánh giá đã duyệt mới hiển thị công khai.
Ảnh banner trang chủ có thể thay tại `/admin/homepage` sau khi đăng nhập admin.
Danh sách “Giống mới nhập vườn” có thể chọn, sắp xếp và bật/tắt tại `/admin/new-products`; danh sách ban đầu được tạo từ 8 sản phẩm mới nhất hiện có.
Danh mục có thể kéo-thả hoặc dùng nút lên/xuống tại `/admin/categories`; thứ tự này được dùng trên menu, trang chủ và footer.
Yêu cầu khách để lại từ khung chat xuất hiện tại `/admin/leads`; khách có thể nhắn trực tiếp qua Zalo hoặc gọi hotline.

## 2. Tạo tài khoản admin

1. Trong Supabase Dashboard, vào **Authentication → Users** và tạo người dùng bằng email/mật khẩu.
2. Sao chép UUID của người dùng vừa tạo.
3. Trong **SQL Editor**, chạy lệnh sau sau khi thay UUID:

   ```sql
   INSERT INTO public.admin_users (user_id)
   VALUES ('<auth-user-uuid>');
   ```

Chỉ thêm UUID của người được phép quản trị. Không đưa secret/service-role key vào `.env` phía trình duyệt.

## 3. Đăng nhập và dùng

Chạy ứng dụng bằng `npm run dev`, sau đó mở `/admin/login`.

Khách đặt hàng bằng form trong giỏ hàng; đơn sẽ xuất hiện trong mục **Đơn hàng**. Nút gọi hotline vẫn được giữ lại.
