# Smart Text-Cycle Mobile

Ứng dụng React Native + Expo SDK 58 + TypeScript. Sinh viên và admin dùng chung source; giao diện và quyền thao tác lấy từ role do Laravel trả về sau đăng nhập.

- Mobile: `F:\smart-text-cycle-mobile`.
- Laravel API và Admin web: `F:\smart-text-cycle-admin`.
- Sinh viên: khám phá sách, đóng góp ảnh, đặt/hủy lịch, quét QR nhận sách, cho mượn tiếp và xem point.
- Admin: kiểm duyệt sách, chụp/chọn ảnh tại quầy, tạo/xem QR, xác nhận dán QR, nhập kho, quản lý lịch nhận, sinh viên và hub.

## Chạy trên điện thoại thật

### 1. Chuẩn bị

1. Cho máy tính và điện thoại vào cùng Wi-Fi có thể kết nối với nhau. Tránh Wi-Fi khách có chặn các thiết bị truy cập nhau.
2. Cài **Expo Go** tương thích SDK 58 từ [Expo](https://expo.dev/go). Các module camera, chọn ảnh và SecureStore đang dùng đều có trong Expo Go.
3. Máy hiện tại đã có dependencies và Node **24.22.3** trong PATH. `start.ps1` ưu tiên Node hệ thống, chỉ dùng `.tools/node/node.exe` khi không tìm thấy Node trong PATH. Không cần cài lại để thử.
4. Xem IPv4 của card Wi-Fi bằng `ipconfig`. Lúc viết hướng dẫn, IP máy là **`192.168.1.137`**. Nếu IP đổi, thay IP trong toàn bộ lệnh bên dưới.

`localhost` hoặc `127.0.0.1` trên điện thoại trỏ tới chính điện thoại, không phải máy tính.

### 2. Chạy Laravel API — PowerShell thứ nhất

Trong `F:\smart-text-cycle-admin\.env`, đặt URL theo IP máy tính:

```dotenv
APP_URL=http://192.168.1.137:8765
```

Sau đó chạy:

```powershell
cd F:\smart-text-cycle-admin
.\.tools\php\php.exe artisan config:clear --no-interaction
.\.tools\php\php.exe artisan migrate --no-interaction
.\start.ps1 -ListenAddress '192.168.1.137'
```

Nếu máy khác đã cài PHP 8.4 trong PATH, thay `.\.tools\php\php.exe` bằng `php`.

Giữ terminal này mở. Backend mặc định lắng nghe `127.0.0.1`; tham số `-ListenAddress` cho phép điện thoại truy cập IP Wi-Fi. Migration chỉ áp dụng phần chưa chạy; không dùng `migrate:fresh` hoặc reset DB.

Trên trình duyệt **điện thoại**, mở:

```text
http://192.168.1.137:8765/api/v1/books
```

Phải thấy JSON có trường `data`. Danh sách có thể rỗng nếu chưa có sách đủ điều kiện public. Nếu URL chưa mở được, xử lý mạng/Firewall trước khi chạy app.

### 3. Chạy Expo qua LAN — PowerShell thứ hai

```powershell
cd F:\smart-text-cycle-mobile
.\start.ps1 -Lan -ApiUrl 'http://192.168.1.137:8765/api/v1'
```

Máy hiện tại đã lưu API URL này trong `.env.local`, nên những lần sau có thể chạy `.\start.ps1 -Lan`. IP Wi-Fi hiện tại là `192.168.1.137`. Hai rule Firewall `SmartTextCycle-API-LAN` và `SmartTextCycle-Expo-LAN` vẫn đang gắn IP cũ `192.168.1.126`; phiên làm việc hiện tại không có quyền sửa. Chạy lệnh sau trong PowerShell **Run as administrator** để cập nhật địa chỉ, giữ cổng TCP `8765`/`8081` và nguồn `LocalSubnet` hiện có:

```powershell
Set-NetFirewallRule -DisplayName 'SmartTextCycle-API-LAN','SmartTextCycle-Expo-LAN' -LocalAddress 192.168.1.137
```

Nếu IP đổi lần nữa, cập nhật API URL, `APP_URL` và địa chỉ của hai rule này.

Giữ terminal này mở. QR xuất hiện trong terminal là **QR mở ứng dụng Expo**, khác với QR nhận sách.

- **Android:** mở Expo Go, dùng chức năng quét QR để mở project.
- **iPhone:** dùng Camera quét QR rồi mở bằng Expo Go. Cho phép truy cập **Local Network** khi được hỏi. Theo hướng dẫn Expo hiện tại, Expo CLI và Expo Go trên iPhone cần đăng nhập cùng tài khoản Expo. Nếu được yêu cầu, mở terminal khác và chạy lệnh bên dưới rồi đăng nhập cùng tài khoản trong Expo Go:

```powershell
cd F:\smart-text-cycle-mobile
node node_modules/expo/bin/cli login
```

Nếu CLI báo project đang mở bằng development build, nhấn `s` để chuyển sang Expo Go, rồi quét lại QR.

Không cần Android Studio/Xcode để thử qua Expo Go. Đây là bản chạy phát triển, chưa phải APK/IPA cài độc lập.

### 4. Đăng nhập

**Sinh viên**

- Nhập email rồi bấm **Đăng nhập**. API xác định role; tài khoản sinh viên sẽ thấy **6 ô OTP**. Chưa xác thực không vào được các màn trong app.
- DB demo hiện có `student1@st.ueh.edu.vn` đến `student6@st.ueh.edu.vn`. Đây là email mẫu; chỉ dùng khi các tài khoản này còn trong DB. Có thể thêm sinh viên bằng Admin web.
- Khi backend dùng `APP_ENV=local`, OTP mặc định là **`123456`**. Dòng gửi email ở nhánh local đã comment; không cần mở log hoặc cấu hình SMTP để thử điện thoại.
- Bấm **Đăng nhập** ở bước email trước, rồi nhập `123456` vào OTP và bấm **Đăng nhập** lần nữa. Mã gắn với lần yêu cầu, có hạn 5 phút và dùng một lần; chờ 60 giây trước khi gửi lại. Nhập sai 5 lần cần yêu cầu mã mới.
- Email vẫn phải thuộc tài khoản sinh viên đang hoạt động. OTP mặc định không đăng nhập được tài khoản không tồn tại, bị ngừng hoặc tài khoản admin.

Ngoài môi trường `local`, backend dùng mã ngẫu nhiên và gửi qua mailer đã cấu hình. Với `MAIL_MAILER=log`, đọc email mới trong `storage/logs/laravel.log`; muốn gửi thật thì cấu hình `MAIL_MAILER=smtp` và thông số nhà cung cấp trong **backend `.env`**, clear config rồi khởi động lại API. Không đặt mật khẩu SMTP hoặc bí mật trong `EXPO_PUBLIC_*`; các biến này được đóng gói vào app.

**Admin**

- Nhập email Admin rồi bấm **Đăng nhập**. API xác định role và hiện ô mật khẩu; không dùng OTP hay chọn role thủ công.
- Tài khoản local đã khởi tạo: `admin@mail.com`. Mật khẩu khởi tạo nằm trong `F:\smart-text-cycle-admin\.env`, biến `ADMIN_PASSWORD`; dùng mật khẩu hiện tại nếu đã đổi sau đó.
- Không có bước tự chọn/gán role sau đăng nhập. App tự mở bốn mục **Duyệt sách / Lịch nhận / Sinh viên / Hub** theo quyền từ server.

### 5. Kiểm tra trên thiết bị

Các thao tác này ghi vào DB đang chạy. Dùng tài khoản và sách demo nếu chỉ muốn thử; đặt lịch chưa trừ point, nhưng **xác nhận nhận sách sẽ trừ point và đổi người giữ**.

1. Mở danh sách, tìm/lọc sách và kiểm tra ảnh bìa, trang xuất bản, địa điểm nhận.
2. Vào **Đóng góp sách**. Thử riêng **Chụp ảnh** và **Chọn ảnh**; cho phép camera khi cần. Ảnh bìa và trang xuất bản bắt buộc. Bước tiếp theo cho phép thêm tối đa **10 ảnh tình trạng**, JPG/PNG/WebP, tối đa 5 MB mỗi ảnh; bỏ ảnh/hoàn tác và tích checkbox xác nhận quyền đóng góp trước khi gửi. Hồ sơ chờ duyệt chưa cộng point.
3. Dùng Admin kiểm duyệt, tạo QR và mở bản in tại Admin web. Chỉ xác nhận **QR applied** khi đã đối chiếu sách thực tế, dán tem và chọn hub tiếp nhận. Thao tác này mới kích hoạt sách và cộng point đóng góp một lần.
4. Dùng sinh viên có đủ point đặt cuốn còn trống. Bottom sheet có picker ngày/giờ; theo Việt Nam, phải trong tương lai và trong giờ hub hoạt động. Mỗi sinh viên có thể đặt nhiều sách, mỗi cuốn có tối đa một lịch hiệu lực; giữ chỗ đến 30 phút sau giờ kết thúc. Đặt lịch chưa trừ point; khi nhận từng cuốn cần đủ point và trừ 1 point/cuốn. Admin cũng dùng picker để sửa giờ hub; các thao tác quản trị yêu cầu xác nhận bằng modal.
5. Mở **Quét QR**, quét **QR sách** trên tem hoặc bản in hiển thị ở máy tính. Khi camera không hoạt động, nhập mã `BK-…` trên tem. Xem trước đúng sách, lịch và số dư; bước xem trước chưa trừ point.
6. Bấm **Xác nhận mượn** khi đã nhận sách. Kiểm tra point giảm 1, lịch hoàn tất và sách xuất hiện trong mục đang giữ. Thử riêng một lịch khác để kiểm tra hủy không trừ point.
7. Trong **Cá nhân**, thử cho mượn tiếp với cơ sở bàn giao và liên hệ. Khi trả về hub, Admin xác nhận nhập kho sau khi nhận sách thực tế; sinh viên không tự xác nhận trả.
8. Đóng/mở lại app để kiểm tra giữ phiên đăng nhập bằng SecureStore. Thử từ chối quyền camera rồi dùng nhập mã dự phòng.

Nếu mất kết nối lúc gửi thao tác, kiểm tra lịch sử trước khi gửi lại. Xác nhận nhận sách được backend xử lý chống trừ point lặp.

## Cấu hình API và xem trước trên web

`-ApiUrl` đặt `EXPO_PUBLIC_API_URL` cho tiến trình Expo đó. Mỗi lần khởi động lại bằng terminal mới, truyền lại tham số; hoặc lưu vào `F:\smart-text-cycle-mobile\.env.local`:

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.1.137:8765/api/v1
EXPO_PUBLIC_USE_RN_FETCH=1
```

Khi đã lưu `.env.local`, chạy `.\start.ps1 -Lan`. Nếu vừa dùng `-ApiUrl` trong cùng terminal, giá trị biến môi trường vẫn còn; truyền lại giá trị đúng hoặc mở terminal mới. Sau khi đổi API URL, khởi động lại Expo và reload app. URL phải kết thúc bằng `/api/v1`.

Demo cloud đã triển khai, dùng được khi điện thoại không cùng Wi-Fi với API:

```powershell
.\start.ps1 -Lan -ApiUrl 'https://smart-text-cycle.onrender.com/api/v1'
```

`.env.local` trên máy đã trỏ tới URL này. DB cloud có dữ liệu mẫu riêng: `student1@st.ueh.edu.vn` đến `student6@st.ueh.edu.vn`, OTP `123456`, không gửi email. Admin dùng `admin@mail.com`; mật khẩu cloud nằm trong `F:\smart-text-cycle-admin\.env.production`, biến `ADMIN_PASSWORD`. Không đưa file secret này vào Git hoặc app. Render Free có thể ngủ; nếu lần gọi đầu bị timeout, mở [admin cloud](https://smart-text-cycle.onrender.com/login), chờ khoảng một phút rồi thử lại trên app.

Xem bản web trên chính máy tính, khi backend đang chạy theo cấu hình LAN bên trên:

```powershell
cd F:\smart-text-cycle-mobile
.\start.ps1 -Web -ApiUrl 'http://192.168.1.137:8765/api/v1'
```

Mở [http://127.0.0.1:8081](http://127.0.0.1:8081). Chỉ chạy một tiến trình Expo trên cùng cổng; dừng tiến trình cũ bằng `Ctrl+C` trước khi đổi chế độ.

Web preview giữ token trong bộ nhớ nên reload trang cần đăng nhập lại. App native lưu token trong SecureStore. Nên kiểm tra camera bằng Expo Go; trình duyệt điện thoại truy cập qua HTTP LAN có thể chặn camera vì thiếu HTTPS.

Expo SDK 58 dùng `expo/fetch` làm `fetch` mặc định, chưa hỗ trợ phần ảnh dạng `{ uri, name, type }` của React Native trong FormData. Giữ `EXPO_PUBLIC_USE_RN_FETCH=1` khi chạy hoặc build app này; `start.ps1` và hai workflow native đã đặt sẵn. Đổi biến xong cần **Reload** toàn bộ app trong Expo Go. Upload ảnh chờ tối đa 120 giây, request khác 60 giây để chịu được lần khởi động Render Free; không tự gửi lại hồ sơ khi chưa biết kết quả.

## Xử lý lỗi thường gặp

| Hiện tượng | Cách kiểm tra |
| --- | --- |
| Điện thoại không mở được URL API | Kiểm tra IP bằng `ipconfig`, cùng Wi-Fi, backend đang lắng nghe IP LAN. Nếu Firewall chặn, chỉ cho phép PHP/Node hoặc cổng TCP `8765` và `8081` trên mạng Private tin cậy; không tắt Firewall. |
| Quét QR Expo nhưng không tải project | Kiểm tra Metro đang chạy `-Lan`, cổng `8081`, VPN và cấu hình mạng khách/cách ly thiết bị. Quét lại QR sau khi IP đổi. |
| App mở nhưng báo không kết nối máy chủ | Thử URL `/api/v1/books` bằng trình duyệt điện thoại; kiểm tra API URL không còn `127.0.0.1`. Restart Expo sau khi đổi biến môi trường. |
| Bản Expo Go không hỗ trợ project | Project dùng SDK 58. Cài bản Expo Go tương thích theo `expo.dev/go`. Nếu thiết bị/phiên bản iOS không có bản phù hợp, cần development build. |
| iPhone báo tài khoản Expo không khớp | Đăng nhập cùng tài khoản trên Expo CLI và Expo Go, rồi thử lại. Tài khoản Expo khác với tài khoản sinh viên/admin của app. |
| Không thấy OTP trong hộp thư | Với `APP_ENV=local` hoặc `DEMO_OTP=true` trên demo cloud, bấm gửi mã rồi dùng `123456`; backend không gửi mail. |
| Ảnh không tải | Kiểm tra ảnh có trong storage backend, URL ảnh dùng IP truy cập được và `APP_URL` đúng. Link ảnh có hạn 15 phút; quay lại danh sách/chi tiết để lấy link mới. |
| Không mở được camera/chọn ảnh | Kiểm tra quyền của Expo Go trong cài đặt điện thoại. Thử ảnh JPG/PNG/WebP nhỏ hơn 5 MB. |
| Cổng đã được sử dụng | Dừng đúng terminal đang chạy server cũ bằng `Ctrl+C`. Nếu đổi cổng API, sửa cả URL trên app; nếu đổi cổng Expo, dùng `-Port` và quét QR mới. |
| Web LAN báo CORS | Chỉ với bản web: thêm origin đầy đủ, ví dụ `http://192.168.1.137:8081`, vào `MOBILE_WEB_ORIGINS` của backend, giữ các origin đang cần, rồi clear config. Expo Go native không cần cấu hình CORS. |

Tunnel của Expo chỉ đưa Metro ra ngoài, không tự đưa Laravel API lên Internet. Vì vậy chỉ bật tunnel không sửa được API đang dùng IP LAN mà điện thoại không truy cập được.

Khi triển khai thật, dùng API HTTPS và `APP_ENV=production`, tắt `DEMO_OTP` và cấu hình gửi mã qua email. OTP `123456` chỉ dành cho dữ liệu demo.

## Cài trên máy khác và kiểm tra source

### APK Android cài trực tiếp

Workflow [Build Android demo APK](https://github.com/vuhoang123/text-cycle-ueh-mobile/actions/workflows/android-demo.yml) build Release cho Android 7.0 trở lên, hỗ trợ ARM 32/64 bit, đóng gói sẵn JavaScript và API production. Workflow tự chạy khi sửa chính file workflow; những lần sau chọn **Actions → Build Android demo APK → Run workflow**.

Build thành công sẽ tạo bản demo trong [Releases](https://github.com/vuhoang123/text-cycle-ueh-mobile/releases), tải `SmartTextCycle.apk` về điện thoại rồi mở để cài. Cho phép trình duyệt hoặc ứng dụng quản lý file cài APK khi Android hỏi. Có thể gửi file hoặc link tải cho người khác; không cần Expo Go, Metro, chung Wi-Fi hoặc tài khoản Google Play. File `.sha256` đi kèm dùng kiểm tra tính toàn vẹn.

APK dùng khóa demo mặc định của Expo để cài thử, không dành cho Play Store; cần khóa phát hành riêng khi đưa lên store. API và dữ liệu dùng chung demo cloud, OTP sinh viên `123456`. Chưa xác minh chạy trên điện thoại Android thật.

### IPA dùng thử trên iPhone trong 7 ngày

Workflow [Build iPhone demo IPA](https://github.com/vuhoang123/text-cycle-ueh-mobile/actions/workflows/ios-demo.yml) build Release cho iPhone thật trên runner macOS, đóng gói mã JavaScript và trỏ API cloud. Vào **Actions → Build iPhone demo IPA → Run workflow**, đợi thành công rồi tải artifact **SmartTextCycle-iOS-unsigned**. Giải nén để lấy `SmartTextCycle-unsigned.ipa`; file `.sha256` dùng đối chiếu tải xuống. Workflow tự chạy khi sửa chính file workflow; các lần khác chạy thủ công.

IPA chưa ký, cần [Sideloadly cho Windows](https://sideloadly.io/) để ký và cài. Kết nối iPhone bằng USB, mở khóa và chọn **Tin cậy** máy tính. Chọn IPA và đúng iPhone trong Sideloadly, tự nhập Apple Account cá nhân/2FA vào công cụ rồi cài. Dùng tài khoản miễn phí, chữ ký có hạn 7 ngày; muốn dùng tiếp thì ký lại. Mỗi iPhone cần ký/cài riêng. Theo hướng dẫn Sideloadly, Windows cần bản iTunes/iCloud tải từ Apple; bật Developer Mode trên iPhone nếu hệ thống yêu cầu.

Không gửi mật khẩu Apple, chứng chỉ hoặc provisioning profile lên GitHub. Workflow chỉ tạo IPA chưa ký, không dùng team Apple Developer doanh nghiệp. Cài xong không cần Expo Go hay Metro; app vẫn cần Internet để gọi API. Dữ liệu và mật khẩu đăng nhập dùng chung với demo cloud ở trên.

Cài Node **24 LTS** và npm, rồi:

```powershell
cd F:\smart-text-cycle-mobile
npm ci
npm run lint
npm run check
```

Máy hiện tại đã nâng Node hệ thống từ 22.12 lên 24.22.3; kiểm tra bằng `node --version`. `.tools/node/` không nằm trong Git; máy khác cần tự cài Node phù hợp. Backend cần cài riêng theo [README Admin](../smart-text-cycle-admin/README.md).

Trên máy hiện tại, kiểm tra bằng Node portable:

```powershell
cd F:\smart-text-cycle-mobile
.\.tools\node\node.exe node_modules/expo/bin/cli lint
.\.tools\node\node.exe node_modules/typescript/bin/tsc --noEmit
.\.tools\node\node.exe --experimental-strip-types tests/time.test.mts
```

Backend có bộ PHPUnit kiểm tra OTP, role, ảnh, đặt lịch, quyền nhận sách, point và thao tác lặp:

```powershell
cd F:\smart-text-cycle-admin
.\.tools\php\php.exe artisan test --compact
```

Đã kiểm tra bản web với API thật và xuất JS bundle web/Android/iOS. Kiểm tra trên điện thoại vẫn cần xác nhận camera, chọn ảnh, quyền thiết bị và lưu phiên; bundle thành công không thay cho cài/chạy thử thiết bị thật.

Tài liệu Expo: [chạy project](https://docs.expo.dev/get-started/start-developing/), [SDK 58](https://docs.expo.dev/versions/v58.0.0/).
