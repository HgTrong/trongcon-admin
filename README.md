# trongcon-admin

Admin React (Create React App), layout theo [strongbody_admin](../strongbody_admin): `Layout` + `Sider` (logo Strong Body tạm thời), `AppHeader` (cache / search / bell / avatar), `AppSidebar` + `AppDrawer` mobile. Menu: **Home**, **Users**. Theme header đỏ `#da1f27` giống dashboard cũ.

## Chạy local

```bash
cd trongcon-admin
copy .env.example .env
npm install
npm start
```

Mặc định [http://localhost:3000](http://localhost:3000) — đăng nhập demo (chưa gọi API).

## Backend

Biến `REACT_APP_API_URL` trỏ tới `trongcon-api` (ví dụ `http://localhost:8080`). Client gọi qua `src/utils/api.js` (`/api/v1/...`).

## Tái sử dụng từ strongbody_admin

Copy `components`, `routes`, `utils`, `assets` từ `strongbody_admin/src` khi cần; chỉnh import path và bỏ phụ thuộc không dùng (Redux, PubNub, …) hoặc thay bằng context/API tương đương.
