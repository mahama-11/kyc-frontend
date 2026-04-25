# Stage 1: 构建
FROM node:20-alpine AS builder
WORKDIR /app

# 安装依赖
COPY package*.json ./
RUN npm ci

# 拷贝源码
COPY . .

# 生成静态文件
RUN npm run build

# Stage 2: 运行（Nginx 仅提供静态文件）
FROM nginx:alpine AS runner

# 添加换源指令 (例如使用阿里云源)
RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories
RUN apk add --no-cache bash

WORKDIR /usr/share/nginx/html

# 拷贝静态资源
COPY --from=builder /app/dist /usr/share/nginx/html

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf

COPY deploy/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 80

ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
