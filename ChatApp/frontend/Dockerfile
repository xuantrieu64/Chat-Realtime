# =============================================================================
# STAGE 1: BASE — Cài node_modules dùng chung cho cả dev lẫn prod
# Dùng Node 20 Alpine để image nhỏ gọn, bảo mật hơn Debian/Ubuntu
# =============================================================================
FROM node:20-alpine AS base

# Thiết lập thư mục làm việc bên trong container
# Tất cả lệnh RUN/COPY/CMD sau đều chạy trong /app
WORKDIR /app

# Chỉ copy file khai báo dependencies trước (package.json + lock file)
# Kỹ thuật này giúp Docker cache layer này — chỉ rebuild khi deps thay đổi
# Nếu chỉ sửa source code, layer này sẽ được reuse → tăng tốc build đáng kể
COPY package.json package-lock.json* ./

# Cài dependencies:
# --frozen-lockfile   : bắt buộc dùng đúng phiên bản trong lock file (an toàn cho CI/CD)
# ci                  : npm ci xóa node_modules cũ trước khi install (deterministic)
RUN npm ci --frozen-lockfile

# =============================================================================
# STAGE 2: DEVELOPMENT — Hot reload với Vite
# =============================================================================
FROM base AS development

# Biến môi trường NODE_ENV để app biết mình đang chạy development
ENV NODE_ENV=development

# Vite dev server mặc định chạy trên port 5173
# EXPOSE chỉ là tài liệu — Docker không tự mở port, phải dùng -p hoặc ports trong compose
EXPOSE 5173

# Vite cần poll để detect file changes trong Docker volumes trên macOS/Windows
# Thêm biến env để source code đọc nếu cần
ENV VITE_HMR_HOST=0.0.0.0

# Lệnh khởi động: chạy vite dev server
# --host 0.0.0.0 : bind vào tất cả interface → container có thể nhận traffic từ host
# Khi dùng volume mount, source code thay đổi bên ngoài sẽ trigger HMR
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# =============================================================================
# STAGE 3: BUILD — Compile TypeScript + Bundle với Vite cho production
# =============================================================================
FROM base AS builder

# Báo cho Vite và TypeScript biết đây là production build
ENV NODE_ENV=production

# Copy toàn bộ source code vào container (đã khai báo .dockerignore để loại trừ rác)
COPY . .

# Build Vite project → output ra thư mục /app/dist
# TypeScript được compile, assets được hash (cache busting), code được minify
RUN npm run build

# =============================================================================
# STAGE 4: PRODUCTION — Nginx serve static files
# Image cuối cùng chỉ chứa static files + nginx, KHÔNG có Node.js
# Kết quả: image production cực nhỏ (~25MB thay vì ~400MB)
# =============================================================================
FROM nginx:1.25-alpine AS production

# Copy cấu hình nginx tùy chỉnh (SPA routing, gzip, security headers)
# File này cần tồn tại trong frontend/nginx.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy kết quả build từ stage "builder" vào thư mục nginx serve
# --from=builder : lấy file từ stage builder, không phải host
COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx serve HTTP trên port 80
EXPOSE 80

# Nginx chạy ở foreground (không daemon) để Docker có thể monitor process
CMD ["nginx", "-g", "daemon off;"]