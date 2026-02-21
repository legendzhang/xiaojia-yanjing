# 文件上传服务

一个简单的拖拽式文件上传服务，支持多文件上传、文件列表、重命名、下载和删除功能。

## 功能特性

- 拖拽上传文件
- 点击选择文件上传
- 支持多文件同时上传
- 显示已上传文件列表
- 文件重命名
- 文件下载
- 文件删除

## 安装

```bash
cd xiaojia-yanjing
npm install
```

## 配置

默认配置：
- 端口：3023
- 上传目录：/root/yanjing

如需修改，编辑 `server.js`：
- 修改端口：`const PORT = 3023;`
- 修改上传目录：`const UPLOAD_DIR = '/root/yanjing';`

## 启动

```bash
nodu server.js
```

服务启动后访问：http://your-ip:3023

## 保持后台运行

使用 nohup：
```bash
nohup node server.js > server.log 2>&1 &
```

使用 pm2：
```bash
npm install -g pm2
pm2 start server.js
```

## API

- `GET /` - 上传酵面
- `POST /upload` - 上传文件
- `GET /files` - 获取文件列表
- `GET /download/:filename` - 下载文件
- `POST /rename/:filename` - 重命名文件
- `DELETE /delete/:filename` - 删除文件
